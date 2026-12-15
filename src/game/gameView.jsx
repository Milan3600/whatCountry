
import { useState } from "react";
import "./game.css";
import { getCountrySilhouette } from "../country/silhouetteService.js";

function formatElapsedTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export default function GameView({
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
    neighbourHintLevel,
    score,
    scoreBreakdown,
    mysteryCountryName,
    mysteryCountryFlagImage,
    mysteryCountryFlag,
    elapsedTime
}) {
    const [showScoreBreakdown, setShowScoreBreakdown] = useState(false);

    const formattedTime = formatElapsedTime(elapsedTime);

    function handlePlayAgain() {
        setShowScoreBreakdown(false);
        onPlayAgain();
    }

    if (status === "loading") {
        return (
            <main className="game-page">
                <div className="game-message-card">
                    <h1>What Country?</h1>
                    <p>Loading your game...</p>
                </div>
            </main>
        );
    }

    if (status === "failed") {
        return (
            <main className="game-page">
                <div className="game-message-card">
                    <h1>Something went wrong</h1>
                    <p>{error}</p>
                    <button className="game-primary-button" onClick={handlePlayAgain}>
                        Try again
                    </button>
                </div>
            </main>
        );
    }

    if (status === "won" || status === "lost") {
        return (
            <main className="game-page">
                <div className="game-result-card">
                    <p className="game-eyebrow">
                        {status === "won" ? "Congratulations!" : "Better luck next time"}
                    </p>

                    <h1>{status === "won" ? "You got it!" : "Game over!"}</h1>

                    <div className="result-country">
                        {mysteryCountryFlagImage ? (
                            <img
                                className="result-country-flag"
                                src={mysteryCountryFlagImage}
                                alt={`${mysteryCountryName} flag`}
                            />
                        ) : (
                            <span className="result-country-flag-emoji" aria-hidden="true">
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
                                            setShowScoreBreakdown((visible) => !visible)
                                        }
                                        aria-expanded={showScoreBreakdown}
                                    >
                                        {showScoreBreakdown ? "Hide" : "How was my score calculated?"}
                                        <span aria-hidden="true">
                                            {showScoreBreakdown ? " ▲" : " ▼"}
                                        </span>
                                    </button>

                                    {showScoreBreakdown && (
                                        <div className="score-breakdown-details">
                                            <div className="score-breakdown-row">
                                                <span>Starting score</span>
                                                <span>+{scoreBreakdown.startingScore}</span>
                                            </div>

                                            <div className="score-breakdown-row">
                                                <span>
                                                    Wrong guesses ({scoreBreakdown.wrongGuessCount})
                                                </span>
                                                <span>
                                                    −{scoreBreakdown.wrongGuessPenalty}
                                                </span>
                                            </div>

                                            <div className="score-breakdown-row">
                                                <span>
                                                    Time ({scoreBreakdown.elapsedIntervals} × 10 seconds)
                                                </span>
                                                <span>
                                                    −{scoreBreakdown.timePenalty}
                                                </span>
                                            </div>

                                            <div className="score-breakdown-row">
                                                <span>
                                                    Neighbour hints ({scoreBreakdown.hintCount})
                                                </span>
                                                <span>
                                                    −{scoreBreakdown.hintPenalty}
                                                </span>
                                            </div>

                                            <div className="score-breakdown-row score-breakdown-total">
                                                <strong>Final score</strong>
                                                <strong>{scoreBreakdown.finalScore}</strong>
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
                        Time played: <strong>{formattedTime}</strong>
                    </p>

                    <button className="game-primary-button" onClick={handlePlayAgain}>
                        Play again
                    </button>

                    <a className="game-home-link" href="/">
                        Back to Home
                    </a>
                </div>
            </main>
        );
    }

    if (!clue) {
        return (
            <main className="game-page">
                <div className="game-message-card">
                    <h1>What Country?</h1>
                    <p>Preparing your clues...</p>
                </div>
            </main>
        );
    }

    const neighbouringCountries = clue.neighbouringCountries ?? [];

    return (
        <main className="game-page">
            <div className="game-container">
                <header className="game-header">
                    <a className="game-home-link" href="/">
                        ← Back to Home
                    </a>

                    <p className="game-eyebrow">
                        UNLIMITED MODE · TIME {formattedTime}
                    </p>

                    <h1>What Country?</h1>
                    <p>Guess the mystery country using the clues below.</p>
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
                            <img
                                className="country-silhouette"
                                src={getCountrySilhouette(clue.countryCode)}
                                alt="Outline of the mystery country"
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
                                                    <img
                                                        className="neighbour-silhouette-image"
                                                        src={getCountrySilhouette(country.code)}
                                                        alt={
                                                            neighbourHintLevel >= 2
                                                                ? `Outline of ${country.name}`
                                                                : "Outline of a neighbouring country"
                                                        }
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
                        <div className="guess-input-wrapper">
                            <input
                                type="text"
                                value={currentGuess}
                                onChange={(event) =>
                                    onGuessChange(event.target.value)
                                }
                                placeholder="Start typing a country..."
                                aria-label="Your country guess"
                                aria-autocomplete="list"
                                autoComplete="off"
                            />

                            {countrySuggestions.length > 0 && (
                                <ul className="country-suggestions">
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
