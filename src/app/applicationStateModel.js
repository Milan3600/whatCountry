
import {
    configureStore,
    createListenerMiddleware,
    isAnyOf
} from "@reduxjs/toolkit";

import countryReducer, {
    loadCountries
} from "../country/countryModel.js";

import gameReducer, {
    startDailyGame,
    submitGuess,
    revealNeighbourOutlines,
    revealNeighbourNames,
    restoreDailyGameProgress
} from "../game/gameModel.js";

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
    saveUnlimitedGameResult,
    loadDailyGameProgress,
    saveDailyGameProgress
} from "./userProfilePersistence.js";

const persistenceListener = createListenerMiddleware();

// Load or clear the profile whenever authentication changes.
persistenceListener.startListening({
    actionCreator: authUserChanged,

    effect: async (action, listenerApi) => {
        listenerApi.cancelActiveListeners();

        const user = action.payload;

        if (!user?.uid) {
            listenerApi.dispatch(profileCleared());
            return;
        }

        listenerApi.dispatch(profileLoading());

        try {
            const profile = await loadOrCreateUserProfile(user);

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

// Save completed Unlimited game results through Redux.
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

// Load saved progress when a Daily challenge starts.
persistenceListener.startListening({
    actionCreator: startDailyGame.fulfilled,

    effect: async (action, listenerApi) => {
        const user = listenerApi.getState().auth.user;
        const dateKey = action.payload.dateKey;

        if (!user?.uid || !dateKey) {
            return;
        }

        try {
            const savedProgress = await loadDailyGameProgress(
                user,
                dateKey
            );

            const currentState = listenerApi.getState();
            const currentUser = currentState.auth.user;
            const currentGame = currentState.game;

            // Avoid restoring data for another account or date.
            if (
                currentUser?.uid !== user.uid ||
                currentGame.mode !== "daily" ||
                currentGame.dateKey !== dateKey
            ) {
                return;
            }

            if (savedProgress) {
                listenerApi.dispatch(
                    restoreDailyGameProgress(savedProgress)
                );
            } else {
                await saveDailyGameProgress(
                    user,
                    dateKey,
                    getDailyProgress(currentGame)
                );
            }
        } catch (error) {
            console.error(
                "Could not load daily game progress:",
                error
            );
        }
    }
});

// Save progress after guesses or hints.
persistenceListener.startListening({
    matcher: isAnyOf(
        submitGuess,
        revealNeighbourOutlines,
        revealNeighbourNames
    ),

    effect: async (_, listenerApi) => {
        // Debounce rapid changes and save the latest state.
        listenerApi.cancelActiveListeners();
        await listenerApi.delay(250);

        const state = listenerApi.getState();
        const user = state.auth.user;
        const game = state.game;

        if (
            !user?.uid ||
            game.mode !== "daily" ||
            !game.dateKey ||
            !game.startedAt
        ) {
            return;
        }

        try {
            await saveDailyGameProgress(
                user,
                game.dateKey,
                getDailyProgress(game)
            );
        } catch (error) {
            console.error(
                "Could not save daily game progress:",
                error
            );
        }
    }
});

// Extract only the player's progress, not the generated challenge.
function getDailyProgress(game) {
    return {
        dateKey: game.dateKey,
        guesses: game.guesses,
        guessedCountryCodes: game.guessedCountryCodes,
        revealedClueCount: game.revealedClueCount,
        activeClueIndex: game.activeClueIndex,
        neighbourHintLevel: game.neighbourHintLevel,
        hintPenalty: game.hintPenalty,
        status: game.status,
        score: game.score,
        scoreBreakdown: game.scoreBreakdown,
        startedAt: game.startedAt,
        endedAt: game.endedAt
    };
}

// Shared application state.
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

// Load country data through the application state.
export const initializeApplication = () => (dispatch) => {
    return dispatch(loadCountries());
};
