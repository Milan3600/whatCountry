
import {
    createAsyncThunk,
    createSlice
} from "@reduxjs/toolkit";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendPasswordResetEmail,
    signOut,
    onAuthStateChanged,
    deleteUser
} from "firebase/auth";

import { auth } from "../app/firebaseConfig.js";

import {
    loadOrCreateUserProfile,
    updateDisplayName
} from "../profile/profilePersistence.js";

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

export const registerUser = createAsyncThunk(
    "auth/registerUser",
    async (
        { email, password, displayName },
        { rejectWithValue }
    ) => {
        let createdUser = null;

        try {
            const result = await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );

            createdUser = result.user;

            try {
                await loadOrCreateUserProfile(createdUser);
            } catch (error) {
                console.error(
                    "Registration failed while creating/loading Firestore profile:",
                    error
                );

                throw error;
            }

            let savedDisplayName;

            try {
                savedDisplayName = await updateDisplayName(
                    createdUser,
                    displayName
                );
            } catch (error) {
                console.error(
                    "Registration failed while reserving username or updating profile:",
                    error
                );

                throw error;
            }

            return {
                uid: createdUser.uid,
                email: createdUser.email,
                displayName: savedDisplayName
            };
        } catch (error) {
            console.error("Registration failed:", error);

            if (createdUser) {
                try {
                    await deleteUser(createdUser);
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

export const loginUser = createAsyncThunk(
    "auth/loginUser",
    async ({ email, password }, { rejectWithValue }) => {
        try {
            const result = await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

            return {
                uid: result.user.uid,
                email: result.user.email
            };
        } catch (error) {
            return rejectWithValue(getAuthErrorMessage(error));
        }
    }
);

export const resetPassword = createAsyncThunk(
    "auth/resetPassword",
    async (email, { rejectWithValue }) => {
        try {
            await sendPasswordResetEmail(auth, email);

            return true;
        } catch (error) {
            if (error.code === "auth/user-not-found") {
                return true;
            }

            return rejectWithValue(getAuthErrorMessage(error));
        }
    }
);

export const logoutUser = createAsyncThunk(
    "auth/logoutUser",
    async (_, { rejectWithValue }) => {
        try {
            await signOut(auth);
        } catch (error) {
            return rejectWithValue(getAuthErrorMessage(error));
        }
    }
);

const authSlice = createSlice({
    name: "auth",

    initialState: {
        user: undefined,
        loading: false,
        error: null,
        notification: null,
        notificationId: 0
    },

    reducers: {
        authUserChanged: (state, action) => {
            state.user = action.payload;
            state.loading = false;
            state.error = null;
        },

        clearAuthError: (state) => {
            state.error = null;
        },

        dismissAuthNotification: (state) => {
            state.notification = null;
        }
    },

    extraReducers: (builder) => {
        builder
            .addCase(registerUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(registerUser.fulfilled, (state) => {
                state.loading = false;
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state) => {
                state.loading = false;
                state.notificationId += 1;
                state.notification = {
                    id: state.notificationId,
                    type: "success",
                    message: "Login successful!"
                };
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            .addCase(resetPassword.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(resetPassword.fulfilled, (state) => {
                state.loading = false;
            })
            .addCase(resetPassword.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            .addCase(logoutUser.pending, (state) => {
                state.loading = true;
            })
            .addCase(logoutUser.fulfilled, (state) => {
                state.loading = false;
                state.notificationId += 1;
                state.notification = {
                    id: state.notificationId,
                    type: "success",
                    message: "You have logged out successfully."
                };
            })
            .addCase(logoutUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export const {
    authUserChanged,
    clearAuthError,
    dismissAuthNotification
} = authSlice.actions;

export const selectAuthUser = (state) => state.auth.user;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectAuthError = (state) => state.auth.error;
export const selectAuthNotification = (state) =>
    state.auth.notification;

export function startAuthListener() {
    return (dispatch) => {
        return onAuthStateChanged(auth, (firebaseUser) => {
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

export default authSlice.reducer;
