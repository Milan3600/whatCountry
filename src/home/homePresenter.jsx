import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import HomeView from "./homeView.jsx";

import {
    logoutUser,
    selectAuthUser
} from "../auth/authModel.js";

export default function HomePresenter() {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const user = useSelector(selectAuthUser);

    function playDaily() {
        if (!user) {
            navigate("/login");
            return;
        }

        navigate("/game/daily");
    }

    function playUnlimited() {
        navigate("/game/unlimited");
    }

    function openLeaderboard() {
        navigate("/leaderboard");
    }

    function openProfile() {
        if (!user) {
            navigate("/login");
            return;
        }

        navigate("/profile");
    }

    function openLogin() {
        navigate("/login");
    }

    async function handleLogout() {
        const result = await dispatch(logoutUser());

        if (result.meta.requestStatus === "fulfilled") {
            navigate("/");
        }
    }

    return (
        <HomeView
            user={user}
            onPlayDaily={playDaily}
            onPlayUnlimited={playUnlimited}
            onLeaderboard={openLeaderboard}
            onProfile={openProfile}
            onLogin={openLogin}
            onLogout={handleLogout}
        />
    );
}