import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    profile: null,
    loading: true,
    error: null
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
        },

        profileLoading: (state) => {
            state.loading = true;
            state.error = null;
        },

        profileLoadFailed: (state, action) => {
            state.loading = false;
            state.error = action.payload;
        }
    }
});

export const {
    profileLoaded,
    profileCleared,
    profileLoading,
    profileLoadFailed
} = userProfileSlice.actions;

export const selectUserProfile = (state) => state.userProfile.profile;
export const selectProfileLoading = (state) => state.userProfile.loading;
export const selectProfileError = (state) => state.userProfile.error;

export default userProfileSlice.reducer;