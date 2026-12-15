
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";

import GameView from "./gameView.jsx";

import {
    startUnlimitedGame,
    submitGuess,
    setActiveClue,
    selectCurrentClue,
    selectRevealedClueCount,
    selectGuesses,
    selectGameStatus,
    selectScore,
    selectGame
} from "./gameModel.js";

import {
    selectCountries,
    selectCountriesStatus
} from "../country/countryModel.js";

export default function GamePresenter() {
    const { mode } = useParams();
    const dispatch = useDispatch();

    // Get application state from Redux.
    const countries = useSelector(selectCountries);
    const countriesStatus = useSelector(selectCountriesStatus);

    const game = useSelector(selectGame);
    const status = useSelector(selectGameStatus);
    const clue = useSelector(selectCurrentClue);
    const revealedClueCount = useSelector(selectRevealedClueCount);
    const guesses = useSelector(selectGuesses);
    const score = useSelector(selectScore);

    // Local state for the input field.
    const [currentGuess, setCurrentGuess] = useState("");

    // Start a game when the country data has loaded.
    useEffect(() => {
        if (
            mode === "unlimited" &&
            countriesStatus === "succeeded" &&
            game.status === "idle"
        ) {
            dispatch(startUnlimitedGame(countries));
        }
    }, [
        mode,
        countriesStatus,
        game.status,
        countries,
        dispatch
    ]);

    // Start another game.
    function startNewGame() {
        setCurrentGuess("");

        if (
            mode === "unlimited" &&
            countriesStatus === "succeeded"
        ) {
            dispatch(startUnlimitedGame(countries));
        }
    }

    // Submit the user's guess.
    function handleSubmitGuess(event) {
        event.preventDefault();

        if (!currentGuess.trim()) {
            return;
        }

        dispatch(
            submitGuess({
                guess: currentGuess,
                submittedAt: Date.now()
            })
        );

        setCurrentGuess("");
    }

    // Navigate between revealed clues.
    function previousClue() {
        dispatch(setActiveClue(game.activeClueIndex - 1));
    }

    function nextClue() {
        dispatch(setActiveClue(game.activeClueIndex + 1));
    }

    // Loading country data.
    if (
        countriesStatus === "loading" ||
        countriesStatus === "idle"
    ) {
        return (
            <main>
                <h1>What Country?</h1>
                <p>Loading countries...</p>
            </main>
        );
    }

    // Country API error.
    if (countriesStatus === "failed") {
        return (
            <main>
                <h1>Could not load countries</h1>
                <p>Please refresh the page and try again.</p>
            </main>
        );
    }

    // Daily mode is not implemented yet.
    if (mode !== "unlimited") {
        return (
            <main>
                <h1>Daily mode</h1>
                <p>Daily mode is not implemented yet.</p>
            </main>
        );
    }

    // Game is starting.
    if (
        game.status === "idle" ||
        game.status === "loading"
    ) {
        return (
            <main>
                <h1>What Country?</h1>
                <p>Starting your game...</p>
            </main>
        );
    }

    // Add the active clue index for the View.
    const displayedClue = clue
        ? {
            ...clue,
            index: game.activeClueIndex
        }
        : null;

    return (
        <GameView
            status={status}
            error={game.error}
            clue={displayedClue}
            revealedClueCount={revealedClueCount}
            maxGuesses={game.maxGuesses}
            guesses={guesses}
            currentGuess={currentGuess}
            onGuessChange={setCurrentGuess}
            onSubmitGuess={handleSubmitGuess}
            onPreviousClue={previousClue}
            onNextClue={nextClue}
            onPlayAgain={startNewGame}
            score={score}
            mysteryCountryName={game.mysteryCountry?.name}
        />
    );
}
