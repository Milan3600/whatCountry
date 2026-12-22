
import {
    getDailyMysteryCountry
} from "../game/gameModel.js";

import {
    selectUNMemberCountries
} from "../country/countryModel.js";

import {
    leaderboardLoadRequested,
    leaderboardLoadSucceeded,
    leaderboardLoadFailed,
    leaderboardDatesLoadRequested,
    leaderboardDatesLoadSucceeded,
    leaderboardDatesLoadFailed,
    leaderboardAllTimeLoadRequested,
    leaderboardAllTimeLoadSucceeded,
    leaderboardAllTimeLoadFailed,
    sortDailyLeaderboardResults,
    calculateAllTimeLeaderboardResults
} from "./leaderboardModel.js";

import {
    loadDailyLeaderboardDetails,
    loadAvailableLeaderboardDates,
    loadAllTimeLeaderboard,
    updateHistoricalLeaderboardDisplayName
} from "./leaderboardPersistence.js";

import {
    loadDailyGameProgress
} from "../game/dailyGamePersistence.js";

import {
    displayNameUpdateSucceeded
} from "../profile/profileModel.js";

const DAILY_LEADERBOARD_ERROR =
    "We couldn't load the leaderboard. Please check your internet connection and try again.";

const AVAILABLE_DATES_ERROR =
    "We couldn't load available challenge dates. Please check your internet connection and try again.";

const ALL_TIME_LEADERBOARD_ERROR =
    "We couldn't load the all-time leaderboard. Please check your internet connection and try again.";

// Register the Redux listeners related to leaderboard persistence.
// dailySaveQueue is shared with the Daily game workflow so leaderboard
// reads wait for any pending progress save.
export function registerLeaderboardStateListeners(listener, dailySaveQueue) {
    // Synchronize historical Daily leaderboard entries after
    // a user's profile display name has been successfully updated.
    listener.startListening({
        actionCreator: displayNameUpdateSucceeded,

        effect: async (action, listenerApi) => {
            const user = listenerApi.getState().auth.user;

            if (!user?.uid) {
                return;
            }

            try {
                await updateHistoricalLeaderboardDisplayName(
                    user,
                    action.payload
                );
            } catch (error) {
                console.error(
                    "Username changed, but historical leaderboard entries could not all be updated:",
                    error
                );
            }
        }
    });

    // Load public leaderboard results and the signed-in user's private
    // Daily progress.
    listener.startListening({
        actionCreator: leaderboardLoadRequested,

        effect: async (action, listenerApi) => {
            const dateKey = action.payload;
            const user = listenerApi.getState().auth.user;

            if (!user?.uid) {
                listenerApi.dispatch(
                    leaderboardLoadFailed({
                        dateKey,
                        error: "You must be signed in to view the leaderboard."
                    })
                );
                return;
            }

            try {
                await dailySaveQueue.current.catch(() => {});

                const [details, ownProgress] = await Promise.all([
                    loadDailyLeaderboardDetails(dateKey),
                    loadDailyGameProgress(user, dateKey)
                ]);

                const latestState = listenerApi.getState();

                if (
                    latestState.auth.user?.uid !== user.uid ||
                    latestState.leaderboard.dateKey !== dateKey
                ) {
                    return;
                }

                const todayDateKey = new Date()
                    .toISOString()
                    .slice(0, 10);

                const completed =
                    ownProgress?.status === "won" ||
                    ownProgress?.status === "lost";

                let mysteryCountry = null;
                let personalChallengeStatus = null;

                if (dateKey < todayDateKey) {
                    const state = listenerApi.getState();
                    const memberCountries = selectUNMemberCountries(state);
                    const allCountries = state.countries.countries;

                    const dailyChallenge = getDailyMysteryCountry(
                        memberCountries,
                        dateKey,
                        allCountries
                    );

                    mysteryCountry = dailyChallenge?.country ?? null;

                    personalChallengeStatus = completed
                        ? "completed"
                        : "skipped";
                } else if (dateKey === todayDateKey && completed) {
                    mysteryCountry = ownProgress.mysteryCountry;
                    personalChallengeStatus = "completed";
                }

                listenerApi.dispatch(
                    leaderboardLoadSucceeded({
                        ...details,
                        results: sortDailyLeaderboardResults(
                            details.results
                        ),
                        countryName: mysteryCountry?.name ?? null,
                        countryCode: mysteryCountry?.code ?? null,
                        personalChallengeStatus
                    })
                );
            } catch (error) {
                console.error(
                    "Could not load the Daily leaderboard:",
                    error
                );

                const latestState = listenerApi.getState();

                if (
                    latestState.auth.user?.uid === user.uid &&
                    latestState.leaderboard.dateKey === dateKey
                ) {
                    listenerApi.dispatch(
                        leaderboardLoadFailed({
                            dateKey,
                            error: DAILY_LEADERBOARD_ERROR
                        })
                    );
                }
            }
        }
    });

    // Load only dates that have submitted results.
    listener.startListening({
        actionCreator: leaderboardDatesLoadRequested,

        effect: async (_, listenerApi) => {
            const user = listenerApi.getState().auth.user;

            if (!user?.uid) {
                listenerApi.dispatch(
                    leaderboardDatesLoadFailed(
                        "You must be signed in to view available challenge dates."
                    )
                );
                return;
            }

            try {
                const dates = await loadAvailableLeaderboardDates();

                if (listenerApi.getState().auth.user?.uid !== user.uid) {
                    return;
                }

                dates.sort((a, b) =>
                    b.dateKey.localeCompare(a.dateKey)
                );

                listenerApi.dispatch(
                    leaderboardDatesLoadSucceeded(dates)
                );
            } catch (error) {
                console.error(
                    "Could not load available leaderboard dates:",
                    error
                );

                if (listenerApi.getState().auth.user?.uid === user.uid) {
                    listenerApi.dispatch(
                        leaderboardDatesLoadFailed(
                            AVAILABLE_DATES_ERROR
                        )
                    );
                }
            }
        }
    });

    // Load and calculate all-time aggregated Daily statistics.
    listener.startListening({
        actionCreator: leaderboardAllTimeLoadRequested,

        effect: async (_, listenerApi) => {
            const user = listenerApi.getState().auth.user;

            if (!user?.uid) {
                listenerApi.dispatch(
                    leaderboardAllTimeLoadFailed(
                        "You must be signed in to view the all-time leaderboard."
                    )
                );
                return;
            }

            try {
                const dailyResults = await loadAllTimeLeaderboard();

                if (listenerApi.getState().auth.user?.uid !== user.uid) {
                    return;
                }

                const allTimeResults =
                    calculateAllTimeLeaderboardResults(dailyResults);

                listenerApi.dispatch(
                    leaderboardAllTimeLoadSucceeded(allTimeResults)
                );
            } catch (error) {
                console.error(
                    "Could not load the all-time leaderboard:",
                    error
                );

                if (listenerApi.getState().auth.user?.uid === user.uid) {
                    listenerApi.dispatch(
                        leaderboardAllTimeLoadFailed(
                            ALL_TIME_LEADERBOARD_ERROR
                        )
                    );
                }
            }
        }
    });
}
