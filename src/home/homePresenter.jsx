
import { useNavigate } from "react-router-dom";
import HomeView from "./homeView.jsx";

export default function HomePresenter() {
    const navigate = useNavigate();

    function playDaily() {
        navigate("/game/daily");
    }

    function playUnlimited() {
        navigate("/game/unlimited");
    }

    function openLeaderboard() {
        navigate("/leaderboard");
    }

    function openProfile() {
        navigate("/profile");
    }

    return (
        <HomeView
            onPlayDaily={playDaily}
            onPlayUnlimited={playUnlimited}
            onLeaderboard={openLeaderboard}
            onProfile={openProfile}
        />
    );
}
