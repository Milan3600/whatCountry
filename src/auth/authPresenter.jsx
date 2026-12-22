
import { useEffect, useState } from "react";
import { connect } from "react-redux";
import { useNavigate } from "react-router-dom";

import AuthView from "./authView.jsx";

import {
    selectAuthLoading,
    selectAuthError,
    selectAuthOperation,
    selectAuthOperationStatus,
    clearAuthError,
    registerUserRequested,
    loginUserRequested,
    resetPasswordRequested
} from "./authModel.js";

function AuthPresenter({
    loading,
    error,
    operation,
    operationStatus,
    register,
    login,
    sendPasswordReset,
    clearError
}) {
    const navigate = useNavigate();

    const [isRegistering, setIsRegistering] = useState(false);
    const [isResettingPassword, setIsResettingPassword] = useState(false);
    const [resetEmailSent, setResetEmailSent] = useState(false);

    const [displayName, setDisplayName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    useEffect(() => {
        if (operationStatus !== "succeeded") {
            return;
        }

        if (operation === "register" || operation === "login") {
            setPassword("");
            navigate("/");
        }

        if (operation === "resetPassword") {
            setResetEmailSent(true);
        }
    }, [operation, operationStatus, navigate]);

    function handleSubmit(event) {
        event.preventDefault();

        const credentials = {
            email: email.trim(),
            password
        };

        if (isRegistering) {
            register({
                ...credentials,
                displayName: displayName.trim()
            });
        } else {
            login(credentials);
        }
    }

    function handlePasswordReset(event) {
        event.preventDefault();
        sendPasswordReset(email.trim());
    }

    function startPasswordReset() {
        clearError();
        setIsResettingPassword(true);
        setResetEmailSent(false);
        setPassword("");
    }

    function returnToLogin() {
        clearError();
        setIsResettingPassword(false);
        setResetEmailSent(false);
        setIsRegistering(false);
        setPassword("");
    }

    function toggleMode() {
        clearError();
        setIsRegistering((current) => !current);
        setDisplayName("");
        setPassword("");
    }

    function handleDisplayNameChange(value) {
        setDisplayName(value);
        clearError();
    }

    function handleEmailChange(value) {
        setEmail(value);
        clearError();
        setResetEmailSent(false);
    }

    function handlePasswordChange(value) {
        setPassword(value);
        clearError();
    }

    return (
        <AuthView
            isRegistering={isRegistering}
            isResettingPassword={isResettingPassword}
            resetEmailSent={resetEmailSent}
            displayName={displayName}
            email={email}
            password={password}
            error={error}
            loading={loading}
            onDisplayNameChange={handleDisplayNameChange}
            onEmailChange={handleEmailChange}
            onPasswordChange={handlePasswordChange}
            onSubmit={handleSubmit}
            onPasswordReset={handlePasswordReset}
            onStartPasswordReset={startPasswordReset}
            onReturnToLogin={returnToLogin}
            onToggleMode={toggleMode}
            onBack={() => navigate("/")}
        />
    );
}

function mapStateToProps(state) {
    return {
        loading: selectAuthLoading(state),
        error: selectAuthError(state),
        operation: selectAuthOperation(state),
        operationStatus: selectAuthOperationStatus(state)
    };
}

function mapDispatchToProps(dispatch) {
    return {
        register: (credentials) =>
            dispatch(registerUserRequested(credentials)),

        login: (credentials) =>
            dispatch(loginUserRequested(credentials)),

        sendPasswordReset: (email) =>
            dispatch(resetPasswordRequested(email)),

        clearError: () =>
            dispatch(clearAuthError())
    };
}

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(AuthPresenter);
