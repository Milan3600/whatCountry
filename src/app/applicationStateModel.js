
import {
    configureStore,
    createListenerMiddleware,
    createAsyncThunk,
    isAnyOf
} from "@reduxjs/toolkit";

import countryReducer, {
    loadCountries,
    selectUNMemberCountries
} from "../country/countryModel.js";

import gameReducer, {
    startDailyGame,
    getDailyMysteryCountry,
    submitGuess,
    setActiveClue,
    revealNeighbourOutlines,
    revealNeighbourNames,
    resumeDailyTimer,
    pauseDailyTimer,
    restoreDailyGameProgress,
    dailyProgressLoadCompleted,
    dailyProgressLoadFailed,
    dailyHomeStatusRequested,
    dailyHomeStatusLoaded,
    dailyHomeStatusLoadFailed
} from "../game/gameModel.js";

import authReducer, {
    authUserChanged
} from "../auth/authModel.js";

import {
    createAuthUser,
    signInAuthUser,
    sendAuthPasswordReset,
    signOutAuthUser,
    observeAuthState,
    deleteAuthUser
} from "../auth/authPersistence.js";

import userProfileReducer, {
    profileLoading,
    profileLoaded,
    profileCleared,
    profileLoadFailed,
    unlimitedGameResultSaveRequested,
    unlimitedGameResultSaveSucceeded,
    unlimitedGameResultSaveFailed,
    dailyGameResultSaveRequested,
    dailyGameResultSaveSucceeded,
    dailyGameResultSaveFailed,
    displayNameUpdateRequested,
    displayNameUpdateSucceeded,
    displayNameUpdateFailed
} from "../profile/profileModel.js";

import {
    loadOrCreateUserProfile,
    saveUnlimitedGameResult,
    recordDailyGameResult,
    updateDisplayName
} from "../profile/profilePersistence.js";

import {
    loadDailyGameProgress,
    saveDailyGameProgress
} from "../game/dailyGamePersistence.js";

import leaderboardReducer, {
    leaderboardLoadRequested,
    leaderboardLoadSucceeded,
    leaderboardLoadFailed,
    leaderboardDatesLoadRequested,
    leaderboardDatesLoadSucceeded,
    leaderboardDatesLoadFailed,
    leaderboardAllTimeLoadRequested,
    leaderboardAllTimeLoadSucceeded,
    leaderboardAllTimeLoadFailed
} from "../leaderboard/leaderboardModel.js";

import {
    loadDailyLeaderboardDetails,
    loadAvailableLeaderboardDates,
    loadAllTimeLeaderboard,
    submitDailyLeaderboardResult,
    updateHistoricalLeaderboardDisplayName
} from "../leaderboard/leaderboardPersistence.js";

function getAuthErrorMessage(error) {
    switch (error.code) {
        case "auth/invalid-credential":
        case "auth/wrong-password":
        case "auth/user-not-found":
            return "Invalid email or password. Please check your credentials and try again.";

        case "auth/email-already-in-use":
            return "An account with this email address already exists.";

        case "auth/invalid-email":
            return "Please enter a valid email address.";

        case "auth/weak-password":
            return "Your password is too weak. Please choose a stronger password.";

        case "auth/too-many-requests":
            return "Too many attempts. Please wait a while and try again.";

        case "auth/network-request-failed":
            return "A network error occurred. Please check your internet connection.";

        default:
            return error.message || "Something went wrong. Please try again.";
    }
}

// Register a user and initialize their Firestore profile.
export const registerUser = createAsyncThunk(
    "auth/registerUser",
    async (
        { email, password, displayName },
        { rejectWithValue }
    ) => {
        let createdUser = null;

        try {
            createdUser = await createAuthUser(email, password);

            await loadOrCreateUserProfile(createdUser);

            const savedDisplayName = await updateDisplayName(
                createdUser,
                displayName
            );

            return {
                uid: createdUser.uid,
                email: createdUser.email,
                displayName: savedDisplayName
            };
        } catch (error) {
            console.error("Registration failed:", error);

            if (createdUser) {
                try {
                    await deleteAuthUser(createdUser);
                } catch (cleanupError) {
                    console.error(
                        "Registration cleanup failed while deleting the newly created Auth user:",
                        cleanupError
                    );
                }
            }

            return rejectWithValue(getAuthErrorMessage(error));
        }
    }
);

