
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { connect } from "react-redux";

import {
    selectAuthUser
} from "../auth/authModel.js";

import {
    selectUserProfile,
    selectProfileLoading,
    selectProfileError
} from "../app/userProfileModel.js";

import ProfileView from "./profileView.jsx";

function ProfilePresenter({
    user,
    profile,
    loading,
    error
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

    const stats = profile?.stats ?? {
        unlimitedGamesPlayed: 0,
        unlimitedGamesWon: 0,
        totalScore: 0,
        bestScore: 0
    };

    return (
        <ProfileView
            email={user.email}
            displayName={profile?.displayName ?? ""}
            stats={stats}
            loading={loading}
            error={error}
            onBack={() => navigate("/")}
        />
    );
}

function mapStateToProps(state) {
    return {
        user: selectAuthUser(state),
        profile: selectUserProfile(state),
        loading: selectProfileLoading(state),
        error: selectProfileError(state)
    };
}

export default connect(mapStateToProps)(ProfilePresenter);
