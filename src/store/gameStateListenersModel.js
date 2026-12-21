
import { isAnyOf } from "@reduxjs/toolkit";

import {
    startDailyGame,
    submitGuess,
    setActiveClue,
    revealNeighbourOutlines,
    revealNeighbourNames,
    resumeDailyTimer,
    pauseDailyTimer,
    restoreDailyGameProgress,
    dailyProgressLoadCompleted,
    dailyProgressLoadFailed,
    dailyHomeStatusRequested,
    dailyHomeStatusLoaded,
    dailyHomeStatusLoadFailed
} from "../game/gameModel.js";

import {
    loadDailyGameProgress,
    saveDailyGameProgress
} from "../game/dailyGamePersistence.js";

import { recordDailyGameResult } from "../profile/profilePersistence.js";

import {
    dailyGameResultSaveRequested,
    dailyGameResultSaveSucceeded,
    dailyGameResultSaveFailed
} from "../profile/profileModel.js";

import { submitDailyLeaderboardResult } from "../leaderboard/leaderboardPersistence.js";

function getDailyProgress(game) {
    return {
        dateKey: game.dateKey,
        guesses: game.guesses,
        guessedCountryCodes: game.guessedCountryCodes,
        revealedClueCount: game.revealedClueCount,
        activeClueIndex: game.activeClueIndex,
        neighbourHintLevel: game.neighbourHintLevel,
        hintPenalty: game.hintPenalty,
        status: game.status,
        score: game.score,
        scoreBreakdown: game.scoreBreakdown,
        startedAt: game.startedAt,
        endedAt: game.endedAt,
        elapsedTimeMs: game.elapsedTimeMs,
        timerStartedAt: game.timerStartedAt,
        mysteryCountry: game.mysteryCountry
            ? {
                name: game.mysteryCountry.name,
                code: game.mysteryCountry.code
            }
            : null
    };
}

