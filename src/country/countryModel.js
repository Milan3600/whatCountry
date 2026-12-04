
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getAllCountries } from "./countryDataService.js";

export function createCountry(apiCountry) {
    if (!apiCountry || !apiCountry.alpha2Code || !apiCountry.name) {
        throw new Error("Invalid country data received from API");
    }

    return {
        code: apiCountry.alpha2Code,
        code3: apiCountry.alpha3Code,
        name: apiCountry.name,
        capital: apiCountry.capital ?? null,
        population: apiCountry.population ?? null,
        region: apiCountry.region ?? null,
        subregion: apiCountry.subregion ?? null,
        callingCodes: apiCountry.callingCodes ?? [],
        borders: apiCountry.borders ?? [],
        flag: apiCountry.flag ?? null,
        flagImage: apiCountry.flags?.svg ?? null,
        area: apiCountry.area ?? null,
        latlng: apiCountry.latlng ?? null,
        currencies: apiCountry.currencies ?? [],
        languages: apiCountry.languages ?? []
    };
}

// Fetch and normalise the country list.
export const loadCountries = createAsyncThunk(
    "countries/loadCountries",
    async () => {
        const apiCountries = await getAllCountries();
        return apiCountries.map(createCountry);
    }
);

const countrySlice = createSlice({
    name: "countries",

    initialState: {
        countries: [],
        status: "idle",
        error: null
    },

    reducers: {},

    extraReducers: (builder) => {
        builder
            .addCase(loadCountries.pending, (state) => {
                state.status = "loading";
                state.error = null;
            })
            .addCase(loadCountries.fulfilled, (state, action) => {
                state.countries = action.payload;
                state.status = "succeeded";
            })
            .addCase(loadCountries.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.error.message;
            });
    }
});

export default countrySlice.reducer;

export const selectCountries = (state) =>
    state.countries.countries;

export const selectCountriesStatus = (state) =>
    state.countries.status;

export const selectCountriesError = (state) =>
    state.countries.error;
