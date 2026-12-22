
import { useEffect, useState, useRef } from "react";
import { connect } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";

import GameStatusView from "./gameStatusView.jsx";
import ActiveGameView from "./activeGameView.jsx";
import GameResultView from "./gameResultView.jsx";

import "./game.css";

import {
    startUnlimitedGame,
    startDailyGame,
    submitGuess,
    setActiveClue,
    selectCurrentClue,
    selectRevealedClueCount,
    selectGuesses,
    selectGameStatus,
    selectScore,
    selectGame,
    revealNeighbourOutlines,
    revealNeighbourNames,
    resumeDailyTimer,
    pauseDailyTimer
} from "./gameModel.js";

import {
    selectCountries,
    selectUNMemberCountries,
    selectCountriesStatus,
    loadCountries
} from "../country/countryModel.js";

import { selectAuthUser } from "../auth/authModel.js";

import {
    unlimitedGameResultSaveRequested,
    selectSavingGameResult,
    selectSaveGameError,
    selectFirebaseConnectionUnavailable
} from "../profile/profileModel.js";

function normalizeText(value) {
    return String(value)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLowerCase();
}

function countryMatchesInput(country, input) {
    // Official country names are matched by prefix.
    if (normalizeText(country.name).startsWith(input)) {
        return true;
    }

    // Country codes and alternative spellings are matched exactly.
    const exactMatches = [
        country.code,
        country.code3,
        ...(country.altSpellings ?? [])
    ];

    return exactMatches.some(
        (value) => normalizeText(value) === input
    );
}

function getUTCDateKey(timestamp = Date.now()) {
    return new Date(timestamp).toISOString().slice(0, 10);
}

function formatDailyCountdown(timestamp) {
    const date = new Date(timestamp);

    const nextMidnight = Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate() + 1
    );

    const remainingSeconds = Math.max(
        0,
        Math.ceil((nextMidnight - timestamp) / 1000)
    );

    const hours = Math.floor(remainingSeconds / 3600);
    const minutes = Math.floor((remainingSeconds % 3600) / 60);
    const seconds = remainingSeconds % 60;

    return [
        String(hours).padStart(2, "0"),
        String(minutes).padStart(2, "0"),
        String(seconds).padStart(2, "0")
    ].join(":");
}

