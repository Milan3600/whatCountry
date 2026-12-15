import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import AuthView from "./authView.jsx";

import {
    registerUser,
    loginUser,
    selectAuthLoading,
    selectAuthError,
    clearAuthError
} from "./authModel.js";

export default function AuthPresenter() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const loading = useSelector(selectAuthLoading);
    const error = useSelector(selectAuthError);

    const [isRegistering, setIsRegistering] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();

        const credentials = {
            email: email.trim(),
            password
        };

        const action = isRegistering
            ? registerUser(credentials)
            : loginUser(credentials);

        const result = await dispatch(action);

        if (result.meta.requestStatus === "fulfilled") {
            setPassword("");
            navigate("/");
        }
    }

    function toggleMode() {
        dispatch(clearAuthError());
        setIsRegistering((current) => !current);
        setPassword("");
    }

    function handleEmailChange(value) {
        setEmail(value);
        dispatch(clearAuthError());
    }

    function handlePasswordChange(value) {
        setPassword(value);
        dispatch(clearAuthError());
    }

    return (
        <AuthView
            isRegistering={isRegistering}
            email={email}
            password={password}
            error={error}
            loading={loading}
            onEmailChange={handleEmailChange}
            onPasswordChange={handlePasswordChange}
            onSubmit={handleSubmit}
            onToggleMode={toggleMode}
            onBack={() => navigate("/")}
        />
    );
}