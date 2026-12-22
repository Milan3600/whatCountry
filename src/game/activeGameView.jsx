import { useState, useEffect, useRef } from "react";

import "../home/firebaseWarning.css";
import "../home/home.css";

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
                className={`${
                    imageClassName
                } ${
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

export default function ActiveGameView({
    mode,
    elapsedTime,
    clue,
    revealedClueCount,
    guesses,
    maxGuesses,
    currentGuess,
    countrySuggestions,
    guessError,
    suggestedCountryName,
    guessFeedback,
    neighbourHintLevel,
    firebaseConnectionUnavailable,
    onBackHome,
    onPreviousClue,
    onNextClue,
    onRevealNeighbourOutlines,
    onRevealNeighbourNames,
    onGuessChange,
    onSelectSuggestion,
    onCloseSuggestions,
    onSubmitGuess,
    onSubmitSuggestedCountry
}) {
    const [suggestionsMaxHeight, setSuggestionsMaxHeight] = useState(220);
    const [dropdownOpen, setDropdownOpen] = useState(true);

    const guessInputWrapperRef = useRef(null);

    const formattedTime = formatElapsedTime(elapsedTime);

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
            window.removeEventListener("scroll", updateSuggestionsHeight, true);
        };
    }, [countrySuggestions.length]);

    // Close country suggestions when clicking outside the input and dropdown.
    useEffect(() => {
        function handleClickOutside(event) {
            if (
                guessInputWrapperRef.current &&
                !guessInputWrapperRef.current.contains(event.target)
            ) {
                onCloseSuggestions();
            }
        }

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener(
                "mousedown",
                handleClickOutside
            );
        };
    }, [onCloseSuggestions]);

    const neighbouringCountries = clue.neighbouringCountries ?? [];

    const pageClass = mode === "daily"
        ? "game-page game-page-daily"
        : "game-page game-page-unlimited";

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
                        {mode === "daily"
                            ? "Daily Challenge"
                            : "Unlimited Mode"}
                    </h1>

                    <p>
                        Guess the mystery country using the clues below.
                        {mode === "unlimited" && (
                            <span
                                className="info-tooltip"
                                tabIndex={0}
                                role="note"
                                aria-label="Partial progress isn't saved."
                            >
                                (i)
                                <span className="info-tooltip-text">
                                    Partial progress isn't saved.
                                </span>
                            </span>
                        )}
                    </p>

                    {mode === "unlimited" &&
                        firebaseConnectionUnavailable && (
                            <div className="game-firebase-warning">
                                <span
                                    className="firebase-warning-indicator"
                                    role="note"
                                    tabIndex={0}
                                    aria-label="Saving unavailable. Firebase is unavailable. Your game can still be played, but your statistics may not be saved."
                                >
                                    <span
                                        className="firebase-warning-cone"
                                        aria-hidden="true"
                                    />

                                    <span>Saving unavailable</span>

                                    <span className="firebase-warning-tooltip">
                                        Saving is unavailable. Your game can
                                        still be played, but your statistics may
                                        not be saved.
                                    </span>
                                </span>
                            </div>
                        )}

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
                                                All {neighbouringCountries.length} neighbouring{" "}
                                                {neighbouringCountries.length === 1
                                                    ? "country"
                                                    : "countries"} revealed.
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
                            {suggestedCountryName ? (
                                <>
                                    Did you mean{" "}
                                    <button
                                        type="button"
                                        className="guess-error-suggestion"
                                        onClick={() =>
                                            onSubmitSuggestedCountry(
                                                suggestedCountryName
                                            )
                                        }
                                    >
                                        {suggestedCountryName}
                                    </button>
                                    ?
                                </>
                            ) : (
                                guessError
                            )}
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