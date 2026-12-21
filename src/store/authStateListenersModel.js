
import {
    createAsyncThunk
} from "@reduxjs/toolkit";

import {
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

import {
    loadOrCreateUserProfile,
    updateDisplayName
} from "../profile/profilePersistence.js";

import {
    profileLoading,
    profileLoaded,
    profileCleared,
    profileLoadFailed
} from "../profile/profileModel.js";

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

// Register the Redux listeners related to authentication
// and profile initialization after authentication changes.
export function registerAuthStateListeners(listener) {
    const registrationsInProgress = new Set();

    listener.startListening({
        actionCreator: registerUser.pending,

        effect: (action) => {
            registrationsInProgress.add(action.meta.requestId);
        }
    });

    listener.startListening({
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

    listener.startListening({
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

    listener.startListening({
        actionCreator: registerUser.rejected,

        effect: (action) => {
            registrationsInProgress.delete(action.meta.requestId);
        }
    });
}
