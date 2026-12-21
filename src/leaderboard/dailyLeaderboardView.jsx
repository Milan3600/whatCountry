
import { DataGrid } from "@mui/x-data-grid";

const dailyColumns = [
    { field: "rank", headerName: "Rank", width: 75, sortable: false },
    { field: "displayName", headerName: "Username", flex: 1, minWidth: 140, sortable: false },
    { field: "score", headerName: "Score", width: 110, type: "number", sortable: false },
    { field: "completionTime", headerName: "Time", width: 115, sortable: false },
    { field: "guessesUsed", headerName: "Guesses", width: 100, type: "number", sortable: false }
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
            className="content-back-link"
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

export default function DailyLeaderboardView({
    user,
    dateKey,
    todayDateKey,
    dateLabel,
    rows,
    countryName,
    personalChallengeStatus,
    dailyLoading,
    dailyError,
    onRefreshDaily,
    onBackToMenu,
    onSelectAnotherDate
}) {
    const isToday = dateKey === todayDateKey;
    const isPastChallenge = dateKey < todayDateKey;

    const hasSkippedChallenge =
        isPastChallenge && personalChallengeStatus === "skipped";

    return (
        <section className="content-panel">
            <BackToMenu onClick={onBackToMenu} />

            <p className="leaderboard-eyebrow">
                {isToday
                    ? "TODAY'S CHALLENGE"
                    : "DAILY CHALLENGE"}
            </p>

            <h1>Daily Leaderboard</h1>

            <div className="leaderboard-date-heading">
                <span>
                    {isToday
                        ? `Today — ${dateLabel}`
                        : dateLabel}
                </span>

                <button
                    type="button"
                    className="leaderboard-date-picker-button"
                    onClick={onSelectAnotherDate}
                    aria-label="Choose another date"
                    title="Choose another date"
                >
                    <svg
                        viewBox="0 0 24 24"
                        width="20"
                        height="20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <rect
                            x="3"
                            y="5"
                            width="18"
                            height="16"
                            rx="2"
                        />
                        <path d="M16 3v4M8 3v4M3 10h18" />
                    </svg>
                </button>
            </div>

            <div className="leaderboard-country">
                <span className="leaderboard-country-label">
                    Mystery country
                </span>

                {countryName ? (
                    <strong>{countryName}</strong>
                ) : (
                    <span className="leaderboard-hidden-country">
                        <strong>
                            {isPastChallenge ? "Unavailable" : "Hidden"}
                        </strong>

                        {!isPastChallenge && (
                            <span
                                className="leaderboard-hidden-tooltip"
                                data-tooltip="Complete today's Daily Challenge to reveal the mystery country."
                                aria-label="Complete today's Daily Challenge to reveal the mystery country."
                                role="note"
                                tabIndex={0}
                            >
                                ?
                            </span>
                        )}
                    </span>
                )}
            </div>

            {hasSkippedChallenge && (
                <p
                    className="leaderboard-skipped-status"
                    role="status"
                >
                    You did not complete this challenge.
                </p>
            )}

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
                <p className="leaderboard-error">{dailyError}</p>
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
    );
}
