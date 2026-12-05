
import { configureStore } from "@reduxjs/toolkit";

import countryReducer, {
    loadCountries
} from "../country/countryModel.js";

import gameReducer from "../game/gameModel.js";

// The shared application state.
export const store = configureStore({
    reducer: {
        countries: countryReducer,
        game: gameReducer
    }
});

// Start loading country data through the application state.
export const initializeApplication = () => (dispatch) => {
    return dispatch(loadCountries());
};
