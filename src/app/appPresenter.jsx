import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";

import HomePresenter from "../home/homePresenter.jsx";
import GamePresenter from "../game/gamePresenter.jsx";
import AuthPresenter from "../auth/authPresenter.jsx";
import NavigationView from "./navigationView.jsx";
import UserProfilePresenter from "./userProfilePresenter.jsx";

export default function AppPresenter() {
    return (
        <BrowserRouter>
            <UserProfilePresenter />

            <Routes>
                <Route path="/" element={<HomePresenter />} />

                <Route path="/login" element={<AuthPresenter />} />

                <Route
                    path="/game/:mode"
                    element={<GamePresenter />}
                />

                <Route
                    path="/leaderboard"
                    element={<NavigationView title="Leaderboard" />}
                />

                <Route
                    path="/profile"
                    element={<NavigationView title="Profile" />}
                />
            </Routes>
        </BrowserRouter>
    );
}