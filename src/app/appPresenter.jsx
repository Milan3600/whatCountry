
import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";

import HomePresenter from "../home/homePresenter.jsx";
import GamePresenter from "../game/gamePresenter.jsx";
import NavigationView from "./navigationView.jsx";

export default function AppPresenter() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<HomePresenter />} />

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
