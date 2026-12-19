
import { createSlice } from "@reduxjs/toolkit";

const getTodayDateKey = () =>
    new Date().toISOString().slice(0, 10);

const initialState = {
    // The three possible page views: menu, today, select-day, all-time.
    view: "menu",

    // Daily leaderboard state.
    dateKey: getTodayDateKey(),
    results: [],
    countryName: null,
    countryCode: null,
    personalChallengeStatus: null,
    dailyLoading: false,
    dailyError: null,

    // Dates that have at least one submitted result.
    availableDates: [],
    datesLoading: false,
    datesError: null,

    // All-time leaderboard state.
    allTimeResults: [],
    allTimeLoading: false,
    allTimeError: null
};

const leaderboardSlice = createSlice({
    name: "leaderboard",
    initialState,

    reducers: {
        // Choose which leaderboard view to display.
        leaderboardViewChanged: (state, action) => {
            state.view = action.payload;
        },

        // Request the list of dates with submitted results.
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
        },

        // Request one day's leaderboard.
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

        // Change the selected challenge date.
        leaderboardDateChanged: (state, action) => {
            state.dateKey = action.payload;
            state.results = [];
            state.countryName = null;
            state.countryCode = null;
            state.personalChallengeStatus = null;
            state.dailyError = null;
        },

        // Request the all-time leaderboard.
        leaderboardAllTimeLoadRequested: (state) => {
            state.allTimeLoading = true;
            state.allTimeError = null;
        },

        leaderboardAllTimeLoadSucceeded: (state, action) => {
            state.allTimeResults = action.payload;
            state.allTimeLoading = false;
            state.allTimeError = null;
        },

        leaderboardAllTimeLoadFailed: (state, action) => {
            state.allTimeLoading = false;
            state.allTimeError = action.payload;
        }
    }
});

export const {
    leaderboardViewChanged,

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

// General view selector.
export const selectLeaderboardView = (state) =>
    state.leaderboard.view;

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

export default leaderboardSlice.reducer;
