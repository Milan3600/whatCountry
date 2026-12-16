
import { useEffect, useState, useRef } from "react";
import { connect } from "react-redux";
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
    selectGame,
    revealNeighbourOutlines,
    revealNeighbourNames
} from "./gameModel.js";

import {
    selectCountries,
    selectUNMemberCountries,
    selectCountriesStatus
} from "../country/countryModel.js";

import { selectAuthUser } from "../auth/authModel.js";

import {
    unlimitedGameResultSaveRequested
} from "../app/userProfileModel.js";

function normalizeText(value) {
    return String(value)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLowerCase();
}

function GamePresenter({
    countries,
    eligibleCountries,
    countriesStatus,
    game,
    status,
    clue,
    revealedClueCount,
    guesses,
    score,
    user,
    startGame,
    submitGuessAction,
    changeActiveClue,
    revealOutlines,
    revealNames,
    requestGameResultSave
}) {
    const { mode } = useParams();

    const [currentGuess, setCurrentGuess] = useState("");
    const [showSuggestions, setShowSuggestions] = useState(true);
    const [now, setNow] = useState(Date.now());

    const savedGameRef = useRef(null);

    useEffect(() => {
        if (
            mode === "unlimited" &&
            countriesStatus === "succeeded" &&
            game.status === "idle"
        ) {
            startGame({
                countries: eligibleCountries,
                allCountries: countries
            });
        }
    }, [
        mode,
        countriesStatus,
        game.status,
        eligibleCountries,
        countries,
        startGame
    ]);

    useEffect(() => {
        if (game.status !== "playing" || !game.startedAt) {
            return;
        }

        setNow(Date.now());

        const intervalId = setInterval(() => {
            setNow(Date.now());
        }, 1000);

        return () => clearInterval(intervalId);
    }, [game.status, game.startedAt]);

    // Request saving each completed game only once.
    useEffect(() => {
        if (
            mode !== "unlimited" ||
            !user?.uid ||
            !["won", "lost"].includes(game.status) ||
            !game.startedAt ||
            savedGameRef.current === game.startedAt
        ) {
            return;
        }

        savedGameRef.current = game.startedAt;

        requestGameResultSave({
            status: game.status,
            score: game.score
        });
    }, [
        mode,
        user,
        game.status,
        game.startedAt,
        game.score,
        requestGameResultSave
    ]);

    function startNewGame() {
        setCurrentGuess("");
        setShowSuggestions(true);

        if (
            mode === "unlimited" &&
            countriesStatus === "succeeded"
        ) {
            startGame({
                countries: eligibleCountries,
                allCountries: countries
            });
        }
    }

    function handleGuessChange(value) {
        setCurrentGuess(value);
        setShowSuggestions(true);
    }

    function handleSubmitGuess(event) {
        event.preventDefault();

        if (!currentGuess.trim()) {
            return;
        }

        submitGuessAction({
            guess: currentGuess,
            submittedAt: Date.now()
        });

        setCurrentGuess("");
        setShowSuggestions(false);
    }

    function previousClue() {
        changeActiveClue(game.activeClueIndex - 1);
    }

    function nextClue() {
        changeActiveClue(game.activeClueIndex + 1);
    }

    function selectSuggestion(countryName) {
        setCurrentGuess(countryName);
        setShowSuggestions(false);
    }

    function handleRevealNeighbourOutlines() {
        revealOutlines();
    }

    function handleRevealNeighbourNames() {
        revealNames();
    }

    const normalizedInput = normalizeText(currentGuess);

    const countrySuggestions = showSuggestions && normalizedInput
        ? eligibleCountries
            .filter((country) =>
                normalizeText(country.name).startsWith(normalizedInput)
            )
            .slice(0, 8)
            .map((country) => country.name)
        : [];

    const elapsedTime = game.startedAt
        ? Math.max(
            0,
            Math.floor(
                ((game.endedAt ?? now) - game.startedAt) / 1000
            )
        )
        : 0;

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
            guessError={game.guessError}
            guessFeedback={game.guessFeedback}
            clue={displayedClue}
            revealedClueCount={revealedClueCount}
            maxGuesses={game.maxGuesses}
            guesses={guesses}
            currentGuess={currentGuess}
            countrySuggestions={countrySuggestions}
            onGuessChange={handleGuessChange}
            onSelectSuggestion={selectSuggestion}
            onSubmitGuess={handleSubmitGuess}
            onPreviousClue={previousClue}
            onNextClue={nextClue}
            onPlayAgain={startNewGame}
            onRevealNeighbourOutlines={handleRevealNeighbourOutlines}
            onRevealNeighbourNames={handleRevealNeighbourNames}
            neighbourHintLevel={game.neighbourHintLevel}
            score={score}
            scoreBreakdown={game.scoreBreakdown}
            mysteryCountryName={game.mysteryCountry?.name}
            mysteryCountryFlagImage={game.mysteryCountry?.flagImage}
            mysteryCountryFlag={game.mysteryCountry?.flag}
            elapsedTime={elapsedTime}
        />
    );
}

function mapStateToProps(state) {
    return {
        countries: selectCountries(state),
        eligibleCountries: selectUNMemberCountries(state),
        countriesStatus: selectCountriesStatus(state),
        game: selectGame(state),
        status: selectGameStatus(state),
        clue: selectCurrentClue(state),
        revealedClueCount: selectRevealedClueCount(state),
        guesses: selectGuesses(state),
        score: selectScore(state),
        user: selectAuthUser(state)
    };
}

function mapDispatchToProps(dispatch) {
    return {
        startGame: (payload) =>
            dispatch(startUnlimitedGame(payload)),

        submitGuessAction: (payload) =>
            dispatch(submitGuess(payload)),

        changeActiveClue: (index) =>
            dispatch(setActiveClue(index)),

        revealOutlines: () =>
            dispatch(revealNeighbourOutlines()),

        revealNames: () =>
            dispatch(revealNeighbourNames()),

        requestGameResultSave: (result) =>
            dispatch(unlimitedGameResultSaveRequested(result))
    };
}

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(GamePresenter);
