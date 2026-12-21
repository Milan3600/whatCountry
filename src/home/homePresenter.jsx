
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { connect } from "react-redux";

import HomeView from "./homeView.jsx";

import {
    selectAuthUser,
    selectAuthNotification,
    dismissAuthNotification
} from "../auth/authModel.js";

import {
    logoutUser
} from "../store/applicationStateModel.js";

import {
    dailyHomeStatusRequested,
    selectDailyHomeStatus,
    selectDailyHomeStatusLoading,
    selectDailyHomeStatusError
} from "../game/gameModel.js";

function getUTCDateKey(timestamp = Date.now()) {
    return new Date(timestamp).toISOString().slice(0, 10);
}

function formatDailyCountdown(timestamp) {
    const date = new Date(timestamp);

    const nextMidnight = Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate() + 1
    );

    const remainingSeconds = Math.max(
        0,
        Math.ceil((nextMidnight - timestamp) / 1000)
    );

    const hours = Math.floor(remainingSeconds / 3600);
    const minutes = Math.floor((remainingSeconds % 3600) / 60);
    const seconds = remainingSeconds % 60;

    return [
        String(hours).padStart(2, "0"),
        String(minutes).padStart(2, "0"),
        String(seconds).padStart(2, "0")
    ].join(":");
}

function HomePresenter({
    user,
    notification,
    dailyStatus,
    dailyStatusLoading,
    dailyStatusError,
    logout,
    dismissNotification,
    requestDailyStatus
}) {
    const navigate = useNavigate();

    const [now, setNow] = useState(Date.now());
    const requestedDateRef = useRef(null);

    // Check today's challenge when a signed-in user visits Home.
    useEffect(() => {
        if (!user?.uid) {
            requestedDateRef.current = null;
            return;
        }

        const dateKey = getUTCDateKey();

        requestedDateRef.current = dateKey;
        requestDailyStatus(dateKey);
    }, [user?.uid, requestDailyStatus]);

    // Keep the countdown current and check again at UTC midnight.
    useEffect(() => {
        const intervalId = setInterval(() => {
            const timestamp = Date.now();

            setNow(timestamp);

            if (!user?.uid) {
                return;
            }

            const dateKey = getUTCDateKey(timestamp);

            if (requestedDateRef.current !== dateKey) {
                requestedDateRef.current = dateKey;
                requestDailyStatus(dateKey);
            }
        }, 1000);

        return () => clearInterval(intervalId);
    }, [user?.uid, requestDailyStatus]);

    // Dismiss any existing notification before leaving Home.
    function navigateAway(path) {
        dismissNotification();
        navigate(path);
    }

    function playDaily() {
        if (!user) {
            navigateAway("/login");
            return;
        }

        if (
            dailyStatusLoading ||
            dailyStatus === "unknown" ||
            dailyStatus === "completed" ||
            dailyStatusError
        ) {
            return;
        }

        navigateAway("/game/daily");
    }

    function playUnlimited() {
        navigateAway("/game/unlimited");
    }

    function openLeaderboard() {
        navigateAway("/leaderboard");
    }

    function openProfile() {
        if (!user) {
            navigateAway("/login");
            return;
        }

        navigateAway("/profile");
    }

    function openLogin() {
        navigateAway("/login");
    }

    async function handleLogout() {
        const result = await logout();

        if (result.meta.requestStatus === "fulfilled") {
            // Keep the newly created logout notification.
            navigate("/");
        }
    }

    const dailyCompleted =
        Boolean(user) && dailyStatus === "completed";

    const dailyInProgress =
        Boolean(user) && dailyStatus === "in-progress";

    const dailyDisabled =
        Boolean(user) &&
        (
            dailyStatusLoading ||
            dailyStatus === "unknown" ||
            dailyCompleted ||
            Boolean(dailyStatusError)
        );

    const dailyCountdown = formatDailyCountdown(now);

    let dailyButtonText = "Play Daily";
    let dailyDescription =
        "Everyone gets the same country today";

    if (!user) {
        dailyDescription += " — login required";
    } else if (dailyStatusError) {
        dailyDescription = dailyStatusError;
    } else if (dailyStatusLoading || dailyStatus === "unknown") {
        dailyDescription = "Checking today's challenge...";
    } else if (dailyInProgress) {
        dailyButtonText = "Resume Daily";
        dailyDescription = "Pick up right where you left off.";
    } else if (dailyCompleted) {
        dailyDescription = `Come back tomorrow in ${dailyCountdown}`;
    }

    return (
        <HomeView
            user={user}
            notification={notification}
            onDismissNotification={dismissNotification}
            dailyButtonText={dailyButtonText}
            dailyDescription={dailyDescription}
            dailyDisabled={dailyDisabled}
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
        user: selectAuthUser(state),
        notification: selectAuthNotification(state),
        dailyStatus: selectDailyHomeStatus(state),
        dailyStatusLoading: selectDailyHomeStatusLoading(state),
        dailyStatusError: selectDailyHomeStatusError(state)
    };
}

function mapDispatchToProps(dispatch) {
    return {
        logout: () => dispatch(logoutUser()),

        dismissNotification: () =>
            dispatch(dismissAuthNotification()),

        requestDailyStatus: (dateKey) =>
            dispatch(dailyHomeStatusRequested(dateKey))
    };
}

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(HomePresenter);
