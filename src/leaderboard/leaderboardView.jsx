
import { DataGrid } from "@mui/x-data-grid";
import "./leaderboard.css";

const columns = [
    {
        field: "rank",
        headerName: "Rank",
        width: 80,
        sortable: false
    },
    {
        field: "displayName",
        headerName: "Username",
        flex: 1,
        minWidth: 140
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
        width: 120,
        sortable: false
    },
    {
        field: "guessesUsed",
        headerName: "Guesses",
        width: 100,
        type: "number"
    }
];

export default function LeaderboardView({
    dateKey,
    maxDate,
    rows,
    currentUserId,
    loading,
    error,
    onDateChange,
    onRefresh,
    onBack
}) {
    return (
        <main className="leaderboard-page">
            <section className="leaderboard-card">
                <h1>Daily Leaderboard</h1>

                <p className="leaderboard-description">
                    Compare your result with other players who completed
                    the same Daily challenge.
                </p>

                <div className="leaderboard-date">
                    <label htmlFor="leaderboard-date">
                        Challenge date
                    </label>

                    <input
                        id="leaderboard-date"
                        type="date"
                        value={dateKey}
                        max={maxDate}
                        onChange={(event) =>
                            onDateChange(event.target.value)
                        }
                    />
                </div>

                <div className="leaderboard-actions">
                    <button
                        type="button"
                        onClick={onRefresh}
                        disabled={loading}
                    >
                        {loading ? "Loading..." : "Refresh"}
                    </button>
                </div>

                {error && (
                    <p className="leaderboard-error">
                        {error}
                    </p>
                )}

                {!error && !loading && rows.length === 0 && (
                    <p className="leaderboard-empty">
                        No results have been submitted for this challenge yet.
                    </p>
                )}

                <div className="leaderboard-grid">
                    <DataGrid
                        rows={rows}
                        columns={columns}
                        loading={loading}
                        getRowClassName={(params) =>
                            params.row.uid === currentUserId
                                ? "leaderboard-current-user"
                                : ""
                        }
                        initialState={{
                            sorting: {
                                sortModel: [
                                    {
                                        field: "score",
                                        sort: "desc"
                                    }
                                ]
                            },
                            pagination: {
                                paginationModel: {
                                    pageSize: 10,
                                    page: 0
                                }
                            }
                        }}
                        pageSizeOptions={[10, 25, 50]}
                        disableRowSelectionOnClick
                        autoHeight
                    />
                </div>

                <p className="leaderboard-note">
                    Your own result is highlighted. Rankings are based
                    on score, with faster completion times breaking ties.
                </p>

                <button
                    type="button"
                    className="leaderboard-back-button"
                    onClick={onBack}
                >
                    Back to Home
                </button>
            </section>
        </main>
    );
}
