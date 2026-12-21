
import {
    createListenerMiddleware
} from "@reduxjs/toolkit";

import {
    registerUser,
    loginUser,
    resetPassword,
    logoutUser,
    startAuthListener,
    registerAuthStateListeners
} from "./authStateListenersModel.js";

import {
    registerProfileStateListeners
} from "./profileStateListenersModel.js";

import {
    registerGameStateListeners
} from "./gameStateListenersModel.js";

import {
    registerLeaderboardStateListeners
} from "./leaderboardStateListenersModel.js";

// Re-export authentication operations for the application store.
export {
    registerUser,
    loginUser,
    resetPassword,
    logoutUser,
    startAuthListener
};

// Create the shared Redux listener middleware.
export const persistenceListener = createListenerMiddleware();

// Daily progress saves must be serialized and shared with
// the Home and Leaderboard workflows.
const dailySaveQueue = {
    current: Promise.resolve()
};

// Register the application-level persistence workflows.
registerAuthStateListeners(persistenceListener);

registerProfileStateListeners(persistenceListener);

registerGameStateListeners(
    persistenceListener,
    dailySaveQueue
);

registerLeaderboardStateListeners(
    persistenceListener,
    dailySaveQueue
);
