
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
        type: "number"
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
        type: "number"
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
        type: "number"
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
        type: "number"
    },
    {
        field: "gamesWon",
        headerName: "Wins",
        width: 85,
        type: "number"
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
                disableRowSelectionOnClick
                pageSizeOptions={[10, 25, 50]}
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
                            Only dates with at least one submitted result
                            are available.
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

                        {!datesLoading &&
                            !datesError &&
                            availableDates.length === 0 && (
                                <p className="leaderboard-empty">
                                    There are no previous Daily results yet.
                                </p>
                            )}

                        {!datesLoading &&
                            !datesError &&
                            availableDates.length > 0 && (
                                <div className="leaderboard-date-picker">
                                    <label htmlFor="leaderboard-date-select">
                                        Available challenge dates
                                    </label>

                                    <select
                                        id="leaderboard-date-select"
                                        value=""
                                        onChange={(event) =>
                                            onDateChange(event.target.value)
                                        }
                                    >
                                        <option value="" disabled>
                                            Choose a date
                                        </option>

                                        {availableDates.map((date) => (
                                            <option
                                                key={date.dateKey}
                                                value={date.dateKey}
                                            >
                                                {new Date(
                                                    `${date.dateKey}T00:00:00Z`
                                                ).toLocaleDateString(undefined, {
                                                    year: "numeric",
                                                    month: "long",
                                                    day: "numeric",
                                                    timeZone: "UTC"
                                                })}
                                                {" — "}
                                                {date.resultCount} result
                                                {date.resultCount === 1
                                                    ? ""
                                                    : "s"}
                                            </option>
                                        ))}
                                    </select>
                                </div>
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
                                ? "Today"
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
                                        title="You must complete today's Daily Challenge to reveal the mystery country."
                                        aria-label="You must complete today's Daily Challenge to reveal the mystery country."
                                        role="img"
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
