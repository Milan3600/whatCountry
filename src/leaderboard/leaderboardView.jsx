
import { useState } from "react";
import { DataGrid } from "@mui/x-data-grid";

import "./leaderboard.css";
import "../home/home.css";

const dailyColumns = [
    {
        field: "rank",
        headerName: "Rank",
        width: 75,
        sortable: false
    },
    {
        field: "displayName",
        headerName: "Username",
        flex: 1,
        minWidth: 140,
        sortable: false
    },
    {
        field: "score",
        headerName: "Score",
        width: 110,
        type: "number",
        sortable: false
    },
    {
        field: "completionTime",
        headerName: "Time",
        width: 115,
        sortable: false
    },
    {
        field: "guessesUsed",
        headerName: "Guesses",
        width: 100,
        type: "number",
        sortable: false
    }
];

const allTimeColumns = [
    {
        field: "rank",
        headerName: "Rank",
        width: 75,
        sortable: false
    },
    {
        field: "displayName",
        headerName: "Username",
        flex: 1,
        minWidth: 140,
        sortable: false
    },
    {
        field: "totalScore",
        headerName: "Total score",
        width: 115,
        type: "number",
        sortable: false
    },
    {
        field: "averageScoreDisplay",
        headerName: "Avg. score",
        width: 110,
        sortable: false
    },
    {
        field: "averageTimeDisplay",
        headerName: "Avg. time",
        width: 115,
        sortable: false
    },
    {
        field: "averageGuessesDisplay",
        headerName: "Avg. guesses to win",
        width: 155,
        sortable: false
    },
    {
        field: "gamesPlayed",
        headerName: "Games",
        width: 90,
        type: "number",
        sortable: false
    },
    {
        field: "gamesWon",
        headerName: "Wins",
        width: 85,
        type: "number",
        sortable: false
    }
];

function LeaderboardGrid({
    rows,
    columns,
    loading,
    currentUserId,
    pageSize = 10
}) {
    return (
        <div className="leaderboard-grid">
            <DataGrid
                rows={rows}
                columns={columns}
                loading={loading}
                autoHeight
                disableColumnMenu
                disableColumnResize
                disableColumnReorder
                disableColumnSorting
                disableColumnFilter
                disableColumnSelector
                disableDensitySelector
                disableRowSelectionOnClick
                isCellEditable={() => false}
                pageSizeOptions={[10]}
                hideFooterPagination={rows.length <= 10}
                getRowClassName={(params) =>
                    params.row.uid === currentUserId
                        ? "leaderboard-current-user"
                        : ""
                }
                initialState={{
                    pagination: {
                        paginationModel: {
                            pageSize,
                            page: 0
                        }
                    }
                }}
            />
        </div>
    );
}

function BackToMenu({ onClick }) {
    return (
        <button
            type="button"
            className="leaderboard-back-link"
            onClick={onClick}
        >
            ← Back to leaderboard options
        </button>
    );
}

function CurrentUserLegend() {
    return (
        <p className="leaderboard-legend">
            <span className="leaderboard-legend-swatch" />
            Your result is highlighted and marked with “(You)”.
        </p>
    );
}

function getDateKey(year, month, day) {
    return [
        year,
        String(month + 1).padStart(2, "0"),
        String(day).padStart(2, "0")
    ].join("-");
}

