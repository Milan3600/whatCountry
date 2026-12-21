
import { createSlice } from "@reduxjs/toolkit";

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
            // Registration
            .addCase("auth/registerUser/pending", (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase("auth/registerUser/fulfilled", (state) => {
                state.loading = false;
                state.notificationId += 1;
                state.notification = {
                    id: state.notificationId,
                    type: "success",
                    message: "Account created successfully!"
                };
            })
            .addCase("auth/registerUser/rejected", (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Login
            .addCase("auth/loginUser/pending", (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase("auth/loginUser/fulfilled", (state) => {
                state.loading = false;
                state.notificationId += 1;
                state.notification = {
                    id: state.notificationId,
                    type: "success",
                    message: "Login successful!"
                };
            })
            .addCase("auth/loginUser/rejected", (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Password reset
            .addCase("auth/resetPassword/pending", (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase("auth/resetPassword/fulfilled", (state) => {
                state.loading = false;
            })
            .addCase("auth/resetPassword/rejected", (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Logout
            .addCase("auth/logoutUser/pending", (state) => {
                state.loading = true;
            })
            .addCase("auth/logoutUser/fulfilled", (state) => {
                state.loading = false;
                state.notificationId += 1;
                state.notification = {
                    id: state.notificationId,
                    type: "success",
                    message: "You have logged out successfully."
                };
            })
            .addCase("auth/logoutUser/rejected", (state, action) => {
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

export default authSlice.reducer;
