
import { useState } from "react";
import { connect } from "react-redux";
import { useNavigate } from "react-router-dom";

import AuthView from "./authView.jsx";

import {
    registerUser,
    loginUser,
    selectAuthLoading,
    selectAuthError,
    clearAuthError
} from "./authModel.js";

function AuthPresenter({
    loading,
    error,
    register,
    login,
    clearError
}) {
    const navigate = useNavigate();

    const [isRegistering, setIsRegistering] = useState(false);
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
    }

    function handlePasswordChange(value) {
        setPassword(value);
        clearError();
    }

    return (
        <AuthView
            isRegistering={isRegistering}
            displayName={displayName}
            email={email}
            password={password}
            error={error}
            loading={loading}
            onDisplayNameChange={handleDisplayNameChange}
            onEmailChange={handleEmailChange}
            onPasswordChange={handlePasswordChange}
            onSubmit={handleSubmit}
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
        clearError: () => dispatch(clearAuthError())
    };
}

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(AuthPresenter);
