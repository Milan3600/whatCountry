import { configureStore } from "@reduxjs/toolkit";

import countryReducer, {
    loadCountries
} from "../country/countryModel.js";

import gameReducer from "../game/gameModel.js";

import authReducer from "../auth/authModel.js";

import userProfileReducer from "../profile/profileModel.js";

import leaderboardReducer from "../leaderboard/leaderboardModel.js";

import {
    persistenceListener,
    registerUser,
    loginUser,
    resetPassword,
    logoutUser,
    startAuthListener
} from "./applicationStateListenersModel.js";

// Export application-level authentication operations for Presenters.
export {
    registerUser,
    loginUser,
    resetPassword,
    logoutUser,
    startAuthListener
};

// Configure the central Redux store.
export const store = configureStore({
    reducer: {
        countries: countryReducer,
        game: gameReducer,
        auth: authReducer,
        userProfile: userProfileReducer,
        leaderboard: leaderboardReducer
    },

    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().prepend(
            persistenceListener.middleware
        )
});

// Load the initial country data required by the application.
export const initializeApplication = () => (dispatch) => {
    return dispatch(loadCountries());
};