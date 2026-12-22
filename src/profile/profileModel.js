
import { createSelector, createSlice } from "@reduxjs/toolkit";

const initialState = {
    profile: null,
    loading: true,
    error: null,

    firebaseConnectionStatus: "unknown",
    firebaseConnectionCheckInProgress: false,

    savingGameResult: false,
    saveGameError: null,

    savingDailyGameResult: false,
    saveDailyGameError: null,

    updatingDisplayName: false,
    displayNameUpdateError: null,

    isEditingDisplayName: false,
    newDisplayName: ""
};

const userProfileSlice = createSlice({
    name: "userProfile",
    initialState,

    reducers: {
        profileLoadRequested: (state) => {
            state.loading = true;
            state.error = null;
        },

        profileLoaded: (state, action) => {
            state.profile = action.payload;
            state.loading = false;
            state.error = null;
        },

        profileCleared: (state) => {
            state.profile = null;
            state.loading = false;
            state.error = null;

            state.firebaseConnectionStatus = "unknown";
            state.firebaseConnectionCheckInProgress = false;

            state.savingGameResult = false;
            state.saveGameError = null;

            state.savingDailyGameResult = false;
            state.saveDailyGameError = null;

            state.updatingDisplayName = false;
            state.displayNameUpdateError = null;

            state.isEditingDisplayName = false;
            state.newDisplayName = "";
        },

        profileLoading: (state) => {
            state.loading = true;
            state.error = null;
        },

        profileLoadFailed: (state, action) => {
            state.loading = false;
            state.error = action.payload;
        },

        firebaseConnectionCheckRequested: (state) => {
            state.firebaseConnectionCheckInProgress = true;

            // Keep an existing warning visible until a successful check.
            if (state.firebaseConnectionStatus !== "unavailable") {
                state.firebaseConnectionStatus = "checking";
            }
        },

        firebaseConnectionCheckSucceeded: (state) => {
            state.firebaseConnectionStatus = "available";
            state.firebaseConnectionCheckInProgress = false;
        },

        firebaseConnectionCheckFailed: (state) => {
            state.firebaseConnectionStatus = "unavailable";
            state.firebaseConnectionCheckInProgress = false;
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

            state.firebaseConnectionStatus = "available";
            state.firebaseConnectionCheckInProgress = false;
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

            state.firebaseConnectionStatus = "available";
            state.firebaseConnectionCheckInProgress = false;
        },

        dailyGameResultSaveFailed: (state, action) => {
            state.savingDailyGameResult = false;
            state.saveDailyGameError = action.payload;
        },

        displayNameEditStarted: (state) => {
            state.isEditingDisplayName = true;
            state.newDisplayName = state.profile?.displayName ?? "";
            state.displayNameUpdateError = null;
        },

        displayNameEditCancelled: (state) => {
            state.isEditingDisplayName = false;
            state.newDisplayName = "";
            state.displayNameUpdateError = null;
        },

        displayNameEditValueChanged: (state, action) => {
            state.newDisplayName = action.payload;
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

            state.isEditingDisplayName = false;
            state.newDisplayName = "";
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
    profileLoadRequested,
    profileLoaded,
    profileCleared,
    profileLoading,
    profileLoadFailed,

    firebaseConnectionCheckRequested,
    firebaseConnectionCheckSucceeded,
    firebaseConnectionCheckFailed,

    unlimitedGameResultSaveRequested,
    unlimitedGameResultSaveSucceeded,
    unlimitedGameResultSaveFailed,

    dailyGameResultSaveRequested,
    dailyGameResultSaveSucceeded,
    dailyGameResultSaveFailed,

    displayNameEditStarted,
    displayNameEditCancelled,
    displayNameEditValueChanged,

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

export const selectFirebaseConnectionStatus = (state) =>
    state.userProfile.firebaseConnectionStatus;

export const selectFirebaseConnectionUnavailable = (state) =>
    state.userProfile.firebaseConnectionStatus === "unavailable";

export const selectFirebaseConnectionCheckInProgress = (state) =>
    state.userProfile.firebaseConnectionCheckInProgress;

export const selectProfileStats = createSelector(
    [selectUserProfile],
    (profile) => ({
        unlimitedGamesPlayed:
            profile?.stats?.unlimitedGamesPlayed ?? 0,
        unlimitedGamesWon:
            profile?.stats?.unlimitedGamesWon ?? 0,
        totalScore:
            profile?.stats?.totalScore ?? 0,
        bestScore:
            profile?.stats?.bestScore ?? 0,

        dailyGamesPlayed:
            profile?.stats?.dailyGamesPlayed ?? 0,
        dailyGamesWon:
            profile?.stats?.dailyGamesWon ?? 0,
        dailyTotalScore:
            profile?.stats?.dailyTotalScore ?? 0,
        dailyBestScore:
            profile?.stats?.dailyBestScore ?? 0
    })
);

export const selectUnlimitedWinRate = createSelector(
    [selectProfileStats],
    (stats) => stats.unlimitedGamesPlayed > 0
        ? Math.round(
            (stats.unlimitedGamesWon / stats.unlimitedGamesPlayed) * 100
        )
        : 0
);

export const selectDailyWinRate = createSelector(
    [selectProfileStats],
    (stats) => stats.dailyGamesPlayed > 0
        ? Math.round(
            (stats.dailyGamesWon / stats.dailyGamesPlayed) * 100
        )
        : 0
);

export const selectDailyAverageScore = createSelector(
    [selectProfileStats],
    (stats) => stats.dailyGamesPlayed > 0
        ? Math.round(
            (stats.dailyTotalScore / stats.dailyGamesPlayed) * 10
        ) / 10
        : 0
);

export const selectSavingGameResult = (state) =>
    state.userProfile.savingGameResult;

export const selectSaveGameError = (state) =>
    state.userProfile.saveGameError;

export const selectSavingDailyGameResult = (state) =>
    state.userProfile.savingDailyGameResult;

export const selectSaveDailyGameError = (state) =>
    state.userProfile.saveDailyGameError;

export const selectUpdatingDisplayName = (state) =>
    state.userProfile.updatingDisplayName;

export const selectDisplayNameUpdateError = (state) =>
    state.userProfile.displayNameUpdateError;

export const selectIsEditingDisplayName = (state) =>
    state.userProfile.isEditingDisplayName;

export const selectNewDisplayName = (state) =>
    state.userProfile.newDisplayName;

export default userProfileSlice.reducer;
