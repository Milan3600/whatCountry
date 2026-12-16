
import { useEffect, useState, useRef } from "react";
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
import { saveUnlimitedGameResult } from "../app/userProfilePersistence.js";

function normalizeText(value) {
    return String(value)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLowerCase();
}

export default function GamePresenter() {
    const { mode } = useParams();
    const dispatch = useDispatch();

    const countries = useSelector(selectCountries);
    const eligibleCountries = useSelector(selectUNMemberCountries);
    const countriesStatus = useSelector(selectCountriesStatus);

    const game = useSelector(selectGame);
    const status = useSelector(selectGameStatus);
    const clue = useSelector(selectCurrentClue);
    const revealedClueCount = useSelector(selectRevealedClueCount);
    const guesses = useSelector(selectGuesses);
    const score = useSelector(selectScore);
    const user = useSelector(selectAuthUser);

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
            dispatch(
                startUnlimitedGame({
                    countries: eligibleCountries,
                    allCountries: countries
                })
            );
        }
    }, [
        mode,
        countriesStatus,
        game.status,
        eligibleCountries,
        countries,
        dispatch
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

    // Save each completed game only once.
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

        saveUnlimitedGameResult(user, {
            status: game.status,
            score: game.score
        }).catch((error) => {
            console.error("Could not save game result:", error);
            savedGameRef.current = null;
        });
    }, [mode, user, game.status, game.startedAt, game.score]);

    function startNewGame() {
        setCurrentGuess("");
        setShowSuggestions(true);

        if (
            mode === "unlimited" &&
            countriesStatus === "succeeded"
        ) {
            dispatch(
                startUnlimitedGame({
                    countries: eligibleCountries,
                    allCountries: countries
                })
            );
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

        dispatch(
            submitGuess({
                guess: currentGuess,
                submittedAt: Date.now()
            })
        );

        setCurrentGuess("");
        setShowSuggestions(false);
    }

    function previousClue() {
        dispatch(setActiveClue(game.activeClueIndex - 1));
    }

    function nextClue() {
        dispatch(setActiveClue(game.activeClueIndex + 1));
    }

    function selectSuggestion(countryName) {
        setCurrentGuess(countryName);
        setShowSuggestions(false);
    }

    function handleRevealNeighbourOutlines() {
        dispatch(revealNeighbourOutlines());
    }

    function handleRevealNeighbourNames() {
        dispatch(revealNeighbourNames());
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