// Sign in an existing user.
export const loginUser = createAsyncThunk(
    "auth/loginUser",
    async ({ email, password }, { rejectWithValue }) => {
        try {
            const user = await signInAuthUser(email, password);

            return {
                uid: user.uid,
                email: user.email
            };
        } catch (error) {
            return rejectWithValue(getAuthErrorMessage(error));
        }
    }
);

// Send a password-reset email.
export const resetPassword = createAsyncThunk(
    "auth/resetPassword",
    async (email, { rejectWithValue }) => {
        try {
            await sendAuthPasswordReset(email);
            return true;
        } catch (error) {
            if (error.code === "auth/user-not-found") {
                return true;
            }

            return rejectWithValue(getAuthErrorMessage(error));
        }
    }
);

// Sign out the current user.
export const logoutUser = createAsyncThunk(
    "auth/logoutUser",
    async (_, { rejectWithValue }) => {
        try {
            await signOutAuthUser();
        } catch (error) {
            return rejectWithValue(getAuthErrorMessage(error));
        }
    }
);

// Start monitoring Firebase Authentication state.
export function startAuthListener() {
    return (dispatch) => {
        return observeAuthState((firebaseUser) => {
            dispatch(
                authUserChanged(
                    firebaseUser
                        ? {
                            uid: firebaseUser.uid,
                            email: firebaseUser.email
                        }
                        : null
                )
            );
        });
    };
}

const persistenceListener = createListenerMiddleware();

let dailySaveQueue = Promise.resolve();

// Track registrations currently being handled.
// The auth listener must not independently create their profiles.
const registrationsInProgress = new Set();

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
        endedAt: game.endedAt,
        elapsedTimeMs: game.elapsedTimeMs,
        timerStartedAt: game.timerStartedAt,

        mysteryCountry: game.mysteryCountry
            ? {
                name: game.mysteryCountry.name,
                code: game.mysteryCountry.code
            }
            : null
    };
}

// Mark registration as in progress before Firebase authentication
// changes trigger the authUserChanged listener.
persistenceListener.startListening({
    actionCreator: registerUser.pending,

    effect: (action) => {
        registrationsInProgress.add(action.meta.requestId);
    }
});

