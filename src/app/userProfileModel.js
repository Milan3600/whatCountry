
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    profile: null,
    loading: true,
    error: null,

    savingGameResult: false,
    saveGameError: null,

    savingDailyGameResult: false,
    saveDailyGameError: null,

    updatingDisplayName: false,
    displayNameUpdateError: null
};

const userProfileSlice = createSlice({
    name: "userProfile",
    initialState,

    reducers: {
        profileLoaded: (state, action) => {
            state.profile = action.payload;
            state.loading = false;
            state.error = null;
        },

        profileCleared: (state) => {
            state.profile = null;
            state.loading = false;
            state.error = null;

            state.savingGameResult = false;
            state.saveGameError = null;

            state.savingDailyGameResult = false;
            state.saveDailyGameError = null;

            state.updatingDisplayName = false;
            state.displayNameUpdateError = null;
        },

        profileLoading: (state) => {
            state.loading = true;
            state.error = null;
        },

        profileLoadFailed: (state, action) => {
            state.loading = false;
            state.error = action.payload;
        },

        unlimitedGameResultSaveRequested: (state) => {
            state.savingGameResult = true;
            state.saveGameError = null;
        },

        unlimitedGameResultSaveSucceeded: (state, action) => {
            if (state.profile) {
                state.profile.stats = action.payload;
            }

            state.savingGameResult = false;
            state.saveGameError = null;
        },

        unlimitedGameResultSaveFailed: (state, action) => {
            state.savingGameResult = false;
            state.saveGameError = action.payload;
        },

        dailyGameResultSaveRequested: (state) => {
            state.savingDailyGameResult = true;
            state.saveDailyGameError = null;
        },

        dailyGameResultSaveSucceeded: (state, action) => {
            if (state.profile) {
                state.profile.stats = action.payload;
            }

            state.savingDailyGameResult = false;
            state.saveDailyGameError = null;
        },

        dailyGameResultSaveFailed: (state, action) => {
            state.savingDailyGameResult = false;
            state.saveDailyGameError = action.payload;
        },

        displayNameUpdateRequested: (state) => {
            state.updatingDisplayName = true;
            state.displayNameUpdateError = null;
        },

        displayNameUpdateSucceeded: (state, action) => {
            if (state.profile) {
                state.profile.displayName = action.payload;
            }

            state.updatingDisplayName = false;
            state.displayNameUpdateError = null;
        },

        displayNameUpdateFailed: (state, action) => {
            state.updatingDisplayName = false;
            state.displayNameUpdateError = action.payload;
        },

        displayNameUpdateErrorCleared: (state) => {
            state.displayNameUpdateError = null;
        }
    }
});

export const {
    profileLoaded,
    profileCleared,
    profileLoading,
    profileLoadFailed,

    unlimitedGameResultSaveRequested,
    unlimitedGameResultSaveSucceeded,
    unlimitedGameResultSaveFailed,

    dailyGameResultSaveRequested,
    dailyGameResultSaveSucceeded,
    dailyGameResultSaveFailed,

    displayNameUpdateRequested,
    displayNameUpdateSucceeded,
    displayNameUpdateFailed,
    displayNameUpdateErrorCleared
} = userProfileSlice.actions;

export const selectUserProfile = (state) =>
    state.userProfile.profile;

export const selectProfileLoading = (state) =>
    state.userProfile.loading;

export const selectProfileError = (state) =>
    state.userProfile.error;

export const selectUpdatingDisplayName = (state) =>
    state.userProfile.updatingDisplayName;

export const selectDisplayNameUpdateError = (state) =>
    state.userProfile.displayNameUpdateError;

export const selectSavingDailyGameResult = (state) =>
    state.userProfile.savingDailyGameResult;

export const selectSaveDailyGameError = (state) =>
    state.userProfile.saveDailyGameError;

export default userProfileSlice.reducer;
