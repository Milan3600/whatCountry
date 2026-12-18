
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { connect } from "react-redux";

import { selectAuthUser } from "../auth/authModel.js";

import {
    selectLeaderboardDate,
    selectLeaderboardResults,
    selectLeaderboardLoading,
    selectLeaderboardError,
    leaderboardDateChanged,
    leaderboardLoadRequested
} from "./leaderboardModel.js";

import LeaderboardView from "./leaderboardView.jsx";

function LeaderboardPresenter({
    user,
    dateKey,
    results,
    loading,
    error,
    changeDate,
    loadLeaderboard
}) {
    const navigate = useNavigate();

    useEffect(() => {
        if (user === null) {
            navigate("/login");
        }
    }, [user, navigate]);

    // Load the selected day's leaderboard when the user or date changes.
    useEffect(() => {
        if (user?.uid) {
            loadLeaderboard(dateKey);
        }
    }, [user?.uid, dateKey, loadLeaderboard]);

    if (user === undefined || user === null) {
        return null;
    }

    const rows = results.map((result, index) => ({
        ...result,
        id: result.uid,
        rank: index + 1,
        completionTime: formatTime(result.elapsedTimeMs)
    }));

    function handleDateChange(newDate) {
        if (newDate) {
            changeDate(newDate);
        }
    }

    function handleRefresh() {
        loadLeaderboard(dateKey);
    }

    return (
        <LeaderboardView
            dateKey={dateKey}
            maxDate={new Date().toISOString().slice(0, 10)}
            rows={rows}
            currentUserId={user.uid}
            loading={loading}
            error={error}
            onDateChange={handleDateChange}
            onRefresh={handleRefresh}
            onBack={() => navigate("/")}
        />
    );
}

function formatTime(milliseconds) {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const tenths = Math.floor((milliseconds % 1000) / 100);

    return `${minutes}:${String(seconds).padStart(2, "0")}.${tenths}`;
}

function mapStateToProps(state) {
    return {
        user: selectAuthUser(state),
        dateKey: selectLeaderboardDate(state),
        results: selectLeaderboardResults(state),
        loading: selectLeaderboardLoading(state),
        error: selectLeaderboardError(state)
    };
}

const mapDispatchToProps = {
    changeDate: leaderboardDateChanged,
    loadLeaderboard: leaderboardLoadRequested
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(LeaderboardPresenter);