// Load or clear the profile whenever authentication changes.
// During registration, registerUser is responsible for profile creation.
persistenceListener.startListening({
    actionCreator: authUserChanged,

    effect: async (action, listenerApi) => {
        listenerApi.cancelActiveListeners();

        const user = action.payload;

        if (!user?.uid) {
            listenerApi.dispatch(profileCleared());
            return;
        }

        if (registrationsInProgress.size > 0) {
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

// Load the profile after registration has created it and saved
// the display name and username reservation.
persistenceListener.startListening({
    actionCreator: registerUser.fulfilled,

    effect: async (action, listenerApi) => {
        registrationsInProgress.delete(action.meta.requestId);

        const registeredUser = action.payload;

        if (!registeredUser?.uid) {
            return;
        }

        const currentUser = listenerApi.getState().auth.user;

        if (currentUser?.uid !== registeredUser.uid) {
            return;
        }

        listenerApi.dispatch(profileLoading());

        try {
            const profile = await loadOrCreateUserProfile({
                uid: registeredUser.uid,
                email: registeredUser.email
            });

            const latestUser = listenerApi.getState().auth.user;

            if (latestUser?.uid === registeredUser.uid) {
                listenerApi.dispatch(profileLoaded(profile));
            }
        } catch (error) {
            const latestUser = listenerApi.getState().auth.user;

            if (latestUser?.uid === registeredUser.uid) {
                listenerApi.dispatch(
                    profileLoadFailed(error.message)
                );
            }
        }
    }
});

// Clean up registration tracking after failed registration.
persistenceListener.startListening({
    actionCreator: registerUser.rejected,

    effect: (action) => {
        registrationsInProgress.delete(action.meta.requestId);
    }
});

// Update the profile username and synchronize historical
// Daily leaderboard entries for that user.
persistenceListener.startListening({
    actionCreator: displayNameUpdateRequested,

    effect: async (action, listenerApi) => {
        const user = listenerApi.getState().auth.user;

        if (!user?.uid) {
            listenerApi.dispatch(
                displayNameUpdateFailed(
                    "You must be signed in to change your username."
                )
            );
            return;
        }

        try {
            const savedDisplayName = await updateDisplayName(
                user,
                action.payload
            );

            const latestUser = listenerApi.getState().auth.user;

            if (latestUser?.uid !== user.uid) {
                return;
            }

            listenerApi.dispatch(
                displayNameUpdateSucceeded(savedDisplayName)
            );

            try {
                await updateHistoricalLeaderboardDisplayName(
                    user,
                    savedDisplayName
                );
            } catch (historyError) {
                console.error(
                    "Username changed, but historical leaderboard entries could not all be updated:",
                    historyError
                );
            }
        } catch (error) {
            listenerApi.dispatch(
                displayNameUpdateFailed(error.message)
            );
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
            console.error(
                "Could not save game result:",
                error
            );

            listenerApi.dispatch(
                unlimitedGameResultSaveFailed(error.message)
            );
        }
    }
});

// Load saved progress after generating today's deterministic challenge.
persistenceListener.startListening({
    actionCreator: startDailyGame.fulfilled,

    effect: async (action, listenerApi) => {
        const user = listenerApi.getState().auth.user;
        const dateKey = action.payload.dateKey;

        if (!user?.uid || !dateKey) {
            listenerApi.dispatch(
                dailyProgressLoadFailed(
                    "You must be signed in to play Daily Mode."
                )
            );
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
                const initialProgress = getDailyProgress(currentGame);

                await saveDailyGameProgress(
                    user,
                    dateKey,
                    initialProgress
                );

                const latestState = listenerApi.getState();

                if (
                    latestState.auth.user?.uid === user.uid &&
                    latestState.game.mode === "daily" &&
                    latestState.game.dateKey === dateKey
                ) {
                    listenerApi.dispatch(dailyProgressLoadCompleted());
                }
            }
        } catch (error) {
            const currentState = listenerApi.getState();

            if (
                currentState.auth.user?.uid === user.uid &&
                currentState.game.mode === "daily" &&
                currentState.game.dateKey === dateKey
            ) {
                console.error(
                    "Could not load or initialize daily game progress:",
                    error
                );

                listenerApi.dispatch(
                    dailyProgressLoadFailed(
                        "Could not load or initialize your Daily challenge. Please return home and try again."
                    )
                );
            }
        }
    }
});

// Save Daily progress after guesses, hints, clue navigation,
// timer actions and restoration of saved progress.
//
// When a guess completes the challenge, wait for this progress
// save to finish before recording statistics or submitting
// the leaderboard result. This prevents competing writes to
// the same Daily progress document.
persistenceListener.startListening({
    matcher: isAnyOf(
        submitGuess,
        setActiveClue,
        revealNeighbourOutlines,
        revealNeighbourNames,
        resumeDailyTimer,
        pauseDailyTimer,
        restoreDailyGameProgress
    ),

    effect: async (action, listenerApi) => {
        const previousState = listenerApi.getOriginalState();
        const previousGame = previousState.game;

        const state = listenerApi.getState();
        const user = state.auth.user;
        const game = state.game;

        if (
            !user?.uid ||
            game.mode !== "daily" ||
            !game.dateKey ||
            !game.startedAt ||
            !game.dailyProgressLoaded
        ) {
            return;
        }

        const userId = user.uid;
        const dateKey = game.dateKey;

        const completedThisAction =
            previousGame.mode === "daily" &&
            previousGame.status === "playing" &&
            previousGame.dateKey === dateKey &&
            ["won", "lost"].includes(game.status);

        const progress = getDailyProgress(game);

        dailySaveQueue = dailySaveQueue
            .catch(() => {})
            .then(async () => {
                const currentState = listenerApi.getState();

                if (
                    currentState.auth.user?.uid !== userId ||
                    currentState.game.mode !== "daily" ||
                    currentState.game.dateKey !== dateKey
                ) {
                    return;
                }

                await saveDailyGameProgress(
                    user,
                    dateKey,
                    progress
                );
            });

        let progressSaved = false;

        try {
            await dailySaveQueue;
            progressSaved = true;
        } catch (error) {
            console.error(
                "Could not save daily game progress:",
                error
            );
        }

        // Only record a newly completed challenge after its final
        // progress has been successfully saved.
        if (!completedThisAction || !progressSaved) {
            return;
        }

        const result = {
            status: game.status,
            score: game.score,
            elapsedTimeMs: game.elapsedTimeMs,
            guessesUsed: game.guesses.length
        };

        listenerApi.dispatch(dailyGameResultSaveRequested());

        try {
            const updatedStats = await recordDailyGameResult(
                user,
                dateKey,
                result
            );

            const latestState = listenerApi.getState();

            if (latestState.auth.user?.uid === userId) {
                listenerApi.dispatch(
                    dailyGameResultSaveSucceeded(updatedStats)
                );
            }
        } catch (error) {
            console.error(
                "Could not save Daily game statistics:",
                error
            );

            const latestState = listenerApi.getState();

            if (latestState.auth.user?.uid === userId) {
                listenerApi.dispatch(
                    dailyGameResultSaveFailed(error.message)
                );
            }
        }

        // Submit the shared leaderboard result after the personal
        // Daily progress save and statistics recording have finished.
        try {
            await submitDailyLeaderboardResult(
                user,
                dateKey,
                result
            );
        } catch (error) {
            console.error(
                "Could not submit Daily leaderboard result:",
                error
            );
        }
    }
});

// Load today's saved Daily status for the Home screen.
persistenceListener.startListening({
    actionCreator: dailyHomeStatusRequested,

    effect: async (action, listenerApi) => {
        const dateKey = action.payload;
        const user = listenerApi.getState().auth.user;

        if (!user?.uid || !dateKey) {
            return;
        }

        try {
            await dailySaveQueue.catch(() => {});

            const progress = await loadDailyGameProgress(
                user,
                dateKey
            );

            const latestState = listenerApi.getState();

            if (
                latestState.auth.user?.uid !== user.uid ||
                new Date().toISOString().slice(0, 10) !== dateKey
            ) {
                return;
            }

            let status = "not-started";

            if (progress?.status === "playing") {
                status = "in-progress";
            } else if (
                progress?.status === "won" ||
                progress?.status === "lost"
            ) {
                status = "completed";
            }

            listenerApi.dispatch(
                dailyHomeStatusLoaded({
                    dateKey,
                    status
                })
            );
        } catch (error) {
            console.error(
                "Could not load Daily status for Home:",
                error
            );

            const latestState = listenerApi.getState();

            if (
                latestState.auth.user?.uid === user.uid &&
                new Date().toISOString().slice(0, 10) === dateKey
            ) {
                listenerApi.dispatch(
                    dailyHomeStatusLoadFailed(
                        "Could not check today's Daily challenge. Please refresh the page."
                    )
                );
            }
        }
    }
});

// Load public leaderboard results and the signed-in user's private
// Daily progress.
//
// Today's mystery country is revealed only to players who completed
// their own challenge. For past dates, calculate the deterministic
// country from the date so it can be revealed to everyone, including
// players who did not take part.
persistenceListener.startListening({
    actionCreator: leaderboardLoadRequested,

    effect: async (action, listenerApi) => {
        const dateKey = action.payload;
        const user = listenerApi.getState().auth.user;

        if (!user?.uid) {
            listenerApi.dispatch(
                leaderboardLoadFailed({
                    dateKey,
                    error: "You must be signed in to view the leaderboard."
                })
            );
            return;
        }

        try {
            await dailySaveQueue.catch(() => {});

            const [details, ownProgress] = await Promise.all([
                loadDailyLeaderboardDetails(dateKey),
                loadDailyGameProgress(user, dateKey)
            ]);

            const latestState = listenerApi.getState();

            if (
                latestState.auth.user?.uid !== user.uid ||
                latestState.leaderboard.dateKey !== dateKey
            ) {
                return;
            }

            const todayDateKey = new Date()
                .toISOString()
                .slice(0, 10);

            const completed =
                ownProgress?.status === "won" ||
                ownProgress?.status === "lost";

            let mysteryCountry = null;
            let personalChallengeStatus = null;

            if (dateKey < todayDateKey) {
                const state = listenerApi.getState();
                const memberCountries = selectUNMemberCountries(state);
                const allCountries = state.countries.countries;

                const dailyChallenge = getDailyMysteryCountry(
                    memberCountries,
                    dateKey,
                    allCountries
                );

                mysteryCountry = dailyChallenge?.country ?? null;

                personalChallengeStatus = completed
                    ? "completed"
                    : "skipped";
            } else if (dateKey === todayDateKey && completed) {
                mysteryCountry = ownProgress.mysteryCountry;
                personalChallengeStatus = "completed";
            }

            listenerApi.dispatch(
                leaderboardLoadSucceeded({
                    ...details,
                    countryName: mysteryCountry?.name ?? null,
                    countryCode: mysteryCountry?.code ?? null,
                    personalChallengeStatus
                })
            );
        } catch (error) {
            const latestState = listenerApi.getState();

            if (
                latestState.auth.user?.uid === user.uid &&
                latestState.leaderboard.dateKey === dateKey
            ) {
                listenerApi.dispatch(
                    leaderboardLoadFailed({
                        dateKey,
                        error: error.message ||
                            "Could not load the leaderboard."
                    })
                );
            }
        }
    }
});

// Load only dates that have submitted results.
persistenceListener.startListening({
    actionCreator: leaderboardDatesLoadRequested,

    effect: async (_, listenerApi) => {
        const user = listenerApi.getState().auth.user;

        if (!user?.uid) {
            listenerApi.dispatch(
                leaderboardDatesLoadFailed(
                    "You must be signed in to view available challenge dates."
                )
            );
            return;
        }

        try {
            const dates = await loadAvailableLeaderboardDates();

            if (listenerApi.getState().auth.user?.uid !== user.uid) {
                return;
            }

            listenerApi.dispatch(
                leaderboardDatesLoadSucceeded(dates)
            );
        } catch (error) {
            if (listenerApi.getState().auth.user?.uid === user.uid) {
                listenerApi.dispatch(
                    leaderboardDatesLoadFailed(
                        error.message ||
                            "Could not load available challenge dates."
                    )
                );
            }
        }
    }
});

// Load all-time aggregated Daily statistics from daily results.
persistenceListener.startListening({
    actionCreator: leaderboardAllTimeLoadRequested,

    effect: async (_, listenerApi) => {
        const user = listenerApi.getState().auth.user;

        if (!user?.uid) {
            listenerApi.dispatch(
                leaderboardAllTimeLoadFailed(
                    "You must be signed in to view the all-time leaderboard."
                )
            );
            return;
        }

        try {
            const results = await loadAllTimeLeaderboard();

            if (listenerApi.getState().auth.user?.uid !== user.uid) {
                return;
            }

            listenerApi.dispatch(
                leaderboardAllTimeLoadSucceeded(results)
            );
        } catch (error) {
            if (listenerApi.getState().auth.user?.uid === user.uid) {
                listenerApi.dispatch(
                    leaderboardAllTimeLoadFailed(
                        error.message ||
                            "Could not load the all-time leaderboard."
                    )
                );
            }
        }
    }
});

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

export const initializeApplication = () => (dispatch) => {
    return dispatch(loadCountries());
};
