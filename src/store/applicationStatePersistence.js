
import {
    createListenerMiddleware
} from "@reduxjs/toolkit";

import {
    registerAuthStateListeners
} from "../auth/authStatePersistence.js";

import {
    registerProfileStateListeners
} from "../profile/profileStatePersistence.js";

import {
    registerGameStateListeners
} from "../game/gameStatePersistence.js";

import {
    registerLeaderboardStateListeners
} from "../leaderboard/leaderboardStatePersistence.js";

// Create the shared middleware responsible for persistence workflows.
export const persistenceListener = createListenerMiddleware();

// Daily progress saves must be serialized and shared by
// the game and leaderboard workflows.
const dailySaveQueue = {
    current: Promise.resolve()
};

// Register listeners that coordinate application state with Persistence.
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
