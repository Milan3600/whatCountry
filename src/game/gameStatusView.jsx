
export default function GameStatusView({
    pageStatus,
    mode,
    loadingMessage,
    dailyProgressError,
    status,
    error,
    onBackHome,
    onPlayAgain
}) {
    const isDaily = mode === "daily";

    const pageClass = isDaily
        ? "game-page game-page-daily"
        : "game-page game-page-unlimited";

    // Country-data and game-loading screens.
    if (
        pageStatus === "countries-loading" ||
        pageStatus === "game-loading"
    ) {
        const message = pageStatus === "countries-loading"
            ? "Loading countries..."
            : loadingMessage || "Starting your game...";

        return (
            <main className={`${pageClass} game-status-page`}>
                <div className="game-message-card">
                    <h1>{isDaily ? "Daily Challenge" : "Unlimited Mode"}</h1>

                    <div className="game-loading-indicator" role="status">
                        <span
                            className="silhouette-spinner"
                            aria-hidden="true"
                        />
                        <p>{message}</p>
                    </div>
                </div>
            </main>
        );
    }

    // Country-data loading failure.
    if (pageStatus === "countries-failed") {
        return (
            <main className={`${pageClass} game-status-page`}>
                <div className="game-message-card">
                    <h1>Could not load countries</h1>
                    <p>Please refresh the page and try again.</p>

                    <button
                        type="button"
                        className="game-primary-button"
                        onClick={onBackHome}
                    >
                        Back to Home
                    </button>
                </div>
            </main>
        );
    }

    // Daily progress could not be restored.
    if (pageStatus === "daily-progress-failed") {
        return (
            <main className={`${pageClass} game-status-page`}>
                <div className="game-message-card">
                    <h1>Daily challenge unavailable</h1>
                    <p>
                        {dailyProgressError ||
                            "Could not load your saved Daily challenge."}
                    </p>
                    <p>
                        Your saved attempt has not been replaced.
                        Please try again later.
                    </p>

                    <button
                        type="button"
                        className="game-primary-button"
                        onClick={onBackHome}
                    >
                        Back to Home
                    </button>
                </div>
            </main>
        );
    }

    // Unsupported game mode.
    if (pageStatus === "daily-unavailable") {
        return (
            <main className={`${pageClass} game-status-page`}>
                <div className="game-message-card">
                    <h1>Game mode unavailable</h1>
                    <p>This game mode is not available.</p>

                    <button
                        type="button"
                        className="game-primary-button"
                        onClick={onBackHome}
                    >
                        Back to Home
                    </button>
                </div>
            </main>
        );
    }

    // Game initialization failure.
    if (status === "failed") {
        return (
            <main className={`${pageClass} game-status-page`}>
                <div className="game-message-card">
                    <h1>Something went wrong</h1>
                    <p>{error}</p>

                    <button
                        type="button"
                        className="game-primary-button"
                        onClick={onPlayAgain}
                    >
                        Try again
                    </button>

                    <button
                        type="button"
                        className="game-home-link"
                        onClick={onBackHome}
                    >
                        Back to Home
                    </button>
                </div>
            </main>
        );
    }

    return null;
}
