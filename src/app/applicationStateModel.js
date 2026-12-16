
import {
    configureStore,
    createListenerMiddleware
} from "@reduxjs/toolkit";

import countryReducer, {
    loadCountries
} from "../country/countryModel.js";

import gameReducer from "../game/gameModel.js";
import authReducer from "../auth/authModel.js";
import userProfileReducer, {
    unlimitedGameResultSaveRequested,
    unlimitedGameResultSaveSucceeded,
    unlimitedGameResultSaveFailed
} from "./userProfileModel.js";

import {
    saveUnlimitedGameResult
} from "./userProfilePersistence.js";

const persistenceListener = createListenerMiddleware();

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
