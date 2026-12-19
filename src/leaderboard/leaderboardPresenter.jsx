
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { connect } from "react-redux";

import { selectAuthUser } from "../auth/authModel.js";

import {
    logoutUser
} from "../app/applicationStateModel.js";

import {
    selectLeaderboardView,
    selectLeaderboardDate,
    selectLeaderboardResults,
    selectLeaderboardCountryName,
    selectLeaderboardPersonalChallengeStatus,
    selectLeaderboardLoading,
    selectLeaderboardError,
    selectAvailableLeaderboardDates,
    selectLeaderboardDatesLoading,
    selectLeaderboardDatesError,
    selectAllTimeLeaderboardResults,
    selectAllTimeLeaderboardLoading,
    selectAllTimeLeaderboardError,
    leaderboardViewChanged,
    leaderboardLoadRequested,
    leaderboardDatesLoadRequested,
    leaderboardAllTimeLoadRequested
} from "./leaderboardModel.js";

import LeaderboardView from "./leaderboardView.jsx";

function getTodayDateKey() {
    return new Date().toISOString().slice(0, 10);
}

function formatTime(milliseconds) {
    if (!Number.isFinite(Number(milliseconds))) {
        return "—";
    }

    const totalSeconds = Number(milliseconds) / 1000;
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = (totalSeconds % 60).toFixed(1);

    return `${minutes}:${seconds.padStart(4, "0")}`;
}

function formatDate(dateKey) {
    const date = new Date(`${dateKey}T00:00:00Z`);

    return date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "UTC"
    });
}

function LeaderboardPresenter({
    user,
    view,
    dateKey,
    results,
    countryName,
    personalChallengeStatus,
    dailyLoading,
    dailyError,
    availableDates,
    datesLoading,
    datesError,
    allTimeResults,
    allTimeLoading,
    allTimeError,
    changeView,
    loadLeaderboard,
    loadDates,
    loadAllTime,
    logout
}) {
    const navigate = useNavigate();

    useEffect(() => {
        if (user === null) {
            navigate("/login");
        }
    }, [user, navigate]);

    useEffect(() => {
        if (user?.uid) {
            loadDates();
        }
    }, [user?.uid, loadDates]);

    if (user === undefined || user === null) {
        return null;
    }

    const dailyRows = results.map((result, index) => ({
        ...result,
        id: result.uid,
        rank: index + 1,
        displayName:
            result.uid === user.uid
                ? `${result.displayName} (You)`
                : result.displayName,
        completionTime: formatTime(result.elapsedTimeMs)
    }));

    const allTimeRows = allTimeResults.map((result, index) => ({
        ...result,
        id: result.uid,
        rank: index + 1,
        displayName:
            result.uid === user.uid
                ? `${result.displayName} (You)`
                : result.displayName,
        averageScoreDisplay: Number(result.averageScore).toFixed(1),
        averageTimeDisplay: formatTime(result.averageTimeMs),
        averageGuessesDisplay:
            result.averageGuessesToWin === null
                ? "—"
                : Number(result.averageGuessesToWin).toFixed(1)
    }));

    function handleShowToday() {
        const today = getTodayDateKey();

        changeView("today");
        loadLeaderboard(today);
    }

    function handleShowDateSelection() {
        changeView("select-day");
    }

    function handleShowAllTime() {
        changeView("all-time");
        loadAllTime();
    }

    function handleDateChange(newDate) {
        if (newDate) {
            loadLeaderboard(newDate);
            changeView("daily");
        }
    }

    function handleBackToMenu() {
        changeView("menu");
    }

    function handleRefreshDaily() {
        loadLeaderboard(dateKey);
    }

    function handleRefreshAllTime() {
        loadAllTime();
    }

    async function handleLogout() {
        const result = await logout();

        if (result.meta.requestStatus === "fulfilled") {
            navigate("/");
        }
    }

    return (
        <LeaderboardView
            user={user}
            view={view}
            dateKey={dateKey}
            todayDateKey={getTodayDateKey()}
            dateLabel={formatDate(dateKey)}
            rows={dailyRows}
            allTimeRows={allTimeRows}
            countryName={countryName}
            personalChallengeStatus={personalChallengeStatus}
            availableDates={availableDates}
            dailyLoading={dailyLoading}
            dailyError={dailyError}
            datesLoading={datesLoading}
            datesError={datesError}
            allTimeLoading={allTimeLoading}
            allTimeError={allTimeError}
            onShowToday={handleShowToday}
            onShowDateSelection={handleShowDateSelection}
            onShowAllTime={handleShowAllTime}
            onDateChange={handleDateChange}
            onRefreshDaily={handleRefreshDaily}
            onRefreshAllTime={handleRefreshAllTime}
            onBackToMenu={handleBackToMenu}
            onHome={() => navigate("/")}
            onProfile={() => navigate("/profile")}
            onLogout={handleLogout}
        />
    );
}

function mapStateToProps(state) {
    return {
        user: selectAuthUser(state),

        view: selectLeaderboardView(state),

        dateKey: selectLeaderboardDate(state),
        results: selectLeaderboardResults(state),
        countryName: selectLeaderboardCountryName(state),
        personalChallengeStatus:
            selectLeaderboardPersonalChallengeStatus(state),
        dailyLoading: selectLeaderboardLoading(state),
        dailyError: selectLeaderboardError(state),

        availableDates: selectAvailableLeaderboardDates(state),
        datesLoading: selectLeaderboardDatesLoading(state),
        datesError: selectLeaderboardDatesError(state),

        allTimeResults: selectAllTimeLeaderboardResults(state),
        allTimeLoading: selectAllTimeLeaderboardLoading(state),
        allTimeError: selectAllTimeLeaderboardError(state)
    };
}

const mapDispatchToProps = {
    changeView: leaderboardViewChanged,
    loadLeaderboard: leaderboardLoadRequested,
    loadDates: leaderboardDatesLoadRequested,
    loadAllTime: leaderboardAllTimeLoadRequested,
    logout: logoutUser
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(LeaderboardPresenter);
