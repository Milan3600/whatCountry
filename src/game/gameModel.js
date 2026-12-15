
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { generateClues } from "./clueGeneratorModel.js";

const initialState = {
    mode: null,
    mysteryCountry: null,
    clues: [],
    revealedClueCount: 0,
    activeClueIndex: 0,
    guesses: [],
    maxGuesses: 5,
    status: "idle",
    score: 0,
    startedAt: null,
    endedAt: null,
    error: null
};

function normalizeGuess(value) {
    return String(value)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLowerCase();
}

function calculateScore(wrongGuesses, startedAt, endedAt) {
    const elapsedIntervals = Math.floor(
        Math.max(0, endedAt - startedAt) / 10000
    );

    return Math.max(
        0,
        1000 - wrongGuesses * 150 - elapsedIntervals * 50
    );
}

// Select a random country that has enough clues for the game.
export const startUnlimitedGame = createAsyncThunk(
    "game/startUnlimitedGame",
    async (countries, { rejectWithValue }) => {
        if (!Array.isArray(countries) || countries.length === 0) {
            return rejectWithValue("No countries are available.");
        }

        const eligibleCountries = countries
            .filter((country) => country?.code && country?.name)
            .map((country) => ({
                country,
                clues: generateClues(country, countries)
            }))
            .filter((item) => item.clues.length >= 5);

        if (eligibleCountries.length === 0) {
            return rejectWithValue(
                "No countries with enough clues are available."
            );
        }

        const randomIndex = Math.floor(
            Math.random() * eligibleCountries.length
        );

        const { country: mysteryCountry, clues } =
            eligibleCountries[randomIndex];

        return {
            mysteryCountry,
            clues,
            startedAt: Date.now()
        };
    }
);

const gameSlice = createSlice({
    name: "game",
    initialState,

    reducers: {
        submitGuess: (state, action) => {
            if (state.status !== "playing") {
                return;
            }

            const { guess, submittedAt } = action.payload ?? {};
            const cleanedGuess = String(guess ?? "").trim();

            if (!cleanedGuess || !state.mysteryCountry) {
                return;
            }

            const normalizedGuess = normalizeGuess(cleanedGuess);

            // Do not count the same guess more than once.
            if (
                state.guesses.some(
                    (previousGuess) =>
                        normalizeGuess(previousGuess) === normalizedGuess
                )
            ) {
                return;
            }

            state.guesses.push(cleanedGuess);

            const correct =
                normalizedGuess ===
                normalizeGuess(state.mysteryCountry.name);

            const endTime = Number.isFinite(submittedAt)
                ? submittedAt
                : Date.now();

            if (correct) {
                state.status = "won";
                state.endedAt = endTime;

                const wrongGuesses = state.guesses.length - 1;

                state.score = calculateScore(
                    wrongGuesses,
                    state.startedAt,
                    state.endedAt
                );

                return;
            }

            // The guess was incorrect.
            if (state.guesses.length >= state.maxGuesses) {
                state.status = "lost";
                state.endedAt = endTime;
                state.score = 0;
                return;
            }

            // Reveal the next clue, if one is available.
            if (state.revealedClueCount < state.clues.length) {
                state.revealedClueCount += 1;
                state.activeClueIndex = state.revealedClueCount - 1;
            }
        },

        setActiveClue: (state, action) => {
            const index = action.payload;

            if (
                Number.isInteger(index) &&
                index >= 0 &&
                index < state.revealedClueCount
            ) {
                state.activeClueIndex = index;
            }
        },

        resetGame: () => initialState
    },

    extraReducers: (builder) => {
        builder
            .addCase(startUnlimitedGame.pending, (state) => {
                // Clear the previous game while the next one loads.
                state.mode = null;
                state.mysteryCountry = null;
                state.clues = [];
                state.revealedClueCount = 0;
                state.activeClueIndex = 0;
                state.guesses = [];
                state.score = 0;
                state.startedAt = null;
                state.endedAt = null;
                state.status = "loading";
                state.error = null;
            })

            .addCase(startUnlimitedGame.fulfilled, (state, action) => {
                state.mode = "unlimited";
                state.mysteryCountry = action.payload.mysteryCountry;
                state.clues = action.payload.clues;

                // The first clue is immediately visible.
                state.revealedClueCount = 1;
                state.activeClueIndex = 0;

                state.guesses = [];
                state.maxGuesses = 5;
                state.score = 0;
                state.startedAt = action.payload.startedAt;
                state.endedAt = null;
                state.status = "playing";
                state.error = null;
            })

            .addCase(startUnlimitedGame.rejected, (state, action) => {
                state.status = "failed";
                state.error =
                    action.payload ?? action.error.message;
            });
    }
});

// Actions
export const {
    submitGuess,
    setActiveClue,
    resetGame
} = gameSlice.actions;

// Selectors
export const selectGame = (state) => state.game;
export const selectMysteryCountry = (state) =>
    state.game.mysteryCountry;
export const selectClues = (state) => state.game.clues;
export const selectRevealedClueCount = (state) =>
    state.game.revealedClueCount;
export const selectActiveClueIndex = (state) =>
    state.game.activeClueIndex;
export const selectCurrentClue = (state) =>
    state.game.clues[state.game.activeClueIndex] ?? null;
export const selectGuesses = (state) => state.game.guesses;
export const selectGameStatus = (state) => state.game.status;
export const selectScore = (state) => state.game.score;

export default gameSlice.reducer;
