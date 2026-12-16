import { configureStore } from "@reduxjs/toolkit";

import countryReducer, {
    loadCountries
} from "../country/countryModel.js";

import gameReducer from "../game/gameModel.js";
import authReducer from "../auth/authModel.js";
import userProfileReducer from "./userProfileModel.js";

// The shared application state.
export const store = configureStore({
    reducer: {
        countries: countryReducer,
        game: gameReducer,
        auth: authReducer,
        userProfile: userProfileReducer
    }
});

// Start loading country data through the application state.
export const initializeApplication = () => (dispatch) => {
    return dispatch(loadCountries());
};