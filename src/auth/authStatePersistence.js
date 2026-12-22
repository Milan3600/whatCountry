
import {
    authUserChanged,
    registerUserRequested,
    loginUserRequested,
    resetPasswordRequested,
    logoutUserRequested,
    authOperationSucceeded,
    authOperationFailed
} from "./authModel.js";

import {
    createAuthUser,
    signInAuthUser,
    sendAuthPasswordReset,
    signOutAuthUser,
    observeAuthState,
    deleteAuthUser
} from "./authPersistence.js";

import {
    loadOrCreateUserProfile,
    updateDisplayName
} from "../profile/profilePersistence.js";

import {
    profileLoadRequested,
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

function getProfileLoadErrorMessage() {
    return "We couldn't load your profile. Please check your internet connection and try again.";
}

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

export function registerAuthStateListeners(listener) {
    let registrationsInProgress = 0;

    // Register a new account.
    listener.startListening({
        actionCreator: registerUserRequested,

        effect: async (action, listenerApi) => {
            registrationsInProgress += 1;

            let createdUser = null;

            try {
                const { email, password, displayName } = action.payload;

                createdUser = await createAuthUser(email, password);

                await loadOrCreateUserProfile(createdUser);

                const savedDisplayName = await updateDisplayName(
                    createdUser,
                    displayName
                );

                listenerApi.dispatch(
                    authOperationSucceeded({
                        operation: "register",
                        result: {
                            uid: createdUser.uid,
                            email: createdUser.email,
                            displayName: savedDisplayName
                        }
                    })
                );

                const currentUser = listenerApi.getState().auth.user;

                if (currentUser?.uid === createdUser.uid) {
                    listenerApi.dispatch(profileLoading());

                    try {
                        const profile = await loadOrCreateUserProfile({
                            uid: createdUser.uid,
                            email: createdUser.email
                        });

                        const latestUser = listenerApi.getState().auth.user;

                        if (latestUser?.uid === createdUser.uid) {
                            listenerApi.dispatch(profileLoaded(profile));
                        }
                    } catch (error) {
                        console.error("Could not load registered user profile:", error);

                        const latestUser = listenerApi.getState().auth.user;

                        if (latestUser?.uid === createdUser.uid) {
                            listenerApi.dispatch(
                                profileLoadFailed(
                                    getProfileLoadErrorMessage()
                                )
                            );
                        }
                    }
                }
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

                listenerApi.dispatch(
                    authOperationFailed({
                        operation: "register",
                        error: getAuthErrorMessage(error)
                    })
                );
            } finally {
                registrationsInProgress -= 1;
            }
        }
    });

    // Log in.
    listener.startListening({
        actionCreator: loginUserRequested,

        effect: async (action, listenerApi) => {
            try {
                const { email, password } = action.payload;

                const user = await signInAuthUser(email, password);

                listenerApi.dispatch(
                    authOperationSucceeded({
                        operation: "login",
                        result: {
                            uid: user.uid,
                            email: user.email
                        }
                    })
                );
            } catch (error) {
                listenerApi.dispatch(
                    authOperationFailed({
                        operation: "login",
                        error: getAuthErrorMessage(error)
                    })
                );
            }
        }
    });

    // Send password reset email.
    listener.startListening({
        actionCreator: resetPasswordRequested,

        effect: async (action, listenerApi) => {
            try {
                await sendAuthPasswordReset(action.payload);

                listenerApi.dispatch(
                    authOperationSucceeded({
                        operation: "resetPassword",
                        result: true
                    })
                );
            } catch (error) {
                if (error.code === "auth/user-not-found") {
                    listenerApi.dispatch(
                        authOperationSucceeded({
                            operation: "resetPassword",
                            result: true
                        })
                    );

                    return;
                }

                listenerApi.dispatch(
                    authOperationFailed({
                        operation: "resetPassword",
                        error: getAuthErrorMessage(error)
                    })
                );
            }
        }
    });

    // Log out.
    listener.startListening({
        actionCreator: logoutUserRequested,

        effect: async (_, listenerApi) => {
            try {
                await signOutAuthUser();

                listenerApi.dispatch(
                    authOperationSucceeded({
                        operation: "logout"
                    })
                );
            } catch (error) {
                listenerApi.dispatch(
                    authOperationFailed({
                        operation: "logout",
                        error: getAuthErrorMessage(error)
                    })
                );
            }
        }
    });

    // Load the profile when the user explicitly requests a retry.
    listener.startListening({
        actionCreator: profileLoadRequested,

        effect: async (_, listenerApi) => {
            const user = listenerApi.getState().auth.user;

            if (!user?.uid) {
                listenerApi.dispatch(profileCleared());
                return;
            }

            listenerApi.dispatch(profileLoading());

            try {
                const profile = await loadOrCreateUserProfile(user);

                const latestUser = listenerApi.getState().auth.user;

                if (latestUser?.uid === user.uid) {
                    listenerApi.dispatch(profileLoaded(profile));
                }
            } catch (error) {
                console.error("Could not reload user profile:", error);

                const latestUser = listenerApi.getState().auth.user;

                if (latestUser?.uid === user.uid) {
                    listenerApi.dispatch(
                        profileLoadFailed(
                            getProfileLoadErrorMessage()
                        )
                    );
                }
            }
        }
    });

    // React to Firebase authentication state changes.
    listener.startListening({
        actionCreator: authUserChanged,

        effect: async (action, listenerApi) => {
            listenerApi.cancelActiveListeners();

            const user = action.payload;

            if (!user?.uid) {
                listenerApi.dispatch(profileCleared());
                return;
            }

            if (registrationsInProgress > 0) {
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
                console.error("Could not load user profile:", error);

                const currentUser = listenerApi.getState().auth.user;

                if (currentUser?.uid === user.uid) {
                    listenerApi.dispatch(
                        profileLoadFailed(
                            getProfileLoadErrorMessage()
                        )
                    );
                }
            }
        }
    });
}
