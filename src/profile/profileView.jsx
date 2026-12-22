
import "./profile.css";

export default function ProfileView({
    user,
    email,
    profile,
    stats,
    loading,
    error,
    isEditingName,
    newDisplayName,
    updatingDisplayName,
    displayNameUpdateError,
    unlimitedWinRate,
    dailyWinRate,
    dailyAverageScore,
    onRetryProfileLoad,
    onStartEditing,
    onCancelEditing,
    onDisplayNameChange,
    onSaveDisplayName,
    onHome,
    onLeaderboard,
    onProfile,
    onLogout
}) {
    const cleanedName = newDisplayName.trim();
    const validName = /^[a-zA-Z0-9_]{3,20}$/.test(cleanedName);

    return (
        <main className="home-page content-page profile-page">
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

            <section className="content-container">
                <button
                    type="button"
                    className="content-home-link"
                    onClick={onHome}
                >
                    ← Back to Home
                </button>

                <section className="content-panel profile-panel">
                    <h1>Your Profile</h1>

                    <p>
                        <strong>Email:</strong>{" "}
                        {email}
                    </p>

                    {loading ? (
                        <p
                            className="profile-status"
                            role="status"
                        >
                            Loading your profile...
                        </p>
                    ) : error ? (
                        <div
                            className="profile-error"
                            role="alert"
                        >
                            <p>{error}</p>

                            <button
                                type="button"
                                className="profile-edit-button"
                                onClick={onRetryProfileLoad}
                            >
                                Try again
                            </button>
                        </div>
                    ) : profile ? (
                        <>
                            <div className="profile-identity">
                                <div className="profile-username">
                                    <p>
                                        <strong>Username:</strong>{" "}
                                        {profile.displayName || "Not set"}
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
                                                onDisplayNameChange(
                                                    event.target.value
                                                )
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
                                                    cleanedName ===
                                                        (profile.displayName ?? "")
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
                            </div>

                            <section className="profile-stat-section profile-stat-unlimited">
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

                            <section className="profile-stat-section profile-stat-daily">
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
                    ) : (
                        <p className="profile-error" role="alert">
                            Your profile information is unavailable.
                            Please try loading it again.
                        </p>
                    )}
                </section>
            </section>
        </main>
    );
}
