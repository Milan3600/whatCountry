
import {
    collection,
    doc,
    getDoc,
    getDocs,
    runTransaction,
    serverTimestamp
} from "firebase/firestore";

import { db } from "../app/firebaseConfig.js";

function validateDateKey(dateKey) {
    if (
        typeof dateKey !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)
    ) {
        throw new Error("The Daily challenge date is invalid.");
    }
}

// Load results for one Daily challenge.
export async function loadDailyLeaderboard(dateKey) {
    validateDateKey(dateKey);

    const resultsRef = collection(
        db,
        "dailyLeaderboards",
        dateKey,
        "results"
    );

    const snapshot = await getDocs(resultsRef);

    const results = snapshot.docs.map((document) => {
        const data = document.data();

        return {
            uid: document.id,
            displayName: data.displayName ?? "Unknown player",
            score: Number(data.score ?? 0),
            elapsedTimeMs: Number(data.elapsedTimeMs ?? 0),
            guessesUsed: Number(data.guessesUsed ?? 0),
            status: data.status ?? "unknown",
            completedAt: data.completedAt ?? null
        };
    });

    return sortDailyResults(results);
}

// Load the challenge country and results together.
export async function loadDailyLeaderboardDetails(dateKey) {
    validateDateKey(dateKey);

    const dateRef = doc(
        db,
        "dailyLeaderboardDates",
        dateKey
    );

    const [results, dateSnapshot] = await Promise.all([
        loadDailyLeaderboard(dateKey),
        getDoc(dateRef)
    ]);

    const dateData = dateSnapshot.exists()
        ? dateSnapshot.data()
        : {};

    return {
        dateKey,
        countryName: dateData.countryName ?? null,
        countryCode: dateData.countryCode ?? null,
        resultCount: dateData.resultCount ?? results.length,
        results
    };
}

// Return only dates that have at least one submitted result.
export async function loadAvailableLeaderboardDates() {
    const datesRef = collection(db, "dailyLeaderboardDates");
    const snapshot = await getDocs(datesRef);

    const dates = snapshot.docs
        .map((document) => {
            const data = document.data();

            return {
                dateKey: document.id,
                countryName: data.countryName ?? null,
                countryCode: data.countryCode ?? null,
                resultCount: Number(data.resultCount ?? 0)
            };
        })
        .filter((date) => date.resultCount > 0)
        .sort((a, b) => b.dateKey.localeCompare(a.dateKey));

    return dates;
}

// Load and rank all players' aggregated Daily statistics.
export async function loadAllTimeLeaderboard() {
    const leaderboardRef = collection(
        db,
        "allTimeLeaderboards"
    );

    const snapshot = await getDocs(leaderboardRef);

    const results = snapshot.docs.map((document) => {
        const data = document.data();

        const gamesPlayed = Number(data.gamesPlayed ?? 0);
        const gamesWon = Number(data.gamesWon ?? 0);
        const totalScore = Number(data.totalScore ?? 0);
        const totalElapsedTimeMs = Number(
            data.totalElapsedTimeMs ?? 0
        );
        const totalWinningGuesses = Number(
            data.totalWinningGuesses ?? 0
        );

        return {
            uid: document.id,
            displayName: data.displayName ?? "Unknown player",
            gamesPlayed,
            gamesWon,
            totalScore,
            averageScore: gamesPlayed > 0
                ? totalScore / gamesPlayed
                : 0,
            averageTimeMs: gamesPlayed > 0
                ? totalElapsedTimeMs / gamesPlayed
                : 0,
            averageGuessesToWin: gamesWon > 0
                ? totalWinningGuesses / gamesWon
                : null
        };
    });

    results.sort((a, b) => {
        if (b.totalScore !== a.totalScore) {
            return b.totalScore - a.totalScore;
        }

        if (b.averageScore !== a.averageScore) {
            return b.averageScore - a.averageScore;
        }

        return a.averageTimeMs - b.averageTimeMs;
    });

    return results;
}

// Highest score ranks first. Fastest time breaks ties.
function sortDailyResults(results) {
    return results.sort((a, b) => {
        if (b.score !== a.score) {
            return b.score - a.score;
        }

        return a.elapsedTimeMs - b.elapsedTimeMs;
    });
}

