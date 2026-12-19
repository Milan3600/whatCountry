
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { connect } from "react-redux";

import {
    selectAuthUser
} from "../auth/authModel.js";

import {
    logoutUser
} from "../app/applicationStateModel.js";

import {
    selectUserProfile,
    selectProfileLoading,
    selectProfileError,
    selectUpdatingDisplayName,
    selectDisplayNameUpdateError,
    displayNameUpdateRequested,
    displayNameUpdateErrorCleared
} from "./profileModel.js";

import ProfileView from "./profileView.jsx";

function ProfilePresenter({
    user,
    profile,
    loading,
    error,
    updatingDisplayName,
    displayNameUpdateError,
    requestDisplayNameUpdate,
    clearDisplayNameUpdateError,
    logout
}) {
    const navigate = useNavigate();

    const [isEditingName, setIsEditingName] = useState(false);
    const [newDisplayName, setNewDisplayName] = useState("");
    const [pendingDisplayName, setPendingDisplayName] = useState("");

    useEffect(() => {
        if (user === null) {
            navigate("/login");
        }
    }, [user, navigate]);

    useEffect(() => {
        if (
            pendingDisplayName &&
            profile?.displayName === pendingDisplayName
        ) {
            setIsEditingName(false);
            setPendingDisplayName("");
            setNewDisplayName("");
        }
    }, [profile?.displayName, pendingDisplayName]);

    if (user === undefined || user === null) {
        return null;
    }

    const stats = {
        unlimitedGamesPlayed:
            profile?.stats?.unlimitedGamesPlayed ?? 0,

        unlimitedGamesWon:
            profile?.stats?.unlimitedGamesWon ?? 0,

        totalScore:
            profile?.stats?.totalScore ?? 0,

        bestScore:
            profile?.stats?.bestScore ?? 0,

        dailyGamesPlayed:
            profile?.stats?.dailyGamesPlayed ?? 0,

        dailyGamesWon:
            profile?.stats?.dailyGamesWon ?? 0,

        dailyTotalScore:
            profile?.stats?.dailyTotalScore ?? 0,

        dailyBestScore:
            profile?.stats?.dailyBestScore ?? 0
    };

    function handleStartEditing() {
        clearDisplayNameUpdateError();
        setNewDisplayName(profile?.displayName ?? "");
        setIsEditingName(true);
    }

    function handleCancelEditing() {
        clearDisplayNameUpdateError();
        setIsEditingName(false);
        setNewDisplayName("");
        setPendingDisplayName("");
    }

    function handleSaveDisplayName() {
        const cleanedName = newDisplayName.trim();

        if (!/^[a-zA-Z0-9_]{3,20}$/.test(cleanedName)) {
            return;
        }

        setPendingDisplayName(cleanedName);
        requestDisplayNameUpdate(cleanedName);
    }

    return (
        <ProfileView
            user={user}
            email={user.email}
            displayName={profile?.displayName ?? ""}
            stats={stats}
            loading={loading}
            error={error}
            isEditingName={isEditingName}
            newDisplayName={newDisplayName}
            updatingDisplayName={updatingDisplayName}
            displayNameUpdateError={displayNameUpdateError}
            onStartEditing={handleStartEditing}
            onCancelEditing={handleCancelEditing}
            onDisplayNameChange={setNewDisplayName}
            onSaveDisplayName={handleSaveDisplayName}
            onHome={() => navigate("/")}
            onLeaderboard={() => navigate("/leaderboard")}
            onProfile={() => navigate("/profile")}
            onLogout={logout}
        />
    );
}

function mapStateToProps(state) {
    return {
        user: selectAuthUser(state),
        profile: selectUserProfile(state),
        loading: selectProfileLoading(state),
        error: selectProfileError(state),
        updatingDisplayName: selectUpdatingDisplayName(state),
        displayNameUpdateError: selectDisplayNameUpdateError(state)
    };
}

const mapDispatchToProps = {
    requestDisplayNameUpdate: displayNameUpdateRequested,
    clearDisplayNameUpdateError: displayNameUpdateErrorCleared,
    logout: logoutUser
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(ProfilePresenter);