function Calendar({ todayDateKey, availableDates, onDateChange }) {
    const [displayedMonth, setDisplayedMonth] = useState(() => {
        const [year, month] = todayDateKey.split("-").map(Number);
        return new Date(Date.UTC(year, month - 1, 1));
    });

    const year = displayedMonth.getUTCFullYear();
    const month = displayedMonth.getUTCMonth();

    const today = new Date(`${todayDateKey}T00:00:00Z`);
    const currentMonth = new Date(
        Date.UTC(
            today.getUTCFullYear(),
            today.getUTCMonth(),
            1
        )
    );

    const isCurrentMonth =
        year === currentMonth.getUTCFullYear() &&
        month === currentMonth.getUTCMonth();

    const availableDateKeys = new Set(
        availableDates.map((date) => date.dateKey)
    );

    const firstWeekday = new Date(
        Date.UTC(year, month, 1)
    ).getUTCDay();

    // Monday is the first day of the calendar week.
    const mondayFirstOffset = (firstWeekday + 6) % 7;

    const daysInMonth = new Date(
        Date.UTC(year, month + 1, 0)
    ).getUTCDate();

    const calendarCells = [
        ...Array(mondayFirstOffset).fill(null),
        ...Array.from(
            { length: daysInMonth },
            (_, index) => index + 1
        )
    ];

    const monthLabel = new Intl.DateTimeFormat(undefined, {
        month: "long",
        year: "numeric",
        timeZone: "UTC"
    }).format(displayedMonth);

    function showPreviousMonth() {
        setDisplayedMonth(
            new Date(Date.UTC(year, month - 1, 1))
        );
    }

    function showNextMonth() {
        if (!isCurrentMonth) {
            setDisplayedMonth(
                new Date(Date.UTC(year, month + 1, 1))
            );
        }
    }

    return (
        <div className="leaderboard-calendar">
            <div className="leaderboard-calendar-header">
                <button
                    type="button"
                    className="leaderboard-calendar-nav"
                    onClick={showPreviousMonth}
                    aria-label="Previous month"
                >
                    ‹
                </button>

                <h2>{monthLabel}</h2>

                <button
                    type="button"
                    className="leaderboard-calendar-nav"
                    onClick={showNextMonth}
                    disabled={isCurrentMonth}
                    aria-label="Next month"
                >
                    ›
                </button>
            </div>

            <div className="leaderboard-calendar-grid">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                    (weekday) => (
                        <div
                            className="leaderboard-calendar-weekday"
                            key={weekday}
                        >
                            {weekday}
                        </div>
                    )
                )}

                {calendarCells.map((day, index) => {
                    if (day === null) {
                        return (
                            <div
                                className="leaderboard-calendar-empty"
                                key={`empty-${index}`}
                            />
                        );
                    }

                    const dateKey = getDateKey(year, month, day);
                    const isAvailable = availableDateKeys.has(dateKey);
                    const isToday = dateKey === todayDateKey;

                    return (
                        <button
                            type="button"
                            key={dateKey}
                            className={[
                                "leaderboard-calendar-day",
                                isAvailable
                                    ? "leaderboard-calendar-day-available"
                                    : "leaderboard-calendar-day-unavailable",
                                isToday ? "leaderboard-calendar-day-today" : ""
                            ].join(" ")}
                            disabled={!isAvailable}
                            onClick={() => onDateChange(dateKey)}
                            aria-label={`${day} ${monthLabel}${
                                isToday ? ", today" : ""
                            }${isAvailable ? ", results available" : ", no results"}`}
                            aria-current={isToday ? "date" : undefined}
                        >
                            {day}
                            {isToday && (
                                <span className="leaderboard-calendar-today-label">
                                    Today
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            <div className="leaderboard-calendar-legend">
                <span>
                    <i className="calendar-legend-available" />
                    Results available
                </span>

                <span>
                    <i className="calendar-legend-unavailable" />
                    No results
                </span>
            </div>
        </div>
    );
}

export default function LeaderboardView({
    user,
    view,
    dateKey,
    todayDateKey,
    dateLabel,
    rows,
    allTimeRows,
    countryName,
    availableDates,
    dailyLoading,
    dailyError,
    datesLoading,
    datesError,
    allTimeLoading,
    allTimeError,
    onShowToday,
    onShowDateSelection,
    onShowAllTime,
    onDateChange,
    onRefreshDaily,
    onRefreshAllTime,
    onBackToMenu,
    onHome,
    onProfile,
    onLogout
}) {
    const isDailyView = view === "today" || view === "daily";

    return (
        <main className="home-page leaderboard-page">
            <header className="home-header">
                <nav className="home-nav">
                    <div className="home-nav-left">
                        <button
                            type="button"
                            className="nav-button nav-button-active"
                            onClick={onBackToMenu}
                        >
                            Leaderboard
                        </button>
                    </div>

                    <div className="home-nav-actions">
                        <span className="home-user-email">
                            {user.email}
                        </span>

                        <button
                            type="button"
                            className="nav-button"
                            onClick={onProfile}
                        >
                            Profile
                        </button>

                        <button
                            type="button"
                            className="nav-button logout-button"
                            onClick={onLogout}
                        >
                            Log out
                        </button>
                    </div>
                </nav>
            </header>

            <section className="leaderboard-content">
                <button
                    type="button"
                    className="leaderboard-home-link"
                    onClick={onHome}
                >
                    ← Back to Home
                </button>

                {view === "menu" && (
                    <section className="leaderboard-panel">
                        <h1>Leaderboards</h1>

                        <p className="leaderboard-description">
                            See how your Daily challenge results compare
                            with other players.
                        </p>

                        <div className="leaderboard-choice-grid">
                            <button
                                type="button"
                                className="leaderboard-choice"
                                onClick={onShowToday}
                            >
                                <span className="leaderboard-choice-icon">
                                    ◷
                                </span>
                                <strong>Today's leaderboard</strong>
                                <span>
                                    Compare results from today's challenge.
                                </span>
                            </button>

                            <button
                                type="button"
                                className="leaderboard-choice"
                                onClick={onShowDateSelection}
                            >
                                <span className="leaderboard-choice-icon">
                                    ▦
                                </span>
                                <strong>Select a day</strong>
                                <span>
                                    Browse previous challenges with submitted
                                    results.
                                </span>
                            </button>

                            <button
                                type="button"
                                className="leaderboard-choice"
                                onClick={onShowAllTime}
                            >
                                <span className="leaderboard-choice-icon">
                                    ★
                                </span>
                                <strong>All-time leaderboard</strong>
                                <span>
                                    Compare overall Daily challenge
                                    performance.
                                </span>
                            </button>
                        </div>
                    </section>
                )}

                {view === "select-day" && (
                    <section className="leaderboard-panel">
                        <BackToMenu onClick={onBackToMenu} />

                        <p className="leaderboard-eyebrow">
                            DAILY CHALLENGES
                        </p>

                        <h1>Select a day</h1>

                        <p className="leaderboard-description">
                            Choose a highlighted date to view its Daily
                            leaderboard.
                        </p>

                        {datesLoading && (
                            <p className="leaderboard-status">
                                Loading available dates...
                            </p>
                        )}

                        {datesError && (
                            <p className="leaderboard-error">
                                {datesError}
                            </p>
                        )}

                        {!datesLoading && !datesError && (
                            <Calendar
                                todayDateKey={todayDateKey}
                                availableDates={availableDates}
                                onDateChange={onDateChange}
                            />
                        )}
                    </section>
                )}

                {isDailyView && (
                    <section className="leaderboard-panel">
                        <BackToMenu onClick={onBackToMenu} />

                        <p className="leaderboard-eyebrow">
                            {view === "today"
                                ? "TODAY'S CHALLENGE"
                                : "DAILY CHALLENGE"}
                        </p>

                        <h1>Daily Leaderboard</h1>

                        <p className="leaderboard-date-heading">
                            {dateKey === todayDateKey
                                ? `Today — ${dateLabel}`
                                : dateLabel}
                        </p>

                        <div className="leaderboard-country">
                            <span className="leaderboard-country-label">
                                Mystery country
                            </span>

                            {countryName ? (
                                <strong>{countryName}</strong>
                            ) : (
                                <span className="leaderboard-hidden-country">
                                    <strong>Hidden</strong>

                                    <span
                                        className="leaderboard-hidden-tooltip"
                                        data-tooltip="You must complete today's Daily Challenge to reveal the mystery country."
                                        aria-label="You must complete today's Daily Challenge to reveal the mystery country."
                                        role="note"
                                        tabIndex={0}
                                    >
                                        ?
                                    </span>
                                </span>
                            )}
                        </div>

                        <div className="leaderboard-toolbar">
                            <p>
                                Ranked by score, with faster completion
                                times breaking ties.
                            </p>

                            <button
                                type="button"
                                className="leaderboard-button"
                                onClick={onRefreshDaily}
                                disabled={dailyLoading}
                            >
                                {dailyLoading ? "Loading..." : "Refresh"}
                            </button>
                        </div>

                        {dailyError && (
                            <p className="leaderboard-error">
                                {dailyError}
                            </p>
                        )}

                        {!dailyLoading &&
                            !dailyError &&
                            rows.length === 0 && (
                                <p className="leaderboard-empty">
                                    No results have been submitted for this
                                    challenge yet. Be the first to appear here!
                                </p>
                            )}

                        {rows.length > 0 && (
                            <>
                                <LeaderboardGrid
                                    rows={rows}
                                    columns={dailyColumns}
                                    loading={dailyLoading}
                                    currentUserId={user.uid}
                                />
                                <CurrentUserLegend />
                            </>
                        )}
                    </section>
                )}

                {view === "all-time" && (
                    <section className="leaderboard-panel">
                        <BackToMenu onClick={onBackToMenu} />

                        <p className="leaderboard-eyebrow">
                            OVERALL PERFORMANCE
                        </p>

                        <h1>All-time leaderboard</h1>

                        <p className="leaderboard-description">
                            Players are ranked by their total Daily challenge
                            score. Average guesses are calculated from wins
                            only.
                        </p>

                        <div className="leaderboard-toolbar">
                            <p>
                                Average score and time include both wins
                                and losses.
                            </p>

                            <button
                                type="button"
                                className="leaderboard-button"
                                onClick={onRefreshAllTime}
                                disabled={allTimeLoading}
                            >
                                {allTimeLoading ? "Loading..." : "Refresh"}
                            </button>
                        </div>

                        {allTimeError && (
                            <p className="leaderboard-error">
                                {allTimeError}
                            </p>
                        )}

                        {!allTimeLoading &&
                            !allTimeError &&
                            allTimeRows.length === 0 && (
                                <p className="leaderboard-empty">
                                    No Daily challenge results have been
                                    recorded yet.
                                </p>
                            )}

                        {allTimeRows.length > 0 && (
                            <>
                                <LeaderboardGrid
                                    rows={allTimeRows}
                                    columns={allTimeColumns}
                                    loading={allTimeLoading}
                                    currentUserId={user.uid}
                                />
                                <CurrentUserLegend />
                            </>
                        )}
                    </section>
                )}
            </section>
        </main>
    );
}