// Submit one completed result and update the date index and
// all-time aggregate in the same Firestore transaction.
export async function submitDailyLeaderboardResult(
    user,
    dateKey,
    result
) {
    if (!user?.uid) {
        throw new Error(
            "You must be signed in to submit a leaderboard result."
        );
    }

    validateDateKey(dateKey);

    if (!result || !["won", "lost"].includes(result.status)) {
        throw new Error(
            "Only completed Daily challenges can be submitted."
        );
    }

    const score = Number(result.score);
    const elapsedTimeMs = Number(result.elapsedTimeMs);
    const guessesUsed = Number(result.guessesUsed);

    if (!Number.isFinite(score) || score < 0) {
        throw new Error("The leaderboard score is invalid.");
    }

    if (
        !Number.isFinite(elapsedTimeMs) ||
        elapsedTimeMs < 0
    ) {
        throw new Error("The completion time is invalid.");
    }

    if (
        !Number.isInteger(guessesUsed) ||
        guessesUsed < 1 ||
        guessesUsed > 5
    ) {
        throw new Error("The number of guesses is invalid.");
    }

    const countryName =
        typeof result.mysteryCountryName === "string"
            ? result.mysteryCountryName.trim()
            : "";

    const countryCode =
        typeof result.mysteryCountryCode === "string"
            ? result.mysteryCountryCode.trim()
            : "";

    if (!countryName || !countryCode) {
        throw new Error(
            "The mystery country information is missing."
        );
    }

    const userRef = doc(db, "users", user.uid);

    const resultRef = doc(
        db,
        "dailyLeaderboards",
        dateKey,
        "results",
        user.uid
    );

    const dateRef = doc(
        db,
        "dailyLeaderboardDates",
        dateKey
    );

    const allTimeRef = doc(
        db,
        "allTimeLeaderboards",
        user.uid
    );

    return runTransaction(db, async (transaction) => {
        // Complete all reads before making any writes.
        const [
            userSnapshot,
            resultSnapshot,
            dateSnapshot,
            allTimeSnapshot
        ] = await Promise.all([
            transaction.get(userRef),
            transaction.get(resultRef),
            transaction.get(dateRef),
            transaction.get(allTimeRef)
        ]);

        if (!userSnapshot.exists()) {
            throw new Error("Your user profile could not be found.");
        }

        if (resultSnapshot.exists()) {
            return {
                submitted: false,
                alreadySubmitted: true
            };
        }

        const displayName = userSnapshot.data().displayName;

        if (
            typeof displayName !== "string" ||
            displayName.trim().length < 3
        ) {
            throw new Error(
                "Please set a valid username before submitting a leaderboard result."
            );
        }

        const won = result.status === "won";

        const leaderboardResult = {
            uid: user.uid,
            displayName: displayName.trim(),
            score,
            elapsedTimeMs,
            guessesUsed,
            status: result.status,
            mysteryCountryName: countryName,
            mysteryCountryCode: countryCode,
            completedAt: serverTimestamp()
        };

        // Save the individual result.
        transaction.set(resultRef, leaderboardResult);

        // Update the index for this challenge date.
        const currentDateData = dateSnapshot.exists()
            ? dateSnapshot.data()
            : {};

        transaction.set(
            dateRef,
            {
                dateKey,
                countryName,
                countryCode,
                resultCount:
                    Number(currentDateData.resultCount ?? 0) + 1,
                updatedAt: serverTimestamp()
            },
            { merge: true }
        );

        // Update this player's all-time aggregate.
        const currentAllTime = allTimeSnapshot.exists()
            ? allTimeSnapshot.data()
            : {};

        const gamesPlayed =
            Number(currentAllTime.gamesPlayed ?? 0) + 1;

        const gamesWon =
            Number(currentAllTime.gamesWon ?? 0) +
            (won ? 1 : 0);

        const totalScore =
            Number(currentAllTime.totalScore ?? 0) + score;

        const totalElapsedTimeMs =
            Number(currentAllTime.totalElapsedTimeMs ?? 0) +
            elapsedTimeMs;

        const totalWinningGuesses =
            Number(currentAllTime.totalWinningGuesses ?? 0) +
            (won ? guessesUsed : 0);

        transaction.set(
            allTimeRef,
            {
                uid: user.uid,
                displayName: displayName.trim(),
                gamesPlayed,
                gamesWon,
                totalScore,
                totalElapsedTimeMs,
                totalWinningGuesses,
                updatedAt: serverTimestamp()
            },
            { merge: true }
        );

        return {
            submitted: true,
            alreadySubmitted: false
        };
    });
}
