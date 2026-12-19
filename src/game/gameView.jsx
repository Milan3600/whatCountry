
import { useState, useEffect, useRef } from "react";
import "./game.css";

// Displays a silhouette with its own loading and error state.
function SilhouetteImage({ src, alt, imageClassName }) {
    const [imageStatus, setImageStatus] = useState("loading");

    return (
        <div className="silhouette-image-wrapper">
            {imageStatus === "loading" && (
                <div className="silhouette-loading" role="status">
                    <span className="silhouette-spinner"></span>
                    <span>Loading silhouette...</span>
                </div>
            )}

            {imageStatus === "error" && (
                <div className="silhouette-error" role="status">
                    <span aria-hidden="true">◻</span>
                    <span>Silhouette unavailable</span>
                </div>
            )}

            <img
                className={`${imageClassName} ${
                    imageStatus === "loaded"
                        ? "silhouette-loaded"
                        : "silhouette-hidden"
                }`}
                src={src}
                alt={alt}
                onLoad={() => setImageStatus("loaded")}
                onError={() => setImageStatus("error")}
            />
        </div>
    );
}

function formatElapsedTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export default function GameView({
    pageStatus,
    loadingMessage,
    mode,
    dailyProgressError,
    dailyCountdown,
    status,
    error,
    guessError,
    guessFeedback,
    clue,
    revealedClueCount,
    maxGuesses,
    guesses,
    currentGuess,
    countrySuggestions,
    onGuessChange,
    onSelectSuggestion,
    onSubmitGuess,
    onPreviousClue,
    onNextClue,
    onPlayAgain,
    onRevealNeighbourOutlines,
    onRevealNeighbourNames,
    onBackHome,
    neighbourHintLevel,
    score,
    scoreBreakdown,
    mysteryCountryName,
    mysteryCountryFlagImage,
    mysteryCountryFlag,
    elapsedTime
}) {
    const [showScoreBreakdown, setShowScoreBreakdown] = useState(false);
    const [suggestionsMaxHeight, setSuggestionsMaxHeight] = useState(220);
    const [dropdownOpen, setDropdownOpen] = useState(true);

    const guessInputWrapperRef = useRef(null);

    const formattedTime = formatElapsedTime(elapsedTime);
    const isDaily = mode === "daily";

    const pageClass = isDaily
        ? "game-page game-page-daily"
        : "game-page game-page-unlimited";

    // Close the dropdown when clicking outside the input and suggestions.
    useEffect(() => {
        if (!dropdownOpen || countrySuggestions.length === 0) {
            return;
        }

        function handleOutsideClick(event) {
            if (
                guessInputWrapperRef.current &&
                !guessInputWrapperRef.current.contains(event.target)
            ) {
                setDropdownOpen(false);
            }
        }

        document.addEventListener("pointerdown", handleOutsideClick);

        return () => {
            document.removeEventListener("pointerdown", handleOutsideClick);
        };
    }, [dropdownOpen, countrySuggestions.length]);

    // Keep the suggestions dropdown below the input and within the viewport.
    useEffect(() => {
        if (countrySuggestions.length === 0) {
            setSuggestionsMaxHeight(220);
            return;
        }

        const updateSuggestionsHeight = () => {
            const wrapper = guessInputWrapperRef.current;

            if (!wrapper) return;

            const rect = wrapper.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom - 12;

            setSuggestionsMaxHeight(
                Math.max(0, Math.min(220, spaceBelow))
            );
        };

        updateSuggestionsHeight();

        window.addEventListener("resize", updateSuggestionsHeight);
        window.addEventListener("scroll", updateSuggestionsHeight, true);

        return () => {
            window.removeEventListener("resize", updateSuggestionsHeight);
            window.removeEventListener(
                "scroll",
                updateSuggestionsHeight,
                true
            );
        };
    }, [countrySuggestions.length]);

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

    // Completed game result screen.
    if (status === "won" || status === "lost") {
        return (
            <main className={pageClass}>
                <div className="game-result-card">
                    <p className="game-eyebrow">
                        {isDaily
                            ? "DAILY CHALLENGE COMPLETED"
                            : status === "won"
                                ? "CONGRATULATIONS!"
                                : "BETTER LUCK NEXT TIME"}
                    </p>

                    <h1>
                        {status === "won"
                            ? "You got it!"
                            : "Game over!"}
                    </h1>

                    <div className="result-country">
                        {mysteryCountryFlagImage ? (
                            <img
                                className="result-country-flag"
                                src={mysteryCountryFlagImage}
                                alt={`${mysteryCountryName} flag`}
                            />
                        ) : (
                            <span
                                className="result-country-flag-emoji"
                                aria-hidden="true"
                            >
                                {mysteryCountryFlag}
                            </span>
                        )}

                        <h2>{mysteryCountryName}</h2>
                    </div>

                    {status === "won" ? (
                        <>
                            <p className="game-result-score">
                                Your score: <strong>{score}</strong>
                            </p>

                            {scoreBreakdown && (
                                <section className="score-breakdown">
                                    <button
                                        type="button"
                                        className="score-breakdown-toggle"
                                        onClick={() =>
                                            setShowScoreBreakdown(
                                                (visible) => !visible
                                            )
                                        }
                                        aria-expanded={showScoreBreakdown}
                                    >
                                        {showScoreBreakdown
                                            ? "Hide"
                                            : "How was my score calculated?"}

                                        <span aria-hidden="true">
                                            {showScoreBreakdown ? " ▲" : " ▼"}
                                        </span>
                                    </button>

                                    {showScoreBreakdown && (
                                        <div className="score-breakdown-details">
                                            <div className="score-breakdown-row">
                                                <span>Starting score</span>
                                                <span>
                                                    +{scoreBreakdown.startingScore}
                                                </span>
                                            </div>

                                            <div className="score-breakdown-row">
                                                <span>
                                                    Wrong guesses (
                                                    {scoreBreakdown.wrongGuessCount})
                                                </span>
                                                <span>
                                                    −{scoreBreakdown.wrongGuessPenalty}
                                                </span>
                                            </div>

                                            <div className="score-breakdown-row">
                                                <span>
                                                    Time (
                                                    {scoreBreakdown.elapsedIntervals}
                                                    {" "}× 10 seconds)
                                                </span>
                                                <span>
                                                    −{scoreBreakdown.timePenalty}
                                                </span>
                                            </div>

                                            <div className="score-breakdown-row">
                                                <span>
                                                    Neighbour hints (
                                                    {scoreBreakdown.hintCount})
                                                </span>
                                                <span>
                                                    −{scoreBreakdown.hintPenalty}
                                                </span>
                                            </div>

                                            <div className="score-breakdown-row score-breakdown-total">
                                                <strong>Final score</strong>
                                                <strong>
                                                    {scoreBreakdown.finalScore}
                                                </strong>
                                            </div>
                                        </div>
                                    )}
                                </section>
                            )}
                        </>
                    ) : (
                        <p>You used all your guesses.</p>
                    )}

                    <p className="game-result-time">
                        {formattedTime}
                    </p>

                    {isDaily && (
                        <section className="daily-completion-message">
                            <h2>Come back tomorrow!</h2>
                            <p>Your next Daily challenge starts in:</p>
                            <p className="daily-countdown">
                                <strong>{dailyCountdown}</strong>
                            </p>
                        </section>
                    )}

                    {!isDaily && (
                        <button
                            type="button"
                            className="game-primary-button"
                            onClick={onPlayAgain}
                        >
                            Play again
                        </button>
                    )}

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

    // The game is ready, but its clue data is not available yet.
    if (!clue) {
        return (
            <main className={`${pageClass} game-status-page`}>
                <div className="game-message-card">
                    <h1>{isDaily ? "Daily Challenge" : "Unlimited Mode"}</h1>

                    <div className="game-loading-indicator" role="status">
                        <span
                            className="silhouette-spinner"
                            aria-hidden="true"
                        />
                        <p>Preparing your clues...</p>
                    </div>
                </div>
            </main>
        );
    }

    const neighbouringCountries = clue.neighbouringCountries ?? [];

    return (
        <main className={pageClass}>
            <div className="game-container">
                <header className="game-header">
                    <button
                        type="button"
                        className="game-home-link"
                        onClick={onBackHome}
                    >
                        ← Back to Home
                    </button>

                    <p className="game-eyebrow">
                        NOW PLAYING
                    </p>

                    <h1>
                        {isDaily ? "Daily Challenge" : "Unlimited Mode"}
                    </h1>

                    <p>Guess the mystery country using the clues below.</p>

                    <p className="game-timer">{formattedTime}</p>
                </header>

                <section className="game-clue" key={clue.index}>
                    <div className="clue-top-row">
                        <span className="clue-number">
                            Clue {clue.index + 1} of 5
                        </span>

                        <span className={`clue-difficulty ${clue.difficulty}`}>
                            {clue.difficulty}
                        </span>
                    </div>

                    <p className="clue-text">{clue.text}</p>

                    {clue.type === "silhouette" && (
                        <div className="silhouette-container">
                            <SilhouetteImage
                                src={clue.silhouetteUrl}
                                alt="Outline of the mystery country"
                                imageClassName="country-silhouette"
                            />
                        </div>
                    )}

                    {clue.type === "flag" && (
                        <div className="flag-clue-container">
                            <img
                                className="flag-clue-image"
                                src={clue.flagImage}
                                alt="Flag of the mystery country"
                            />
                        </div>
                    )}

                    {clue.type === "borderCount" &&
                        neighbouringCountries.length > 0 && (
                            <div className="neighbour-hint">
                                {neighbourHintLevel === 0 && (
                                    <button
                                        type="button"
                                        className="game-secondary-button neighbour-hint-button"
                                        onClick={onRevealNeighbourOutlines}
                                    >
                                        Reveal neighbouring outlines (−100 points)
                                    </button>
                                )}

                                {neighbourHintLevel >= 1 && (
                                    <>
                                        <div className="neighbour-silhouettes">
                                            {neighbouringCountries.map((country) => (
                                                <div
                                                    className="neighbour-silhouette-card"
                                                    key={country.code}
                                                >
                                                    <SilhouetteImage
                                                        src={country.silhouetteUrl}
                                                        alt={
                                                            neighbourHintLevel >= 2
                                                                ? `Outline of ${country.name}`
                                                                : "Outline of a neighbouring country"
                                                        }
                                                        imageClassName="neighbour-silhouette-image"
                                                    />

                                                    {neighbourHintLevel >= 2 && (
                                                        <span className="neighbour-name">
                                                            {country.name}
                                                        </span>
                                                    )}
                                                </div>
                                            ))}
                                        </div>

                                        {neighbourHintLevel === 1 && (
                                            <button
                                                type="button"
                                                className="game-secondary-button neighbour-hint-button"
                                                onClick={onRevealNeighbourNames}
                                            >
                                                Reveal neighbouring names (−100 points)
                                            </button>
                                        )}

                                        {neighbourHintLevel >= 2 && (
                                            <p className="neighbour-hints-complete">
                                                All neighbouring countries revealed.
                                            </p>
                                        )}
                                    </>
                                )}
                            </div>
                        )}

                    <div className="clue-navigation">
                        <button
                            type="button"
                            className="game-secondary-button"
                            onClick={onPreviousClue}
                            disabled={clue.index === 0}
                        >
                            ← Previous
                        </button>

                        <span className="clue-navigation-count">
                            {clue.index + 1} / {revealedClueCount}
                        </span>

                        <button
                            type="button"
                            className="game-secondary-button"
                            onClick={onNextClue}
                            disabled={clue.index >= revealedClueCount - 1}
                        >
                            Next →
                        </button>
                    </div>
                </section>

                <section className="game-guess">
                    <div className="guess-heading">
                        <h2>Your guess</h2>

                        <span className="guess-counter">
                            {guesses.length} / {maxGuesses} incorrect
                        </span>
                    </div>

                    <form className="guess-form" onSubmit={onSubmitGuess}>
                        <div
                            className="guess-input-wrapper"
                            ref={guessInputWrapperRef}
                        >
                            <input
                                type="text"
                                value={currentGuess}
                                onChange={(event) => {
                                    onGuessChange(event.target.value);
                                    setDropdownOpen(true);
                                }}
                                onFocus={() => setDropdownOpen(true)}
                                placeholder="Start typing a country..."
                                aria-label="Your country guess"
                                aria-autocomplete="list"
                                aria-expanded={
                                    dropdownOpen && countrySuggestions.length > 0
                                }
                                aria-controls="country-suggestions"
                                autoComplete="off"
                            />

                            {dropdownOpen && countrySuggestions.length > 0 && (
                                <ul
                                    id="country-suggestions"
                                    className="country-suggestions"
                                    style={{
                                        maxHeight: `${suggestionsMaxHeight}px`
                                    }}
                                >
                                    {countrySuggestions.map((country) => (
                                        <li key={country}>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onSelectSuggestion(country)
                                                }
                                            >
                                                {country}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <button
                            className="game-primary-button"
                            type="submit"
                            disabled={!currentGuess.trim()}
                        >
                            Submit guess
                        </button>
                    </form>

                    {guessError && (
                        <p className="guess-error" role="alert">
                            {guessError}
                        </p>
                    )}

                    {guessFeedback === "incorrect" && (
                        <p className="game-feedback" role="status">
                            <strong>Not quite!</strong> Try another country.
                            A new clue has been revealed.
                        </p>
                    )}
                </section>

                <section className="game-previous-guesses">
                    <h2>Previous guesses</h2>

                    {guesses.length === 0 ? (
                        <p className="no-guesses">
                            Your incorrect guesses will appear here.
                        </p>
                    ) : (
                        <ul className="guess-list">
                            {guesses.map((guess, index) => (
                                <li key={`${guess}-${index}`}>
                                    <span>{guess}</span>

                                    <span className="incorrect-label">
                                        Incorrect
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </main>
    );
}
