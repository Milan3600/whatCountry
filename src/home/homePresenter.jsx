
import { useNavigate } from "react-router-dom";
import { connect } from "react-redux";

import HomeView from "./homeView.jsx";

import {
    logoutUser,
    selectAuthUser
} from "../auth/authModel.js";

function HomePresenter({
    user,
    logout
}) {
    const navigate = useNavigate();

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
        const result = await logout();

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

function mapStateToProps(state) {
    return {
        user: selectAuthUser(state)
    };
}

function mapDispatchToProps(dispatch) {
    return {
        logout: () => dispatch(logoutUser())
    };
}

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(HomePresenter);
