
import { createSelector, createSlice } from "@reduxjs/toolkit";

const getTodayDateKey = () =>
    new Date().toISOString().slice(0, 10);

// Sort daily results by highest score, then fastest completion time.
export function sortDailyLeaderboardResults(results) {
    return [...results].sort((a, b) => {
        if (b.score !== a.score) {
            return b.score - a.score;
        }

        return a.elapsedTimeMs - b.elapsedTimeMs;
    });
}

// Aggregate individual Daily results into all-time player statistics.
export function calculateAllTimeLeaderboardResults(dailyResults) {
    const playerTotals = new Map();

    dailyResults.flat().forEach((result) => {
        const uid = result.uid;

        if (!uid) {
            return;
        }

        const score = Number(result.score ?? 0);
        const elapsedTimeMs = Number(result.elapsedTimeMs ?? 0);
        const guessesUsed = Number(result.guessesUsed ?? 0);
        const won = result.status === "won";
        const completedAt = result.completedAt;

        if (!playerTotals.has(uid)) {
            playerTotals.set(uid, {
                uid,
                displayName: result.displayName ?? "Unknown player",
                gamesPlayed: 0,
                gamesWon: 0,
                totalScore: 0,
                totalElapsedTimeMs: 0,
                totalWinningGuesses: 0,
                latestCompletedAt: -1
            });
        }

        const player = playerTotals.get(uid);

        player.gamesPlayed += 1;
        player.totalScore += score;
        player.totalElapsedTimeMs += elapsedTimeMs;

        if (won) {
            player.gamesWon += 1;
            player.totalWinningGuesses += guessesUsed;
        }

        if (
            completedAt !== null &&
            completedAt > player.latestCompletedAt
        ) {
            player.latestCompletedAt = completedAt;
            player.displayName =
                result.displayName ?? player.displayName;
        }
    });

    const results = Array.from(playerTotals.values()).map(
        (player) => ({
            uid: player.uid,
            displayName: player.displayName,
            gamesPlayed: player.gamesPlayed,
            gamesWon: player.gamesWon,
            totalScore: player.totalScore,
            averageScore: player.gamesPlayed > 0
                ? player.totalScore / player.gamesPlayed
                : 0,
            averageTimeMs: player.gamesPlayed > 0
                ? player.totalElapsedTimeMs / player.gamesPlayed
                : 0,
            averageGuessesToWin: player.gamesWon > 0
                ? player.totalWinningGuesses / player.gamesWon
                : null
        })
    );

    return results.sort((a, b) => {
        if (b.totalScore !== a.totalScore) {
            return b.totalScore - a.totalScore;
        }

        if (b.averageScore !== a.averageScore) {
            return b.averageScore - a.averageScore;
        }

        return a.averageTimeMs - b.averageTimeMs;
    });
}

// Format a completion time for leaderboard display.
function formatLeaderboardTime(milliseconds) {
    if (!Number.isFinite(Number(milliseconds))) {
        return "—";
    }

    const totalSeconds = Number(milliseconds) / 1000;
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = (totalSeconds % 60).toFixed(1);

    return `${minutes}:${seconds.padStart(4, "0")}`;
}

// Redux state.
const initialState = {
    dateKey: getTodayDateKey(),
    results: [],
    countryName: null,
    countryCode: null,
    personalChallengeStatus: null,
    dailyLoading: false,
    dailyError: null,

    availableDates: [],
    datesLoading: true,
    datesError: null,

    allTimeResults: [],
    allTimeLoading: false,
    allTimeError: null
};

