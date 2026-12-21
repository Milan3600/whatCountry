
import { DataGrid } from "@mui/x-data-grid";

const allTimeColumns = [
    { field: "rank", headerName: "Rank", width: 75, sortable: false },
    { field: "displayName", headerName: "Username", flex: 1, minWidth: 140, sortable: false },
    { field: "totalScore", headerName: "Total score", width: 115, type: "number", sortable: false },
    { field: "averageScoreDisplay", headerName: "Avg. score", width: 110, sortable: false },
    { field: "averageTimeDisplay", headerName: "Avg. time", width: 115, sortable: false },
    { field: "averageGuessesDisplay", headerName: "Avg. guesses to win", width: 155, sortable: false },
    { field: "gamesPlayed", headerName: "Games", width: 90, type: "number", sortable: false },
    { field: "gamesWon", headerName: "Wins", width: 85, type: "number", sortable: false }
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

export default function AllTimeLeaderboardView({
    user,
    rows,
    allTimeLoading,
    allTimeError,
    onRefreshAllTime,
    onBackToMenu
}) {
    return (
        <section className="content-panel">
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
                <p className="leaderboard-error">{allTimeError}</p>
            )}

            {!allTimeLoading &&
                !allTimeError &&
                rows.length === 0 && (
                    <p className="leaderboard-empty">
                        No Daily challenge results have been
                        recorded yet.
                    </p>
                )}

            {rows.length > 0 && (
                <>
                    <LeaderboardGrid
                        rows={rows}
                        columns={allTimeColumns}
                        loading={allTimeLoading}
                        currentUserId={user.uid}
                    />

                    <CurrentUserLegend />
                </>
            )}
        </section>
    );
}
