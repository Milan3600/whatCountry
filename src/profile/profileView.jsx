
import "../home/home.css";
import "../leaderboard/leaderboard.css";
import "./profile.css";

export default function ProfileView({
    user,
    email,
    displayName,
    stats,
    loading,
    error,
    isEditingName,
    newDisplayName,
    updatingDisplayName,
    displayNameUpdateError,
    onStartEditing,
    onCancelEditing,
    onDisplayNameChange,
    onSaveDisplayName,
    onHome,
    onLeaderboard,
    onProfile,
    onLogout
}) {
    const unlimitedWinRate = stats.unlimitedGamesPlayed > 0
        ? Math.round(
            (stats.unlimitedGamesWon / stats.unlimitedGamesPlayed) * 100
        )
        : 0;

    const dailyWinRate = stats.dailyGamesPlayed > 0
        ? Math.round(
            (stats.dailyGamesWon / stats.dailyGamesPlayed) * 100
        )
        : 0;

    const dailyAverageScore = stats.dailyGamesPlayed > 0
        ? Math.round(
            (stats.dailyTotalScore / stats.dailyGamesPlayed) * 10
        ) / 10
        : 0;

    const cleanedName = newDisplayName.trim();
    const validName = /^[a-zA-Z0-9_]{3,20}$/.test(cleanedName);

    return (
        <main className="home-page leaderboard-page profile-page">
            <header className="home-header">
                <nav className="home-nav">
                    <div className="home-nav-left">
                        <button
                            type="button"
                            className="nav-button"
                            onClick={onLeaderboard}
                        >
                            Leaderboard
                        </button>
                    </div>

                    <div className="home-nav-actions">
                        {user && (
                            <>
                                <span className="home-user-email">
                                    {email}
                                </span>

                                <button
                                    type="button"
                                    className="nav-button nav-button-active"
                                    onClick={onProfile}
                                    aria-current="page"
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
                            </>
                        )}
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

                <section className="leaderboard-panel profile-panel">
                    <h1>Your Profile</h1>

                    <div className="profile-identity">
                        <div className="profile-username">
                            <p>
                                <strong>Username:</strong>{" "}
                                {displayName || "Not set"}
                            </p>

                            {!isEditingName && (
                                <button
                                    type="button"
                                    className="profile-edit-button"
                                    onClick={onStartEditing}
                                >
                                    Edit username
                                </button>
                            )}
                        </div>

                        {isEditingName && (
                            <form
                                className="profile-name-form"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    onSaveDisplayName();
                                }}
                            >
                                <label htmlFor="new-display-name">
                                    New username
                                </label>

                                <input
                                    id="new-display-name"
                                    type="text"
                                    value={newDisplayName}
                                    onChange={(event) =>
                                        onDisplayNameChange(event.target.value)
                                    }
                                    minLength={3}
                                    maxLength={20}
                                    pattern="[a-zA-Z0-9_]{3,20}"
                                    disabled={updatingDisplayName}
                                    autoComplete="username"
                                />

                                <p className="profile-name-help">
                                    Use 3–20 letters, numbers, or underscores.
                                </p>

                                {cleanedName.length > 0 && !validName && (
                                    <p className="profile-error">
                                        Username must contain 3–20 letters,
                                        numbers, or underscores.
                                    </p>
                                )}

                                {displayNameUpdateError && (
                                    <p className="profile-error">
                                        {displayNameUpdateError}
                                    </p>
                                )}

                                <div className="profile-name-actions">
                                    <button
                                        type="submit"
                                        disabled={
                                            updatingDisplayName ||
                                            !validName ||
                                            cleanedName === displayName
                                        }
                                    >
                                        {updatingDisplayName
                                            ? "Saving..."
                                            : "Save username"}
                                    </button>

                                    <button
                                        type="button"
                                        className="profile-cancel-button"
                                        onClick={onCancelEditing}
                                        disabled={updatingDisplayName}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        )}

                        <p>
                            <strong>Email:</strong>{" "}
                            {email}
                        </p>
                    </div>

                    {loading ? (
                        <p className="profile-status">
                            Loading your statistics...
                        </p>
                    ) : error ? (
                        <p className="profile-error">{error}</p>
                    ) : (
                        <>
                            <section className="profile-stat-section">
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
                                        <strong>{unlimitedWinRate}%</strong>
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
                            </section>

                            <section className="profile-stat-section">
                                <h2>Daily Statistics</h2>

                                <div className="profile-stats">
                                    <div className="profile-stat">
                                        <span>Games played</span>
                                        <strong>{stats.dailyGamesPlayed}</strong>
                                    </div>

                                    <div className="profile-stat">
                                        <span>Games won</span>
                                        <strong>{stats.dailyGamesWon}</strong>
                                    </div>

                                    <div className="profile-stat">
                                        <span>Win rate</span>
                                        <strong>{dailyWinRate}%</strong>
                                    </div>

                                    <div className="profile-stat">
                                        <span>Total score</span>
                                        <strong>{stats.dailyTotalScore}</strong>
                                    </div>

                                    <div className="profile-stat">
                                        <span>Average score</span>
                                        <strong>{dailyAverageScore}</strong>
                                    </div>

                                    <div className="profile-stat">
                                        <span>Best score</span>
                                        <strong>{stats.dailyBestScore}</strong>
                                    </div>
                                </div>
                            </section>
                        </>
                    )}
                </section>
            </section>
        </main>
    );
}
