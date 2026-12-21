
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { connect } from "react-redux";

import { selectAuthUser } from "../auth/authModel.js";

import {
    logoutUser
} from "../store/applicationStateModel.js";

import {
    selectLeaderboardDate,
    selectLeaderboardCountryName,
    selectLeaderboardPersonalChallengeStatus,
    selectLeaderboardLoading,
    selectLeaderboardError,
    selectAvailableLeaderboardDates,
    selectLeaderboardDatesLoading,
    selectLeaderboardDatesError,
    selectAllTimeLeaderboardLoading,
    selectAllTimeLeaderboardError,
    selectDailyLeaderboardRows,
    selectAllTimeLeaderboardRows,
    leaderboardLoadRequested,
    leaderboardDatesLoadRequested,
    leaderboardAllTimeLoadRequested
} from "./leaderboardModel.js";

import LeaderboardView from "./leaderboardView.jsx";
import LeaderboardMenuView from "./leaderboardMenuView.jsx";
import LeaderboardCalendarView from "./leaderboardCalendarView.jsx";
import DailyLeaderboardView from "./dailyLeaderboardView.jsx";
import AllTimeLeaderboardView from "./allTimeLeaderboardView.jsx";

function getTodayDateKey() {
    return new Date().toISOString().slice(0, 10);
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
    dateKey,
    dailyRows,
    countryName,
    personalChallengeStatus,
    dailyLoading,
    dailyError,
    availableDates,
    datesLoading,
    datesError,
    allTimeRows,
    allTimeLoading,
    allTimeError,
    loadLeaderboard,
    loadDates,
    loadAllTime,
    logout
}) {
    const navigate = useNavigate();
    const [view, setView] = useState("menu");
    const [calendarReturnView, setCalendarReturnView] =
        useState("menu");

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

    const todayDateKey = getTodayDateKey();

    function handleShowToday() {
        setView("today");
        loadLeaderboard(todayDateKey);
    }

    function handleShowDateSelection() {
        setCalendarReturnView(
            view === "daily" || view === "today"
                ? view
                : "menu"
        );

        setView("select-day");
    }

    function handleShowAllTime() {
        setView("all-time");
        loadAllTime();
    }

    function handleDateChange(newDate) {
        if (newDate) {
            loadLeaderboard(newDate);
            setView("daily");
        }
    }

    function handleBackToMenu() {
        setView("menu");
    }

    function handleBackFromCalendar() {
        setView(calendarReturnView);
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

    // The Presenter selects which screen View to render.
    let screenView;

    if (view === "menu") {
        screenView = (
            <LeaderboardMenuView
                onShowToday={handleShowToday}
                onShowDateSelection={handleShowDateSelection}
                onShowAllTime={handleShowAllTime}
            />
        );
    } else if (view === "select-day") {
        screenView = (
            <LeaderboardCalendarView
                todayDateKey={todayDateKey}
                selectedDateKey={dateKey}
                availableDates={availableDates}
                datesLoading={datesLoading}
                datesError={datesError}
                onDateChange={handleDateChange}
                onBackToMenu={handleBackFromCalendar}
            />
        );
    } else if (view === "today" || view === "daily") {
        screenView = (
            <DailyLeaderboardView
                user={user}
                dateKey={dateKey}
                todayDateKey={todayDateKey}
                dateLabel={formatDate(dateKey)}
                rows={dailyRows}
                countryName={countryName}
                personalChallengeStatus={personalChallengeStatus}
                dailyLoading={dailyLoading}
                dailyError={dailyError}
                onRefreshDaily={handleRefreshDaily}
                onBackToMenu={handleBackToMenu}
                onSelectAnotherDate={handleShowDateSelection}
            />
        );
    } else if (view === "all-time") {
        screenView = (
            <AllTimeLeaderboardView
                user={user}
                rows={allTimeRows}
                allTimeLoading={allTimeLoading}
                allTimeError={allTimeError}
                onRefreshAllTime={handleRefreshAllTime}
                onBackToMenu={handleBackToMenu}
            />
        );
    }

    return (
        <LeaderboardView
            user={user}
            onBackToMenu={handleBackToMenu}
            onHome={() => navigate("/")}
            onProfile={() => navigate("/profile")}
            onLogout={handleLogout}
        >
            {screenView}
        </LeaderboardView>
    );
}

function mapStateToProps(state) {
    const user = selectAuthUser(state);
    const userId = user?.uid;

    return {
        user,

        dateKey: selectLeaderboardDate(state),
        dailyRows: selectDailyLeaderboardRows(state, userId),
        countryName: selectLeaderboardCountryName(state),
        personalChallengeStatus:
            selectLeaderboardPersonalChallengeStatus(state),
        dailyLoading: selectLeaderboardLoading(state),
        dailyError: selectLeaderboardError(state),

        availableDates: selectAvailableLeaderboardDates(state),
        datesLoading: selectLeaderboardDatesLoading(state),
        datesError: selectLeaderboardDatesError(state),

        allTimeRows: selectAllTimeLeaderboardRows(state, userId),
        allTimeLoading: selectAllTimeLeaderboardLoading(state),
        allTimeError: selectAllTimeLeaderboardError(state)
    };
}

const mapDispatchToProps = {
    loadLeaderboard: leaderboardLoadRequested,
    loadDates: leaderboardDatesLoadRequested,
    loadAllTime: leaderboardAllTimeLoadRequested,
    logout: logoutUser
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(LeaderboardPresenter);
