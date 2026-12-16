
import {
    configureStore,
    createListenerMiddleware
} from "@reduxjs/toolkit";

import countryReducer, {
    loadCountries
} from "../country/countryModel.js";

import gameReducer from "../game/gameModel.js";

import authReducer, {
    authUserChanged
} from "../auth/authModel.js";

import userProfileReducer, {
    profileLoading,
    profileLoaded,
    profileCleared,
    profileLoadFailed,
    unlimitedGameResultSaveRequested,
    unlimitedGameResultSaveSucceeded,
    unlimitedGameResultSaveFailed
} from "./userProfileModel.js";

import {
    loadOrCreateUserProfile,
    saveUnlimitedGameResult
} from "./userProfilePersistence.js";

const persistenceListener = createListenerMiddleware();

// Load or clear the profile whenever authentication changes.
persistenceListener.startListening({
    actionCreator: authUserChanged,

    effect: async (action, listenerApi) => {
        // Cancel any previous profile-loading operation.
        listenerApi.cancelActiveListeners();

        const user = action.payload;

        if (!user?.uid) {
            listenerApi.dispatch(profileCleared());
            return;
        }

        listenerApi.dispatch(profileLoading());

        try {
            const profile = await loadOrCreateUserProfile(user);

            // Avoid applying an outdated result if the user
            // signed out or changed accounts during loading.
            const currentUser = listenerApi.getState().auth.user;

            if (currentUser?.uid === user.uid) {
                listenerApi.dispatch(profileLoaded(profile));
            }
        } catch (error) {
            const currentUser = listenerApi.getState().auth.user;

            if (currentUser?.uid === user.uid) {
                listenerApi.dispatch(
                    profileLoadFailed(error.message)
                );
            }
        }
    }
});

// Save completed game results through Redux.
persistenceListener.startListening({
    actionCreator: unlimitedGameResultSaveRequested,

    effect: async (action, listenerApi) => {
        const user = listenerApi.getState().auth.user;

        if (!user?.uid) {
            return;
        }

        try {
            const updatedStats = await saveUnlimitedGameResult(
                user,
                action.payload
            );

            if (updatedStats) {
                listenerApi.dispatch(
                    unlimitedGameResultSaveSucceeded(updatedStats)
                );
            }
        } catch (error) {
            console.error("Could not save game result:", error);

            listenerApi.dispatch(
                unlimitedGameResultSaveFailed(error.message)
            );
        }
    }
});

// The shared application state.
export const store = configureStore({
    reducer: {
        countries: countryReducer,
        game: gameReducer,
        auth: authReducer,
        userProfile: userProfileReducer
    },

    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().prepend(
            persistenceListener.middleware
        )
});

// Start loading country data through the application state.
export const initializeApplication = () => (dispatch) => {
    return dispatch(loadCountries());
};
