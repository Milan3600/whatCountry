
export default function GameView({
    status,
    error,
    guessError,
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
    score,
    mysteryCountryName
}) {
    if (status === "loading") {
        return (
            <main className="game-page">
                <h1>What Country?</h1>
                <p>Loading your game...</p>
            </main>
        );
    }

    if (status === "failed") {
        return (
            <main className="game-page">
                <h1>Something went wrong</h1>
                <p>{error}</p>
                <button onClick={onPlayAgain}>Try again</button>
            </main>
        );
    }

    if (status === "won" || status === "lost") {
        return (
            <main className="game-page">
                <h1>{status === "won" ? "You got it!" : "Game over!"}</h1>
                <h2>{mysteryCountryName}</h2>

                {status === "won" ? (
                    <p>Your score: {score}</p>
                ) : (
                    <p>You used all your guesses.</p>
                )}

                <button onClick={onPlayAgain}>Play again</button>
                <a href="/">Back to Home</a>
            </main>
        );
    }

    if (!clue) {
        return (
            <main className="game-page">
                <h1>What Country?</h1>
                <p>Preparing your clues...</p>
            </main>
        );
    }

    return (
        <main className="game-page">
            <header>
                <a href="/">Back to Home</a>
                <h1>What Country?</h1>
                <p>Guess the mystery country!</p>
            </header>

            <section className="game-clue">
                <p>Clue {revealedClueCount} of 5</p>
                <h2>{clue.difficulty}</h2>
                <p>{clue.text}</p>

                <div className="clue-navigation">
                    <button
                        onClick={onPreviousClue}
                        disabled={clue.index === 0}
                    >
                        Previous clue
                    </button>

                    <button
                        onClick={onNextClue}
                        disabled={clue.index >= revealedClueCount - 1}
                    >
                        Next clue
                    </button>
                </div>
            </section>

            <section className="game-guess">
                <p>
                    Incorrect guesses: {guesses.length} / {maxGuesses}
                </p>

                <form onSubmit={onSubmitGuess}>
                    <input
                        type="text"
                        value={currentGuess}
                        onChange={(event) =>
                            onGuessChange(event.target.value)
                        }
                        placeholder="Enter a country..."
                        aria-label="Your country guess"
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

                    <button
                        type="submit"
                        disabled={!currentGuess.trim()}
                    >
                        Submit guess
                    </button>
                </form>

                {guessError && (
                    <p role="alert">{guessError}</p>
                )}

                {guesses.length > 0 && (
                    <div>
                        <h3>Previous guesses</h3>
                        <ul>
                            {guesses.map((guess, index) => (
                                <li key={`${guess}-${index}`}>
                                    {guess}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </section>
        </main>
    );
}
