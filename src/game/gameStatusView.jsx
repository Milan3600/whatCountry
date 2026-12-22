
export default function GameStatusView({
    pageStatus,
    mode,
    loadingMessage,
    status,
    error,
    onBackHome,
    onPlayAgain,
    onRetryCountries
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
                    <h1>
                        {isDaily ? "Daily Challenge" : "Unlimited Mode"}
                    </h1>

                    <div className="game-loading-indicator" role="status">
                        <span
                            className="silhouette-spinner"
                            aria-hidden="true"
                        />
                        <p>{message}</p>
                    </div>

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

    // Country-data loading failure.
    if (pageStatus === "countries-failed") {
        return (
            <main className={`${pageClass} game-status-page`}>
                <div className="game-message-card">
                    <h1>Could not load countries</h1>

                    <p>
                        Country data could not be loaded.
                        Please check your internet connection and try again.
                    </p>

                    <button
                        type="button"
                        className="game-primary-button"
                        onClick={onRetryCountries}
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

    // Daily progress could not be restored.
    if (pageStatus === "daily-progress-failed") {
        return (
            <main className={`${pageClass} game-status-page`}>
                <div className="game-message-card">
                    <h1>Daily challenge unavailable</h1>

                    <p>
                        We couldn't load your saved Daily challenge.
                        Please check your internet connection and try again.
                    </p>

                    <p>
                        Your saved attempt has not been replaced.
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
                    <p>{error || "The game could not be started."}</p>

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
