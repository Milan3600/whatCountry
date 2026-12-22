
import { useState } from "react";

import ConfettiView from "./confettiView.jsx";

function formatElapsedTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export default function GameResultView({
    mode,
    status,
    dailyCountdown,
    score,
    scoreBreakdown,
    mysteryCountryName,
    mysteryCountryFlagImage,
    mysteryCountryFlag,
    elapsedTime,
    savingGameResult,
    saveGameError,
    onPlayAgain,
    onBackHome
}) {
    const [showScoreBreakdown, setShowScoreBreakdown] = useState(false);

    const isDaily = mode === "daily";

    const pageClass = isDaily
        ? "game-page game-page-daily"
        : "game-page game-page-unlimited";

    const formattedTime = formatElapsedTime(elapsedTime);

    return (
        <main className={pageClass}>
            {status === "won" && <ConfettiView />}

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

                {!isDaily && savingGameResult && (
                    <p
                        className="game-save-status"
                        role="status"
                    >
                        Saving your statistics...
                    </p>
                )}

                {!isDaily && saveGameError && (
                    <p
                        className="game-save-error"
                        role="alert"
                    >
                        {saveGameError}
                    </p>
                )}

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
