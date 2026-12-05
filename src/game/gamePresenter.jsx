import { connect } from "react-redux";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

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

function GamePresenter({
    countries,
    countriesStatus,
    game,
    status,
    clue,
    revealedClueCount,
    guesses,
    score,
    startGame,
    makeGuess,
    changeClue
}) {
    const { mode } = useParams();
    const [currentGuess, setCurrentGuess] = useState("");

    function startNewGame() {
        setCurrentGuess("");

        if (mode === "unlimited" && countriesStatus === "succeeded") {
            startGame(countries);
        }
    }

    function handleSubmitGuess(event) {
        event.preventDefault();

        if (!currentGuess.trim()) {
            return;
        }

        makeGuess({
            guess: currentGuess,
            submittedAt: Date.now()
        });

        setCurrentGuess("");
    }

    function previousClue() {
        changeClue(game.activeClueIndex - 1);
    }

    function nextClue() {
        changeClue(game.activeClueIndex + 1);
    }

    if (countriesStatus === "loading" || countriesStatus === "idle") {
        return (
            <main>
                <h1>What Country?</h1>
                <p>Loading countries...</p>
            </main>
        );
    }

    if (countriesStatus === "failed") {
        return (
            <main>
                <h1>Could not load countries</h1>
                <p>Please refresh the page and try again.</p>
            </main>
        );
    }

    if (mode !== "unlimited") {
        return (
            <main>
                <h1>Daily mode</h1>
                <p>Daily mode is not implemented yet.</p>
            </main>
        );
    }

    // Start the first game when entering Unlimited mode.
useEffect(() => {
    if (
        mode === "unlimited" &&
        countriesStatus === "succeeded" &&
        game.status === "idle"
    ) {
        startGame(countries);
    }
}, [mode, countriesStatus, game.status, countries, startGame]);

    const displayedClue = clue
        ? {
            ...clue,
            index: game.activeClueIndex
        }
        : null;

    if (game.status === "idle" || game.status === "loading") {
    return (
        <main>
            <h1>What Country?</h1>
            <p>Starting your game...</p>
        </main>
    );
}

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

const mapStateToProps = (state) => ({
    countries: selectCountries(state),
    countriesStatus: selectCountriesStatus(state),
    game: selectGame(state),
    status: selectGameStatus(state),
    clue: selectCurrentClue(state),
    revealedClueCount: selectRevealedClueCount(state),
    guesses: selectGuesses(state),
    score: selectScore(state)
});

const mapDispatchToProps = (dispatch) => ({
    startGame: (countries) =>
        dispatch(startUnlimitedGame(countries)),

    makeGuess: (guessData) =>
        dispatch(submitGuess(guessData)),

    changeClue: (index) =>
        dispatch(setActiveClue(index))
});

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(GamePresenter);
