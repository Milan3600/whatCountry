
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { generateClues } from "./clueGeneratorModel.js";

const initialState = {
    mode: null,
    mysteryCountry: null,
    clues: [],
    eligibleCountries: [],
    revealedClueCount: 0,
    activeClueIndex: 0,
    guesses: [],
    guessedCountryCodes: [],
    guessError: null,
    guessFeedback: null,
    neighbourHintLevel: 0,
    hintPenalty: 0,
    maxGuesses: 5,
    status: "idle",
    score: 0,
    scoreBreakdown: null,
    startedAt: null,
    endedAt: null,
    error: null
};

function normalizeGuess(value) {
    return String(value)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");
}

function getCountryNames(country) {
    return [
        country.name,
        country.nativeName,
        ...(country.altSpellings ?? [])
    ]
        .filter((name) => typeof name === "string" && name.trim())
        .map(normalizeGuess);
}

function calculateScore(
    wrongGuesses,
    startedAt,
    endedAt,
    hintPenalty
) {
    const elapsedIntervals = Math.floor(
        Math.max(0, endedAt - startedAt) / 10000
    );

    const startingScore = 1000;
    const wrongGuessPenalty = wrongGuesses * 150;
    const timePenalty = elapsedIntervals * 50;

    const finalScore = Math.max(
        0,
        startingScore -
            wrongGuessPenalty -
            timePenalty -
            hintPenalty
    );

    return {
        startingScore,
        wrongGuessCount: wrongGuesses,
        wrongGuessPenalty,
        elapsedIntervals,
        timePenalty,
        hintCount: hintPenalty / 100,
        hintPenalty,
        finalScore
    };
}

function shuffle(items) {
    const result = [...items];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

export const startUnlimitedGame = createAsyncThunk(
    "game/startUnlimitedGame",

    async ({ countries, allCountries }, { rejectWithValue }) => {
        if (!Array.isArray(countries) || countries.length === 0) {
            return rejectWithValue(
                "No eligible countries are available."
            );
        }

        const candidateCountries = countries.filter(
            (country) => country?.code && country?.name
        );

        const randomizedCountries = shuffle(candidateCountries);

        const clueCountries = Array.isArray(allCountries)
            ? allCountries
            : countries;

        for (const country of randomizedCountries) {
            const clues = generateClues(country, clueCountries);

            if (clues.length >= 5) {
                return {
                    mysteryCountry: country,
                    clues,
                    eligibleCountries: countries,
                    startedAt: Date.now()
                };
            }
        }

        return rejectWithValue(
            "No eligible countries with enough clues are available."
        );
    },

    {
        condition: (_, { getState }) => {
            const gameStatus = getState().game.status;

            // Prevent duplicate requests while a game is starting.
            // A new game is allowed even if the previous one was playing.
            return gameStatus !== "loading";
        }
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

            const matchedCountry = state.eligibleCountries.find(
                (country) =>
                    getCountryNames(country).includes(normalizedGuess)
            );

            if (!matchedCountry) {
                state.guessError =
                    "Please enter a valid UN member country.";
                state.guessFeedback = null;
                return;
            }

            if (
                state.guessedCountryCodes.includes(matchedCountry.code)
            ) {
                state.guessError =
                    "You have already guessed that country.";
                state.guessFeedback = null;
                return;
            }

            state.guessError = null;
            state.guessFeedback = null;

            state.guesses.push(cleanedGuess);
            state.guessedCountryCodes.push(matchedCountry.code);

            const endTime = Number.isFinite(submittedAt)
                ? submittedAt
                : Date.now();

            if (matchedCountry.code === state.mysteryCountry.code) {
                state.status = "won";
                state.endedAt = endTime;

                const wrongGuesses = state.guesses.length - 1;

                state.scoreBreakdown = calculateScore(
                    wrongGuesses,
                    state.startedAt,
                    state.endedAt,
                    state.hintPenalty
                );

                state.score = state.scoreBreakdown.finalScore;

                return;
            }

            if (state.guesses.length >= state.maxGuesses) {
                state.status = "lost";
                state.endedAt = endTime;
                state.score = 0;
                state.scoreBreakdown = null;

                return;
            }

            state.guessFeedback = "incorrect";

            if (state.revealedClueCount < state.clues.length) {
                state.revealedClueCount += 1;
                state.activeClueIndex =
                    state.revealedClueCount - 1;
            }
        },

        revealNeighbourOutlines: (state) => {
            if (
                state.status !== "playing" ||
                state.neighbourHintLevel !== 0
            ) {
                return;
            }

            state.neighbourHintLevel = 1;
            state.hintPenalty += 100;
        },

        revealNeighbourNames: (state) => {
            if (
                state.status !== "playing" ||
                state.neighbourHintLevel !== 1
            ) {
                return;
            }

            state.neighbourHintLevel = 2;
            state.hintPenalty += 100;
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
                // Reset all previous game data.
                state.mode = null;
                state.mysteryCountry = null;
                state.clues = [];
                state.eligibleCountries = [];

                state.revealedClueCount = 0;
                state.activeClueIndex = 0;

                state.guesses = [];
                state.guessedCountryCodes = [];
                state.guessError = null;
                state.guessFeedback = null;

                state.neighbourHintLevel = 0;
                state.hintPenalty = 0;

                state.maxGuesses = 5;
                state.score = 0;
                state.scoreBreakdown = null;

                state.startedAt = null;
                state.endedAt = null;

                state.status = "loading";
                state.error = null;
            })

            .addCase(startUnlimitedGame.fulfilled, (state, action) => {
                state.mode = "unlimited";
                state.mysteryCountry =
                    action.payload.mysteryCountry;
                state.clues = action.payload.clues;
                state.eligibleCountries =
                    action.payload.eligibleCountries;

                state.revealedClueCount = 1;
                state.activeClueIndex = 0;

                state.guesses = [];
                state.guessedCountryCodes = [];
                state.guessError = null;
                state.guessFeedback = null;

                state.neighbourHintLevel = 0;
                state.hintPenalty = 0;

                state.maxGuesses = 5;
                state.score = 0;
                state.scoreBreakdown = null;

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

export const {
    submitGuess,
    revealNeighbourOutlines,
    revealNeighbourNames,
    setActiveClue,
    resetGame
} = gameSlice.actions;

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