const leaderboardSlice = createSlice({
    name: "leaderboard",
    initialState,

    reducers: {
        leaderboardDatesLoadRequested: (state) => {
            state.datesLoading = true;
            state.datesError = null;
        },

        leaderboardDatesLoadSucceeded: (state, action) => {
            state.availableDates = action.payload;
            state.datesLoading = false;
            state.datesError = null;
        },

        leaderboardDatesLoadFailed: (state, action) => {
            state.datesLoading = false;
            state.datesError = action.payload;
            state.availableDates = [];
        },

        leaderboardLoadRequested: (state, action) => {
            state.dateKey = action.payload;
            state.dailyLoading = true;
            state.dailyError = null;
            state.results = [];
            state.countryName = null;
            state.countryCode = null;
            state.personalChallengeStatus = null;
        },

        leaderboardLoadSucceeded: (state, action) => {
            if (action.payload.dateKey !== state.dateKey) {
                return;
            }

            state.results = action.payload.results;
            state.countryName = action.payload.countryName ?? null;
            state.countryCode = action.payload.countryCode ?? null;
            state.personalChallengeStatus =
                action.payload.personalChallengeStatus ?? null;
            state.dailyLoading = false;
            state.dailyError = null;
        },

        leaderboardLoadFailed: (state, action) => {
            if (action.payload.dateKey !== state.dateKey) {
                return;
            }

            state.dailyLoading = false;
            state.dailyError = action.payload.error;
            state.results = [];
            state.countryName = null;
            state.countryCode = null;
            state.personalChallengeStatus = null;
        },

        leaderboardDateChanged: (state, action) => {
            state.dateKey = action.payload;
            state.results = [];
            state.countryName = null;
            state.countryCode = null;
            state.personalChallengeStatus = null;
            state.dailyError = null;
        },

        leaderboardAllTimeLoadRequested: (state) => {
            state.allTimeLoading = true;
            state.allTimeError = null;
            state.allTimeResults = [];
        },

        leaderboardAllTimeLoadSucceeded: (state, action) => {
            state.allTimeResults = action.payload;
            state.allTimeLoading = false;
            state.allTimeError = null;
        },

        leaderboardAllTimeLoadFailed: (state, action) => {
            state.allTimeLoading = false;
            state.allTimeError = action.payload;
            state.allTimeResults = [];
        }
    }
});

export const {
    leaderboardDatesLoadRequested,
    leaderboardDatesLoadSucceeded,
    leaderboardDatesLoadFailed,

    leaderboardLoadRequested,
    leaderboardLoadSucceeded,
    leaderboardLoadFailed,
    leaderboardDateChanged,

    leaderboardAllTimeLoadRequested,
    leaderboardAllTimeLoadSucceeded,
    leaderboardAllTimeLoadFailed
} = leaderboardSlice.actions;

// Daily leaderboard selectors.
export const selectLeaderboardDate = (state) =>
    state.leaderboard.dateKey;

export const selectLeaderboardResults = (state) =>
    state.leaderboard.results;

export const selectLeaderboardCountryName = (state) =>
    state.leaderboard.countryName;

export const selectLeaderboardCountryCode = (state) =>
    state.leaderboard.countryCode;

export const selectLeaderboardPersonalChallengeStatus = (state) =>
    state.leaderboard.personalChallengeStatus;

export const selectLeaderboardLoading = (state) =>
    state.leaderboard.dailyLoading;

export const selectLeaderboardError = (state) =>
    state.leaderboard.dailyError;

// Derive daily leaderboard display rows.
const selectUserIdArgument = (_state, userId) => userId;

export const selectDailyLeaderboardRows = createSelector(
    [selectLeaderboardResults, selectUserIdArgument],
    (results, userId) =>
        results.map((result, index) => ({
            ...result,
            id: result.uid,
            rank: index + 1,
            displayName:
                result.uid === userId
                    ? `${result.displayName} (You)`
                    : result.displayName,
            completionTime: formatLeaderboardTime(
                result.elapsedTimeMs
            )
        }))
);

// Available dates selectors.
export const selectAvailableLeaderboardDates = (state) =>
    state.leaderboard.availableDates;

export const selectLeaderboardDatesLoading = (state) =>
    state.leaderboard.datesLoading;

export const selectLeaderboardDatesError = (state) =>
    state.leaderboard.datesError;

// All-time leaderboard selectors.
export const selectAllTimeLeaderboardResults = (state) =>
    state.leaderboard.allTimeResults;

export const selectAllTimeLeaderboardLoading = (state) =>
    state.leaderboard.allTimeLoading;

export const selectAllTimeLeaderboardError = (state) =>
    state.leaderboard.allTimeError;

// Derive all-time leaderboard display rows.
export const selectAllTimeLeaderboardRows = createSelector(
    [selectAllTimeLeaderboardResults, selectUserIdArgument],
    (results, userId) =>
        results.map((result, index) => ({
            ...result,
            id: result.uid,
            rank: index + 1,
            displayName:
                result.uid === userId
                    ? `${result.displayName} (You)`
                    : result.displayName,
            averageScoreDisplay: Number(
                result.averageScore
            ).toFixed(1),
            averageTimeDisplay: formatLeaderboardTime(
                result.averageTimeMs
            ),
            averageGuessesDisplay:
                result.averageGuessesToWin === null
                    ? "—"
                    : Number(
                        result.averageGuessesToWin
                    ).toFixed(1)
        }))
);

export default leaderboardSlice.reducer;
