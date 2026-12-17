
import "./profile.css";

export default function ProfileView({
    email,
    displayName,
    stats,
    loading,
    error,
    onBack
}) {
    const winRate = stats.unlimitedGamesPlayed > 0
        ? Math.round(
            (stats.unlimitedGamesWon / stats.unlimitedGamesPlayed) * 100
        )
        : 0;

    return (
        <main className="profile-page">
            <section className="profile-card">
                <h1>Your Profile</h1>

                <div className="profile-identity">
                    <p>
                        <strong>Username:</strong>{" "}
                        {displayName || "Not set"}
                    </p>

                    <p>
                        <strong>Email:</strong>{" "}
                        {email}
                    </p>
                </div>

                {loading ? (
                    <p>Loading your statistics...</p>
                ) : error ? (
                    <p className="profile-error">{error}</p>
                ) : (
                    <>
                        <h2>Unlimited Statistics</h2>

                        <div className="profile-stats">
                            <div className="profile-stat">
                                <span>Games played</span>
                                <strong>{stats.unlimitedGamesPlayed}</strong>
                            </div>

                            <div className="profile-stat">
                                <span>Games won</span>
                                <strong>{stats.unlimitedGamesWon}</strong>
                            </div>

                            <div className="profile-stat">
                                <span>Win rate</span>
                                <strong>{winRate}%</strong>
                            </div>

                            <div className="profile-stat">
                                <span>Total score</span>
                                <strong>{stats.totalScore}</strong>
                            </div>

                            <div className="profile-stat">
                                <span>Best score</span>
                                <strong>{stats.bestScore}</strong>
                            </div>
                        </div>
                    </>
                )}

                <button onClick={onBack}>Back to Home</button>
            </section>
        </main>
    );
}
