import {
    updateDisplayName,
    saveUnlimitedGameResult
} from "./profilePersistence.js";

import {
    firebaseConnectionCheckSucceeded,
    firebaseConnectionCheckFailed,
    unlimitedGameResultSaveRequested,
    unlimitedGameResultSaveSucceeded,
    unlimitedGameResultSaveFailed,
    displayNameUpdateRequested,
    displayNameUpdateSucceeded,
    displayNameUpdateFailed
} from "./profileModel.js";

function isFirebaseConnectionError(error) {
    const code = String(error?.code ?? "").toLowerCase();
    const message = String(error?.message ?? "").toLowerCase();

    return (
        code.includes("unavailable") ||
        code.includes("deadline-exceeded") ||
        code.includes("network-request-failed") ||
        message.includes("client is offline") ||
        message.includes("network request failed") ||
        message.includes("network error") ||
        message.includes("failed to fetch") ||
        message.includes("connection failed") ||
        message.includes("failed to get document from server") ||
        message.includes("failed to get documents from server") ||
        message.includes("timed out") ||
        message.includes("timeout") ||
        message.includes("the network is unavailable")
    );
}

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

                // A successful Firestore write confirms connectivity.
                listenerApi.dispatch(
                    firebaseConnectionCheckSucceeded()
                );
            } catch (error) {
                console.error(
                    "Could not update display name:",
                    error
                );

                const latestUser = listenerApi.getState().auth.user;

                if (latestUser?.uid === user.uid) {
                    if (isFirebaseConnectionError(error)) {
                        listenerApi.dispatch(
                            firebaseConnectionCheckFailed()
                        );
                    }

                    listenerApi.dispatch(
                        displayNameUpdateFailed(error.message)
                    );
                }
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

                const latestUser = listenerApi.getState().auth.user;

                if (latestUser?.uid !== user.uid) {
                    return;
                }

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

                const latestUser = listenerApi.getState().auth.user;

                if (latestUser?.uid === user.uid) {
                    if (isFirebaseConnectionError(error)) {
                        listenerApi.dispatch(
                            firebaseConnectionCheckFailed()
                        );
                    }

                    listenerApi.dispatch(
                        unlimitedGameResultSaveFailed(
                            "Your game was completed, but your statistics could not be saved. Please check your internet connection."
                        )
                    );
                }
            }
        }
    });
}