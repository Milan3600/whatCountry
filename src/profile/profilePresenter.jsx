import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import {
    selectAuthUser
} from "../auth/authModel.js";

import {
    selectUserProfile,
    selectProfileLoading,
    selectProfileError
} from "../app/userProfileModel.js";

import ProfileView from "./profileView.jsx";

export default function ProfilePresenter() {
    const navigate = useNavigate();

    const user = useSelector(selectAuthUser);
    const profile = useSelector(selectUserProfile);
    const loading = useSelector(selectProfileLoading);
    const error = useSelector(selectProfileError);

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
            stats={stats}
            loading={loading}
            error={error}
            onBack={() => navigate("/")}
        />
    );
}