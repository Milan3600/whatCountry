
import { createAction, createSlice } from "@reduxjs/toolkit";

export const registerUserRequested = createAction(
    "auth/registerUserRequested"
);

export const loginUserRequested = createAction(
    "auth/loginUserRequested"
);

export const resetPasswordRequested = createAction(
    "auth/resetPasswordRequested"
);

export const logoutUserRequested = createAction(
    "auth/logoutUserRequested"
);

export const authOperationSucceeded = createAction(
    "auth/authOperationSucceeded"
);

export const authOperationFailed = createAction(
    "auth/authOperationFailed"
);

const initialState = {
    user: undefined,
    loading: false,
    error: null,
    notification: null,
    notificationId: 0,
    operation: null,
    operationStatus: "idle"
};

const authSlice = createSlice({
    name: "auth",
    initialState,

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
            .addCase(registerUserRequested, (state) => {
                state.loading = true;
                state.error = null;
                state.operation = "register";
                state.operationStatus = "pending";
            })
            .addCase(loginUserRequested, (state) => {
                state.loading = true;
                state.error = null;
                state.operation = "login";
                state.operationStatus = "pending";
            })
            .addCase(resetPasswordRequested, (state) => {
                state.loading = true;
                state.error = null;
                state.operation = "resetPassword";
                state.operationStatus = "pending";
            })
            .addCase(logoutUserRequested, (state) => {
                state.loading = true;
                state.error = null;
                state.operation = "logout";
                state.operationStatus = "pending";
            })
            .addCase(authOperationSucceeded, (state, action) => {
                const { operation } = action.payload;

                state.loading = false;
                state.error = null;
                state.operationStatus = "succeeded";

                if (operation === "register") {
                    state.notificationId += 1;
                    state.notification = {
                        id: state.notificationId,
                        type: "success",
                        message: "Account created successfully!"
                    };
                }

                if (operation === "login") {
                    state.notificationId += 1;
                    state.notification = {
                        id: state.notificationId,
                        type: "success",
                        message: "Login successful!"
                    };
                }

                if (operation === "logout") {
                    state.notificationId += 1;
                    state.notification = {
                        id: state.notificationId,
                        type: "success",
                        message: "You have logged out successfully."
                    };
                }
            })
            .addCase(authOperationFailed, (state, action) => {
                state.loading = false;
                state.error = action.payload.error;
                state.operationStatus = "failed";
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

export const selectAuthOperation = (state) =>
    state.auth.operation;

export const selectAuthOperationStatus = (state) =>
    state.auth.operationStatus;

export default authSlice.reducer;
