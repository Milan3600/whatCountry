
import { createSlice } from "@reduxjs/toolkit";

const getTodayDateKey = () =>
    new Date().toISOString().slice(0, 10);

const initialState = {
    dateKey: getTodayDateKey(),
    results: [],
    loading: false,
    error: null
};

const leaderboardSlice = createSlice({
    name: "leaderboard",
    initialState,

    reducers: {
        leaderboardLoadRequested: (state, action) => {
            state.dateKey = action.payload;
            state.loading = true;
            state.error = null;
            state.results = [];
        },

        leaderboardLoadSucceeded: (state, action) => {
            // Ignore results if the selected date has changed.
            if (action.payload.dateKey !== state.dateKey) {
                return;
            }

            state.results = action.payload.results;
            state.loading = false;
            state.error = null;
        },

        leaderboardLoadFailed: (state, action) => {
            if (action.payload.dateKey !== state.dateKey) {
                return;
            }

            state.loading = false;
            state.error = action.payload.error;
            state.results = [];
        },

        leaderboardDateChanged: (state, action) => {
            state.dateKey = action.payload;
            state.results = [];
            state.error = null;
        }
    }
});

export const {
    leaderboardLoadRequested,
    leaderboardLoadSucceeded,
    leaderboardLoadFailed,
    leaderboardDateChanged
} = leaderboardSlice.actions;

export const selectLeaderboardDate = (state) =>
    state.leaderboard.dateKey;

export const selectLeaderboardResults = (state) =>
    state.leaderboard.results;

export const selectLeaderboardLoading = (state) =>
    state.leaderboard.loading;

export const selectLeaderboardError = (state) =>
    state.leaderboard.error;

export default leaderboardSlice.reducer;