// Register the Redux listeners related to Daily game persistence.
// dailySaveQueue is shared with other application-state workflows
// that must wait for pending Daily progress saves.
export function registerGameStateListeners(listener, dailySaveQueue) {
    // Load saved progress after generating today's deterministic challenge.
    listener.startListening({
        actionCreator: startDailyGame.fulfilled,
        effect: async (action, listenerApi) => {
            const user = listenerApi.getState().auth.user;
            const dateKey = action.payload.dateKey;

            if (!user?.uid || !dateKey) {
                listenerApi.dispatch(
                    dailyProgressLoadFailed(
                        "You must be signed in to play Daily Mode."
                    )
                );
                return;
            }

            try {
                const savedProgress = await loadDailyGameProgress(user, dateKey);

                const currentState = listenerApi.getState();
                const currentUser = currentState.auth.user;
                const currentGame = currentState.game;

                if (
                    currentUser?.uid !== user.uid ||
                    currentGame.mode !== "daily" ||
                    currentGame.dateKey !== dateKey
                ) {
                    return;
                }

                if (savedProgress) {
                    listenerApi.dispatch(restoreDailyGameProgress(savedProgress));
                } else {
                    const initialProgress = getDailyProgress(currentGame);

                    await saveDailyGameProgress(user, dateKey, initialProgress);

                    const latestState = listenerApi.getState();

                    if (
                        latestState.auth.user?.uid === user.uid &&
                        latestState.game.mode === "daily" &&
                        latestState.game.dateKey === dateKey
                    ) {
                        listenerApi.dispatch(dailyProgressLoadCompleted());
                    }
                }
            } catch (error) {
                const currentState = listenerApi.getState();

                if (
                    currentState.auth.user?.uid === user.uid &&
                    currentState.game.mode === "daily" &&
                    currentState.game.dateKey === dateKey
                ) {
                    console.error(
                        "Could not load or initialize daily game progress:",
                        error
                    );

                    listenerApi.dispatch(
                        dailyProgressLoadFailed(
                            "Could not load or initialize your Daily challenge. Please return home and try again."
                        )
                    );
                }
            }
        }
    });

    // Save Daily progress after guesses, hints, clue navigation,
    // timer actions and restoration of saved progress.
    listener.startListening({
        matcher: isAnyOf(
            submitGuess,
            setActiveClue,
            revealNeighbourOutlines,
            revealNeighbourNames,
            resumeDailyTimer,
            pauseDailyTimer,
            restoreDailyGameProgress
        ),
        effect: async (action, listenerApi) => {
            const previousState = listenerApi.getOriginalState();
            const previousGame = previousState.game;

            const state = listenerApi.getState();
            const user = state.auth.user;
            const game = state.game;

            if (
                !user?.uid ||
                game.mode !== "daily" ||
                !game.dateKey ||
                !game.startedAt ||
                !game.dailyProgressLoaded
            ) {
                return;
            }

            const userId = user.uid;
            const dateKey = game.dateKey;

            // Only a real guess submission can complete a challenge.
            // Restoring an already completed challenge must not record
            // its result or submit it to the leaderboard again.
            const completedThisAction =
                action.type === submitGuess.type &&
                previousGame.mode === "daily" &&
                previousGame.status === "playing" &&
                previousGame.dateKey === dateKey &&
                ["won", "lost"].includes(game.status);

            const progress = getDailyProgress(game);

            dailySaveQueue.current = dailySaveQueue.current
                .catch(() => {})
                .then(async () => {
                    const currentState = listenerApi.getState();

                    if (
                        currentState.auth.user?.uid !== userId ||
                        currentState.game.mode !== "daily" ||
                        currentState.game.dateKey !== dateKey
                    ) {
                        return;
                    }

                    await saveDailyGameProgress(user, dateKey, progress);
                });

            let progressSaved = false;

            try {
                await dailySaveQueue.current;
                progressSaved = true;
            } catch (error) {
                console.error("Could not save daily game progress:", error);
            }

            // Only record a newly completed challenge after its final
            // progress save has succeeded.
            if (!completedThisAction || !progressSaved) {
                return;
            }

            const result = {
                status: game.status,
                score: game.score,
                elapsedTimeMs: game.elapsedTimeMs,
                guessesUsed: game.guesses.length
            };

            listenerApi.dispatch(dailyGameResultSaveRequested());

            try {
                const updatedStats = await recordDailyGameResult(
                    user,
                    dateKey,
                    result
                );

                const latestState = listenerApi.getState();

                if (latestState.auth.user?.uid === userId) {
                    listenerApi.dispatch(
                        dailyGameResultSaveSucceeded(updatedStats)
                    );
                }
            } catch (error) {
                console.error("Could not save Daily game statistics:", error);

                const latestState = listenerApi.getState();

                if (latestState.auth.user?.uid === userId) {
                    listenerApi.dispatch(
                        dailyGameResultSaveFailed(error.message)
                    );
                }
            }

            // Submit the shared leaderboard result after the personal
            // progress save and statistics recording have finished.
            try {
                await submitDailyLeaderboardResult(user, dateKey, result);
            } catch (error) {
                console.error("Could not submit Daily leaderboard result:", error);
            }
        }
    });

    // Load today's saved Daily status for the Home screen.
    listener.startListening({
        actionCreator: dailyHomeStatusRequested,
        effect: async (action, listenerApi) => {
            const dateKey = action.payload;
            const user = listenerApi.getState().auth.user;

            if (!user?.uid || !dateKey) {
                return;
            }

            try {
                await dailySaveQueue.current.catch(() => {});

                const progress = await loadDailyGameProgress(user, dateKey);

                const latestState = listenerApi.getState();

                if (
                    latestState.auth.user?.uid !== user.uid ||
                    new Date().toISOString().slice(0, 10) !== dateKey
                ) {
                    return;
                }

                let status = "not-started";

                if (progress?.status === "playing") {
                    status = "in-progress";
                } else if (
                    progress?.status === "won" ||
                    progress?.status === "lost"
                ) {
                    status = "completed";
                }

                listenerApi.dispatch(dailyHomeStatusLoaded({ dateKey, status }));
            } catch (error) {
                console.error("Could not load Daily status for Home:", error);

                const latestState = listenerApi.getState();

                if (
                    latestState.auth.user?.uid === user.uid &&
                    new Date().toISOString().slice(0, 10) === dateKey
                ) {
                    listenerApi.dispatch(
                        dailyHomeStatusLoadFailed(
                            "Could not check today's Daily challenge. Please refresh the page."
                        )
                    );
                }
            }
        }
    });
}
