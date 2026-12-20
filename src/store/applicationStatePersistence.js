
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
} from "./authStatePersistence.js";

import {
    registerProfileStateListeners
} from "./profileStatePersistence.js";

import {
    registerGameStateListeners
} from "./gameStatePersistence.js";

import {
    registerLeaderboardStateListeners
} from "./leaderboardStatePersistence.js";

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