// Extract the country name from the Model's existing
// "Did you mean X?" error message.
function getSuggestedCountryName(guessError) {
    if (typeof guessError !== "string") {
        return null;
    }

    const match = guessError.match(/^Did you mean (.+)\?$/);

    return match ? match[1] : null;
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
    savingGameResult,
    saveGameError,
    firebaseConnectionUnavailable,
    retryCountryLoad,
    startUnlimited,
    startDaily,
    submitGuessAction,
    changeActiveClue,
    revealOutlines,
    revealNames,
    resumeDaily,
    pauseDaily,
    requestGameResultSave
}) {
    const { mode } = useParams();
    const navigate = useNavigate();

    const [currentGuess, setCurrentGuess] = useState("");
    const [showSuggestions, setShowSuggestions] = useState(true);
    const [now, setNow] = useState(Date.now());

    const savedGameRef = useRef(null);
    const dailyStartKeyRef = useRef(null);
    const midnightTransitionRef = useRef(null);

    // Daily Mode requires a signed-in user.
    useEffect(() => {
        if (mode === "daily" && user === null) {
            navigate("/login", { replace: true });
        }
    }, [mode, user, navigate]);

    // Start a new Unlimited game when entering Unlimited Mode.
    useEffect(() => {
        if (
            mode === "unlimited" &&
            countriesStatus === "succeeded"
        ) {
            startUnlimited({
                countries: eligibleCountries,
                allCountries: countries
            });
        }
    }, [
        mode,
        countriesStatus,
        eligibleCountries,
        countries,
        startUnlimited
    ]);

    // Start today's Daily challenge once authentication and country data
    // are available. The thunk prevents duplicate starts while loading.
    useEffect(() => {
        if (mode !== "daily") {
            dailyStartKeyRef.current = null;
            return;
        }

        if (
            !user?.uid ||
            countriesStatus !== "succeeded" ||
            game.status === "loading"
        ) {
            return;
        }

        const dateKey = getUTCDateKey();
        const requestKey = `${user.uid}:${dateKey}`;

        if (dailyStartKeyRef.current === requestKey) {
            return;
        }

        dailyStartKeyRef.current = requestKey;

        setCurrentGuess("");
        setShowSuggestions(true);

        startDaily({
            countries: eligibleCountries,
            allCountries: countries
        });
    }, [
        mode,
        user,
        countriesStatus,
        countries,
        eligibleCountries,
        game.status,
        startDaily
    ]);

    // Resume the Daily timer only while this game page is active.
    // Leaving the page accumulates elapsed time and pauses the timer.
    useEffect(() => {
        if (
            mode !== "daily" ||
            game.mode !== "daily" ||
            !game.dailyProgressLoaded ||
            game.status !== "playing"
        ) {
            return;
        }

        resumeDaily(Date.now());

        return () => {
            pauseDaily(Date.now());
        };
    }, [
        mode,
        game.mode,
        game.dailyProgressLoaded,
        game.status,
        resumeDaily,
        pauseDaily
    ]);

    // Update the visible timer and check for UTC midnight.
    useEffect(() => {
        if (mode === "daily") {
            const intervalId = setInterval(() => {
                const timestamp = Date.now();
                setNow(timestamp);

                const currentDateKey = getUTCDateKey(timestamp);

                if (
                    user?.uid &&
                    countriesStatus === "succeeded" &&
                    game.mode === "daily" &&
                    game.dateKey &&
                    currentDateKey !== game.dateKey &&
                    midnightTransitionRef.current !== currentDateKey &&
                    game.status !== "loading"
                ) {
                    midnightTransitionRef.current = currentDateKey;
                    dailyStartKeyRef.current =
                        `${user.uid}:${currentDateKey}`;

                    setCurrentGuess("");
                    setShowSuggestions(true);

                    startDaily({
                        countries: eligibleCountries,
                        allCountries: countries
                    });
                }
            }, 1000);

            return () => clearInterval(intervalId);
        }

        if (game.status !== "playing" || !game.startedAt) {
            return;
        }

        setNow(Date.now());

        const intervalId = setInterval(() => {
            setNow(Date.now());
        }, 1000);

        return () => clearInterval(intervalId);
    }, [
        mode,
        user,
        countriesStatus,
        game.mode,
        game.dateKey,
        game.status,
        game.startedAt,
        countries,
        eligibleCountries,
        startDaily
    ]);

    // Save each completed Unlimited game only once.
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
        setNow(Date.now());

        if (
            mode === "unlimited" &&
            countriesStatus === "succeeded"
        ) {
            startUnlimited({
                countries: eligibleCountries,
                allCountries: countries
            });
        } else if (
            mode === "daily" &&
            user?.uid &&
            countriesStatus === "succeeded" &&
            game.status === "failed"
        ) {
            dailyStartKeyRef.current = null;

            startDaily({
                countries: eligibleCountries,
                allCountries: countries
            });
        }
    }

    function handleGuessChange(value) {
        setCurrentGuess(value);
        setShowSuggestions(true);
    }

    function closeSuggestions() {
        setShowSuggestions(false);
    }

    function handleSubmitGuess(event) {
        event.preventDefault();

        if (
            !currentGuess.trim() ||
            (mode === "daily" && !game.dailyProgressLoaded)
        ) {
            return;
        }

        submitGuessAction({
            guess: currentGuess,
            submittedAt: Date.now()
        });

        setCurrentGuess("");
        setShowSuggestions(false);
    }

    // Submit a "Did you mean?" suggestion as an ordinary guess.
    function submitSuggestedCountry(countryName) {
        if (
            !countryName ||
            (mode === "daily" && !game.dailyProgressLoaded)
        ) {
            return;
        }

        submitGuessAction({
            guess: countryName,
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

    function handleBackHome() {
        navigate("/");
    }

    const normalizedInput = normalizeText(currentGuess);

    const countrySuggestions = showSuggestions && normalizedInput
        ? eligibleCountries
            .filter((country) =>
                countryMatchesInput(country, normalizedInput)
            )
            .slice(0, 8)
            .map((country) => country.name)
        : [];

    // Extract the suggested country, if the Model produced
    // a "Did you mean X?" error.
    const suggestedCountryName =
        getSuggestedCountryName(game.guessError);

    // Daily time is accumulated only while the Daily game page is active.
    // Unlimited time retains its original start-to-end calculation.
    const elapsedTime = game.mode === "daily"
        ? Math.floor(
            (
                game.elapsedTimeMs +
                (
                    game.timerStartedAt
                        ? Math.max(0, now - game.timerStartedAt)
                        : 0
                )
            ) / 1000
        )
        : game.startedAt
            ? Math.max(
                0,
                Math.floor(
                    ((game.endedAt ?? now) - game.startedAt) / 1000
                )
            )
            : 0;

    const dailyCountdown = formatDailyCountdown(now);

    // Determine which game screen should be displayed.
    let pageStatus = "ready";
    let loadingMessage = "Starting your game...";

    if (
        countriesStatus === "loading" ||
        countriesStatus === "idle"
    ) {
        pageStatus = "countries-loading";
    } else if (countriesStatus === "failed") {
        pageStatus = "countries-failed";
    } else if (mode === "daily" && user === undefined) {
        pageStatus = "game-loading";
        loadingMessage = "Checking your account...";
    } else if (mode === "daily" && user === null) {
        pageStatus = "game-loading";
        loadingMessage = "Redirecting to sign in...";
    } else if (mode !== "daily" && mode !== "unlimited") {
        pageStatus = "daily-unavailable";
    } else if (
        game.status === "idle" ||
        game.status === "loading"
    ) {
        pageStatus = "game-loading";
        loadingMessage = mode === "daily"
            ? "Preparing today's challenge..."
            : "Starting your game...";
    } else if (
        mode === "daily" &&
        game.dailyProgressError
    ) {
        pageStatus = "daily-progress-failed";
    } else if (
        mode === "daily" &&
        !game.dailyProgressLoaded
    ) {
        pageStatus = "game-loading";
        loadingMessage = "Restoring your saved Daily challenge...";
    } else if (
        game.status === "playing" &&
        !clue
    ) {
        pageStatus = "game-loading";
        loadingMessage = "Preparing your clues...";
    }

    // The Presenter selects the appropriate View.
    if (pageStatus !== "ready" || status === "failed") {
        return (
            <GameStatusView
                pageStatus={pageStatus}
                mode={mode}
                loadingMessage={loadingMessage}
                dailyProgressError={game.dailyProgressError}
                status={status}
                error={game.error}
                onBackHome={handleBackHome}
                onPlayAgain={startNewGame}
                onRetryCountries={retryCountryLoad}
            />
        );
    }

    if (status === "won" || status === "lost") {
        return (
            <GameResultView
                mode={mode}
                status={status}
                dailyCountdown={dailyCountdown}
                score={score}
                scoreBreakdown={game.scoreBreakdown}
                mysteryCountryName={game.mysteryCountry?.name}
                mysteryCountryFlagImage={game.mysteryCountry?.flagImage}
                mysteryCountryFlag={game.mysteryCountry?.flag}
                elapsedTime={elapsedTime}
                savingGameResult={savingGameResult}
                saveGameError={saveGameError}
                onPlayAgain={startNewGame}
                onBackHome={handleBackHome}
            />
        );
    }

    return (
        <ActiveGameView
            mode={mode}
            elapsedTime={elapsedTime}
            clue={clue}
            revealedClueCount={revealedClueCount}
            guesses={guesses}
            maxGuesses={game.maxGuesses}
            currentGuess={currentGuess}
            countrySuggestions={countrySuggestions}
            guessError={game.guessError}
            suggestedCountryName={suggestedCountryName}
            guessFeedback={game.guessFeedback}
            neighbourHintLevel={game.neighbourHintLevel}
            firebaseConnectionUnavailable={
                mode === "unlimited" && firebaseConnectionUnavailable
            }
            onBackHome={handleBackHome}
            onPreviousClue={previousClue}
            onNextClue={nextClue}
            onRevealNeighbourOutlines={revealOutlines}
            onRevealNeighbourNames={revealNames}
            onGuessChange={handleGuessChange}
            onSelectSuggestion={selectSuggestion}
            onCloseSuggestions={closeSuggestions}
            onSubmitGuess={handleSubmitGuess}
            onSubmitSuggestedCountry={submitSuggestedCountry}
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
        user: selectAuthUser(state),
        savingGameResult: selectSavingGameResult(state),
        saveGameError: selectSaveGameError(state),
        firebaseConnectionUnavailable:
            selectFirebaseConnectionUnavailable(state)
    };
}

function mapDispatchToProps(dispatch) {
    return {
        retryCountryLoad: () =>
            dispatch(loadCountries()),

        startUnlimited: (payload) =>
            dispatch(startUnlimitedGame(payload)),

        startDaily: (payload) =>
            dispatch(startDailyGame(payload)),

        submitGuessAction: (payload) =>
            dispatch(submitGuess(payload)),

        changeActiveClue: (index) =>
            dispatch(setActiveClue(index)),

        revealOutlines: () =>
            dispatch(revealNeighbourOutlines()),

        revealNames: () =>
            dispatch(revealNeighbourNames()),

        resumeDaily: (timestamp) =>
            dispatch(resumeDailyTimer(timestamp)),

        pauseDaily: (timestamp) =>
            dispatch(pauseDailyTimer(timestamp)),

        requestGameResultSave: (result) =>
            dispatch(unlimitedGameResultSaveRequested(result))
    };
}

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(GamePresenter);
