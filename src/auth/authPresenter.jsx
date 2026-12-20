
import { useState } from "react";
import { connect } from "react-redux";
import { useNavigate } from "react-router-dom";

import AuthView from "./authView.jsx";

import {
    selectAuthLoading,
    selectAuthError,
    clearAuthError
} from "./authModel.js";

import {
    registerUser,
    loginUser,
    resetPassword
} from "../store/applicationStateModel.js";

function AuthPresenter({
    loading,
    error,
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

    async function handleSubmit(event) {
        event.preventDefault();

        const credentials = {
            email: email.trim(),
            password
        };

        const result = isRegistering
            ? await register({
                ...credentials,
                displayName: displayName.trim()
            })
            : await login(credentials);

        if (result.meta.requestStatus === "fulfilled") {
            setPassword("");
            navigate("/");
        }
    }

    async function handlePasswordReset(event) {
        event.preventDefault();

        const result = await sendPasswordReset(email.trim());

        if (result.meta.requestStatus === "fulfilled") {
            setResetEmailSent(true);
        }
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
        error: selectAuthError(state)
    };
}

function mapDispatchToProps(dispatch) {
    return {
        register: (credentials) => dispatch(registerUser(credentials)),
        login: (credentials) => dispatch(loginUser(credentials)),
        sendPasswordReset: (email) => dispatch(resetPassword(email)),
        clearError: () => dispatch(clearAuthError())
    };
}

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(AuthPresenter);
