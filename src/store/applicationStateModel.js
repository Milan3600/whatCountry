
import { configureStore } from "@reduxjs/toolkit";

import countryReducer, {
    loadCountries
} from "../country/countryModel.js";

import gameReducer from "../game/gameModel.js";
import authReducer from "../auth/authModel.js";

import userProfileReducer from "../profile/profileModel.js";
import leaderboardReducer from "../leaderboard/leaderboardModel.js";

// Create the application store.
// Middleware is injected by the application composition root.
export function createApplicationStore(additionalMiddleware) {
    return configureStore({
        reducer: {
            countries: countryReducer,
            game: gameReducer,
            auth: authReducer,
            userProfile: userProfileReducer,
            leaderboard: leaderboardReducer
        },

        middleware: (getDefaultMiddleware) => {
            const middleware = getDefaultMiddleware();

            return additionalMiddleware
                ? middleware.prepend(additionalMiddleware)
                : middleware;
        }
    });
}

// Load the initial country data required by the application.
export const initializeApplication = () => (dispatch) => {
    return dispatch(loadCountries());
};
