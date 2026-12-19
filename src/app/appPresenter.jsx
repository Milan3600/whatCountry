
import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";

import "./app.css";

import HomePresenter from "../home/homePresenter.jsx";
import GamePresenter from "../game/gamePresenter.jsx";
import AuthPresenter from "../auth/authPresenter.jsx";
import ProfilePresenter from "../profile/profilePresenter.jsx";
import LeaderboardPresenter from "../leaderboard/leaderboardPresenter.jsx";

export default function AppPresenter() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<HomePresenter />} />
                <Route path="/login" element={<AuthPresenter />} />
                <Route path="/game/:mode" element={<GamePresenter />} />
                <Route
                    path="/leaderboard"
                    element={<LeaderboardPresenter />}
                />
                <Route path="/profile" element={<ProfilePresenter />} />
            </Routes>
        </BrowserRouter>
    );
}
