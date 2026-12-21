
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
    generateClues,
    createSeededRandom
} from "./clueGeneratorModel.js";

const initialState = {
    mode: null,
    dateKey: null,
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
    elapsedTimeMs: 0,
    timerStartedAt: null,
    dailyProgressLoaded: false,
    dailyProgressError: null,
    dailyHomeStatus: "unknown",
    dailyHomeStatusDateKey: null,
    dailyHomeStatusLoading: false,
    dailyHomeStatusError: null,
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

// These short aliases are explicitly allowed as answers.
const APPROVED_SHORT_ALIASES = new Set([
    "uk",
    "gb",
    "us"
]);

function getCountryNames(country) {
    return [
        country.name,
        country.nativeName,
        ...(country.altSpellings ?? [])
    ]
        .filter((name) => typeof name === "string" && name.trim())
        .map(normalizeGuess)
        .filter((name) =>
            name.length > 2 ||
            APPROVED_SHORT_ALIASES.has(name)
        );
}

// Accepts exact country names and approved aliases.
// Substring matching is restricted to multi-word official names.
function findMatchedCountry(guess, countries) {
    const normalizedGuess = normalizeGuess(guess);

    if (!normalizedGuess) {
        return null;
    }

    // Exact names and approved aliases have priority.
    const exactMatches = countries.filter((country) => {
        const exactNames = getCountryNames(country);

        const approvedCodeMatch =
            APPROVED_SHORT_ALIASES.has(normalizedGuess) &&
            normalizeGuess(country.code ?? "") === normalizedGuess;

        return (
            exactNames.includes(normalizedGuess) ||
            approvedCodeMatch
        );
    });

    if (exactMatches.length === 1) {
        return exactMatches[0];
    }

    // Do not accept ambiguous exact matches.
    if (exactMatches.length > 1) {
        return null;
    }

    // Short inputs must never match through substrings.
    if (normalizedGuess.length < 4) {
        return null;
    }

    // Only allow substring matching for official names
    // consisting of multiple words.
    const partialMatches = countries.filter((country) => {
        const officialName = normalizeGuess(country.name);

        const isMultiWordName = officialName.includes(" ");

        return (
            isMultiWordName &&
            officialName.includes(normalizedGuess)
        );
    });

    return partialMatches.length === 1
        ? partialMatches[0]
        : null;
}

// Calculates the minimum number of single-character edits needed
// to transform one string into another.
function getEditDistance(first, second) {
    const rows = first.length + 1;
    const columns = second.length + 1;

    const distances = Array.from(
        { length: rows },
        () => Array(columns).fill(0)
    );

    for (let i = 0; i < rows; i++) {
        distances[i][0] = i;
    }

    for (let j = 0; j < columns; j++) {
        distances[0][j] = j;
    }

    for (let i = 1; i < rows; i++) {
        for (let j = 1; j < columns; j++) {
            const substitutionCost =
                first[i - 1] === second[j - 1] ? 0 : 1;

            distances[i][j] = Math.min(
                distances[i - 1][j] + 1,
                distances[i][j - 1] + 1,
                distances[i - 1][j - 1] + substitutionCost
            );
        }
    }

    return distances[first.length][second.length];
}

// Suggests a country only when there is one clear match.
// Suggestions never count as accepted answers.
function getSuggestedCountryName(guess, countries) {
    const normalizedGuess = normalizeGuess(guess);

    if (normalizedGuess.length < 2) {
        return null;
    }

    // Country codes can suggest a country, but are not accepted
    // as correct answers by findMatchedCountry().
    if (normalizedGuess.length === 2) {
        const codeMatches = countries.filter(
            (country) =>
                normalizeGuess(country.code ?? "") === normalizedGuess
        );

        if (codeMatches.length === 1) {
            return codeMatches[0].name;
        }
    }

    // Partial suggestions require at least four characters.
    if (normalizedGuess.length < 4) {
        return null;
    }

    // Check whether the input is the beginning of an official
    // country name or one of its individual words.
    const prefixMatches = countries.filter((country) => {
        const officialName = normalizeGuess(country.name);

        const nameParts = [
            officialName,
            ...officialName.split(" ")
        ];

        return nameParts.some((part) =>
            part.startsWith(normalizedGuess)
        );
    });

    if (prefixMatches.length === 1) {
        return prefixMatches[0].name;
    }

    if (prefixMatches.length > 1) {
        return null;
    }

    // Fall back to typo detection.
    const maximumDistance = normalizedGuess.length <= 5 ? 1 : 2;

    let bestMatch = null;
    let bestDistance = Infinity;
    let hasTie = false;

    for (const country of countries) {
        const officialName = normalizeGuess(country.name);

        const nameParts = [
            officialName,
            ...officialName.split(" ")
        ];

        const distance = Math.min(
            ...nameParts.map((part) =>
                getEditDistance(normalizedGuess, part)
            )
        );

        if (distance < bestDistance) {
            bestDistance = distance;
            bestMatch = country;
            hasTie = false;
        } else if (distance === bestDistance) {
            hasTie = true;
        }
    }

    if (
        bestDistance > maximumDistance ||
        hasTie ||
        !bestMatch
    ) {
        return null;
    }

    return bestMatch.name;
}

function calculateScore(wrongGuesses, elapsedTimeMs, hintPenalty) {
    const elapsedIntervals = Math.floor(
        Math.max(0, elapsedTimeMs) / 10000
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

function getDailyElapsedTime(state, timestamp) {
    const currentSessionTime = state.timerStartedAt
        ? Math.max(0, timestamp - state.timerStartedAt)
        : 0;

    return Math.max(
        0,
        (state.elapsedTimeMs ?? 0) + currentSessionTime
    );
}

function shuffle(items) {
    const result = [...items];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

function isValidCountry(country) {
    return Boolean(country?.code && country?.name);
}

function canStartGame(getState) {
    return getState().game.status !== "loading";
}

// Returns the deterministic Daily country and its clues for a UTC date.
// This is also used to reveal the country for expired challenges.
export function getDailyMysteryCountry(
    countries,
    dateKey,
    allCountries
) {
    if (
        !Array.isArray(countries) ||
        countries.length === 0 ||
        typeof dateKey !== "string"
    ) {
        return null;
    }

    const candidateCountries = countries
        .filter(isValidCountry)
        .slice()
        .sort((a, b) => {
            if (a.code < b.code) return -1;
            if (a.code > b.code) return 1;
            return 0;
        });

    if (candidateCountries.length === 0) {
        return null;
    }

    const countryRandom = createSeededRandom(
        `what-country-daily-country:${dateKey}`
    );

    const startingIndex = Math.floor(
        countryRandom() * candidateCountries.length
    );

    const clueCountries = Array.isArray(allCountries)
        ? allCountries
        : countries;

    for (
        let offset = 0;
        offset < candidateCountries.length;
        offset++
    ) {
        const index =
            (startingIndex + offset) % candidateCountries.length;

        const country = candidateCountries[index];

        const clueRandom = createSeededRandom(
            `what-country-daily-clues:${dateKey}:${country.code}`
        );

        const clues = generateClues(
            country,
            clueCountries,
            clueRandom
        );

        if (clues.length >= 5) {
            return { country, clues };
        }
    }

    return null;
}

// Unlimited Mode: choose a random country and random clues.
export const startUnlimitedGame = createAsyncThunk(
    "game/startUnlimitedGame",
    async ({ countries, allCountries }, { rejectWithValue }) => {
        if (!Array.isArray(countries) || countries.length === 0) {
            return rejectWithValue(
                "No eligible countries are available."
            );
        }

        const candidateCountries = countries.filter(isValidCountry);
        const randomizedCountries = shuffle(candidateCountries);

        const clueCountries = Array.isArray(allCountries)
            ? allCountries
            : countries;

        for (const country of randomizedCountries) {
            const clues = generateClues(country, clueCountries);

            if (clues.length >= 5) {
                return {
                    mode: "unlimited",
                    dateKey: null,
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
        condition: (_, { getState }) => canStartGame(getState)
    }
);

// Daily Mode: choose the same country and clues for a given UTC date.
export const startDailyGame = createAsyncThunk(
    "game/startDailyGame",
    async ({ countries, allCountries }, { rejectWithValue }) => {
        if (!Array.isArray(countries) || countries.length === 0) {
            return rejectWithValue(
                "No eligible countries are available."
            );
        }

        const dateKey = new Date().toISOString().slice(0, 10);

        const dailyChallenge = getDailyMysteryCountry(
            countries,
            dateKey,
            allCountries
        );

        if (!dailyChallenge) {
            return rejectWithValue(
                "No eligible countries with enough clues are available."
            );
        }

        return {
            mode: "daily",
            dateKey,
            mysteryCountry: dailyChallenge.country,
            clues: dailyChallenge.clues,
            eligibleCountries: countries,
            startedAt: Date.now()
        };
    },
    {
        condition: (_, { getState }) => canStartGame(getState)
    }
);

function resetGameState(state) {
    state.mode = null;
    state.dateKey = null;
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

    state.elapsedTimeMs = 0;
    state.timerStartedAt = null;

    state.dailyProgressLoaded = false;
    state.dailyProgressError = null;

    state.status = "loading";
    state.error = null;
}

function applyStartedGame(state, action) {
    state.mode = action.payload.mode;
    state.dateKey = action.payload.dateKey;
    state.mysteryCountry = action.payload.mysteryCountry;
    state.clues = action.payload.clues;
    state.eligibleCountries = action.payload.eligibleCountries;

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

    state.elapsedTimeMs = 0;
    state.timerStartedAt = null;

    state.dailyProgressLoaded = action.payload.mode !== "daily";
    state.dailyProgressError = null;

    state.status = "playing";
    state.error = null;
}

const gameSlice = createSlice({
    name: "game",
    initialState,

    reducers: {
        submitGuess: (state, action) => {
            if (
                state.status !== "playing" ||
                (state.mode === "daily" && !state.dailyProgressLoaded)
            ) {
                return;
            }

            const { guess, submittedAt } = action.payload ?? {};
            const cleanedGuess = String(guess ?? "").trim();

            if (!cleanedGuess || !state.mysteryCountry) {
                return;
            }

            const normalizedGuess = normalizeGuess(cleanedGuess);

            const matchedCountry = findMatchedCountry(
                normalizedGuess,
                state.eligibleCountries
            );

            if (!matchedCountry) {
                const suggestedCountry = getSuggestedCountryName(
                    cleanedGuess,
                    state.eligibleCountries
                );

                state.guessError = suggestedCountry
                    ? `Did you mean ${suggestedCountry}?`
                    : "Please enter a valid UN member country.";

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

            // Store the official country name, not the entered alias or code.
            state.guesses.push(matchedCountry.name);
            state.guessedCountryCodes.push(matchedCountry.code);

            const endTime = Number.isFinite(submittedAt)
                ? submittedAt
                : Date.now();

            if (matchedCountry.code === state.mysteryCountry.code) {
                state.status = "won";
                state.endedAt = endTime;

                const elapsedTimeMs = state.mode === "daily"
                    ? getDailyElapsedTime(state, endTime)
                    : Math.max(0, endTime - state.startedAt);

                if (state.mode === "daily") {
                    state.elapsedTimeMs = elapsedTimeMs;
                    state.timerStartedAt = null;
                }

                const wrongGuesses = state.guesses.length - 1;

                state.scoreBreakdown = calculateScore(
                    wrongGuesses,
                    elapsedTimeMs,
                    state.hintPenalty
                );

                state.score = state.scoreBreakdown.finalScore;
                return;
            }

            if (state.guesses.length >= state.maxGuesses) {
                state.status = "lost";
                state.endedAt = endTime;

                if (state.mode === "daily") {
                    state.elapsedTimeMs = getDailyElapsedTime(
                        state,
                        endTime
                    );
                    state.timerStartedAt = null;
                }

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
                (state.mode === "daily" && !state.dailyProgressLoaded) ||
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
                (state.mode === "daily" && !state.dailyProgressLoaded) ||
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
                index < state.revealedClueCount &&
                (state.mode !== "daily" || state.dailyProgressLoaded)
            ) {
                state.activeClueIndex = index;
            }
        },

        resumeDailyTimer: (state, action) => {
            if (
                state.mode === "daily" &&
                state.status === "playing" &&
                state.dailyProgressLoaded &&
                state.timerStartedAt === null
            ) {
                state.timerStartedAt = Number.isFinite(action.payload)
                    ? action.payload
                    : Date.now();
            }
        },

        pauseDailyTimer: (state, action) => {
            if (
                state.mode !== "daily" ||
                state.status !== "playing" ||
                state.timerStartedAt === null
            ) {
                return;
            }

            const pausedAt = Number.isFinite(action.payload)
                ? action.payload
                : Date.now();

            state.elapsedTimeMs += Math.max(
                0,
                pausedAt - state.timerStartedAt
            );

            state.timerStartedAt = null;
        },

        restoreDailyGameProgress: (state, action) => {
            const progress = action.payload;

            if (
                state.mode !== "daily" ||
                !progress ||
                progress.dateKey !== state.dateKey ||
                !["playing", "won", "lost"].includes(progress.status)
            ) {
                return;
            }

            state.guesses = progress.guesses ?? [];
            state.guessedCountryCodes =
                progress.guessedCountryCodes ?? [];

            state.revealedClueCount = Math.min(
                progress.revealedClueCount ?? 1,
                state.clues.length
            );

            state.activeClueIndex = Math.min(
                progress.activeClueIndex ?? 0,
                Math.max(0, state.revealedClueCount - 1)
            );

            state.neighbourHintLevel =
                progress.neighbourHintLevel ?? 0;

            state.hintPenalty = progress.hintPenalty ?? 0;

            state.startedAt = progress.startedAt ?? state.startedAt;
            state.endedAt = progress.endedAt ?? null;

            state.elapsedTimeMs = progress.elapsedTimeMs ?? 0;
            state.timerStartedAt = progress.timerStartedAt ?? null;

            state.status = progress.status;
            state.score = progress.score ?? 0;
            state.scoreBreakdown = progress.scoreBreakdown ?? null;

            state.guessError = null;
            state.guessFeedback = null;

            state.dailyProgressLoaded = true;
            state.dailyProgressError = null;
        },

        dailyProgressLoadCompleted: (state) => {
            if (state.mode === "daily") {
                state.dailyProgressLoaded = true;
                state.dailyProgressError = null;
            }
        },

        dailyProgressLoadFailed: (state, action) => {
            if (state.mode === "daily") {
                state.dailyProgressLoaded = false;
                state.dailyProgressError =
                    action.payload ||
                    "Could not load your saved Daily progress.";
            }
        },

        dailyHomeStatusRequested: (state, action) => {
            state.dailyHomeStatus = "unknown";
            state.dailyHomeStatusLoading = true;
            state.dailyHomeStatusError = null;
            state.dailyHomeStatusDateKey = action.payload;
        },

        dailyHomeStatusLoaded: (state, action) => {
            state.dailyHomeStatus = action.payload.status;
            state.dailyHomeStatusDateKey = action.payload.dateKey;
            state.dailyHomeStatusLoading = false;
            state.dailyHomeStatusError = null;
        },

        dailyHomeStatusLoadFailed: (state, action) => {
            state.dailyHomeStatusLoading = false;
            state.dailyHomeStatusError = action.payload;
        },

        resetGame: () => initialState
    },

    extraReducers: (builder) => {
        builder
            .addCase(startUnlimitedGame.pending, resetGameState)
            .addCase(startDailyGame.pending, resetGameState)

            .addCase(startUnlimitedGame.fulfilled, applyStartedGame)
            .addCase(startDailyGame.fulfilled, applyStartedGame)

            .addCase(startUnlimitedGame.rejected, (state, action) => {
                state.status = "failed";
                state.error =
                    action.payload ?? action.error.message;
            })

            .addCase(startDailyGame.rejected, (state, action) => {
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
    resumeDailyTimer,
    pauseDailyTimer,
    restoreDailyGameProgress,
    dailyProgressLoadCompleted,
    dailyProgressLoadFailed,
    dailyHomeStatusRequested,
    dailyHomeStatusLoaded,
    dailyHomeStatusLoadFailed,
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
export const selectDailyHomeStatus = (state) => state.game.dailyHomeStatus;
export const selectDailyHomeStatusLoading = (state) => state.game.dailyHomeStatusLoading;
export const selectDailyHomeStatusError = (state) => state.game.dailyHomeStatusError;

export default gameSlice.reducer;
