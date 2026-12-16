
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    profile: null,
    loading: true,
    error: null,
    savingGameResult: false,
    saveGameError: null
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
    unlimitedGameResultSaveFailed
} = userProfileSlice.actions;

export const selectUserProfile = (state) => state.userProfile.profile;
export const selectProfileLoading = (state) => state.userProfile.loading;
export const selectProfileError = (state) => state.userProfile.error;

export default userProfileSlice.reducer;
