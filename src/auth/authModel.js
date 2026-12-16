
import {
    createAsyncThunk,
    createSlice
} from "@reduxjs/toolkit";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "firebase/auth";

import { auth } from "../app/firebaseConfig.js";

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
            return "Something went wrong. Please try again.";
    }
}

export const registerUser = createAsyncThunk(
    "auth/registerUser",
    async ({ email, password }, { rejectWithValue }) => {
        try {
            const result = await createUserWithEmailAndPassword(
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
        error: null
    },

    reducers: {
        authUserChanged: (state, action) => {
            state.user = action.payload;
            state.loading = false;
            state.error = null;
        },

        clearAuthError: (state) => {
            state.error = null;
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
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            .addCase(logoutUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(logoutUser.fulfilled, (state) => {
                state.loading = false;
            })
            .addCase(logoutUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export const {
    authUserChanged,
    clearAuthError
} = authSlice.actions;

export const selectAuthUser = (state) => state.auth.user;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectAuthError = (state) => state.auth.error;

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
