
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { connect } from "react-redux";

import {
    selectAuthUser,
    logoutUserRequested
} from "../auth/authModel.js";

import {
    selectUserProfile,
    selectProfileStats,
    selectProfileLoading,
    selectProfileError,
    selectUpdatingDisplayName,
    selectDisplayNameUpdateError,
    selectIsEditingDisplayName,
    selectNewDisplayName,
    selectUnlimitedWinRate,
    selectDailyWinRate,
    selectDailyAverageScore,
    profileLoadRequested,
    displayNameEditStarted,
    displayNameEditCancelled,
    displayNameEditValueChanged,
    displayNameUpdateRequested
} from "./profileModel.js";

import ProfileView from "./profileView.jsx";

function ProfilePresenter({
    user,
    profile,
    stats,
    loading,
    error,
    updatingDisplayName,
    displayNameUpdateError,
    isEditingDisplayName,
    newDisplayName,
    unlimitedWinRate,
    dailyWinRate,
    dailyAverageScore,
    retryProfileLoad,
    startEditingDisplayName,
    cancelEditingDisplayName,
    changeDisplayName,
    requestDisplayNameUpdate,
    logout
}) {
    const navigate = useNavigate();

    useEffect(() => {
        if (user === null) {
            navigate("/login");
        }
    }, [user, navigate]);

    if (user === undefined || user === null) {
        return null;
    }

    return (
        <ProfileView
            user={user}
            email={user.email}
            profile={profile}
            stats={stats}
            loading={loading}
            error={error}
            isEditingName={isEditingDisplayName}
            newDisplayName={newDisplayName}
            updatingDisplayName={updatingDisplayName}
            displayNameUpdateError={displayNameUpdateError}
            unlimitedWinRate={unlimitedWinRate}
            dailyWinRate={dailyWinRate}
            dailyAverageScore={dailyAverageScore}
            onRetryProfileLoad={retryProfileLoad}
            onStartEditing={startEditingDisplayName}
            onCancelEditing={cancelEditingDisplayName}
            onDisplayNameChange={changeDisplayName}
            onSaveDisplayName={() =>
                requestDisplayNameUpdate(newDisplayName)
            }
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
        stats: selectProfileStats(state),
        loading: selectProfileLoading(state),
        error: selectProfileError(state),
        updatingDisplayName: selectUpdatingDisplayName(state),
        displayNameUpdateError: selectDisplayNameUpdateError(state),
        isEditingDisplayName: selectIsEditingDisplayName(state),
        newDisplayName: selectNewDisplayName(state),
        unlimitedWinRate: selectUnlimitedWinRate(state),
        dailyWinRate: selectDailyWinRate(state),
        dailyAverageScore: selectDailyAverageScore(state)
    };
}

function mapDispatchToProps(dispatch) {
    return {
        retryProfileLoad: () =>
            dispatch(profileLoadRequested()),

        startEditingDisplayName: () =>
            dispatch(displayNameEditStarted()),

        cancelEditingDisplayName: () =>
            dispatch(displayNameEditCancelled()),

        changeDisplayName: (value) =>
            dispatch(displayNameEditValueChanged(value)),

        requestDisplayNameUpdate: (value) =>
            dispatch(displayNameUpdateRequested(value)),

        logout: () =>
            dispatch(logoutUserRequested())
    };
}

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(ProfilePresenter);
