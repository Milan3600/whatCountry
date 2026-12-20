
export default function LeaderboardMenuView({
    onShowToday,
    onShowDateSelection,
    onShowAllTime
}) {
    return (
        <section className="content-panel">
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
                    <span className="leaderboard-choice-icon">◷</span>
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
                    <span className="leaderboard-choice-icon">▦</span>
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
                    <span className="leaderboard-choice-icon">★</span>
                    <strong>All-time leaderboard</strong>
                    <span>
                        Compare overall Daily challenge
                        performance.
                    </span>
                </button>
            </div>
        </section>
    );
}
