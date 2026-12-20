
import {
    updateDisplayName,
    saveUnlimitedGameResult
} from "../profile/profilePersistence.js";

import {
    unlimitedGameResultSaveRequested,
    unlimitedGameResultSaveSucceeded,
    unlimitedGameResultSaveFailed,
    displayNameUpdateRequested,
    displayNameUpdateSucceeded,
    displayNameUpdateFailed
} from "../profile/profileModel.js";

// Register the Redux listeners related to profile persistence.
export function registerProfileStateListeners(listener) {
    // Update the user's profile display name.
    // Historical leaderboard entries are handled by the
    // leaderboard persistence workflow.
    listener.startListening({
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
            } catch (error) {
                listenerApi.dispatch(
                    displayNameUpdateFailed(error.message)
                );
            }
        }
    });

    // Save completed Unlimited game results through Redux.
    listener.startListening({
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
}
