
import {
    collection,
    doc,
    getDoc,
    getDocs,
    runTransaction,
    serverTimestamp,
    writeBatch
} from "firebase/firestore";

import { db } from "../app/firebaseConfig.js";

const MAX_BATCH_WRITES = 450;

function validateDateKey(dateKey) {
    if (
        typeof dateKey !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)
    ) {
        throw new Error("The Daily challenge date is invalid.");
    }
}

function timestampToMilliseconds(timestamp) {
    if (typeof timestamp?.toMillis === "function") {
        return timestamp.toMillis();
    }

    if (timestamp instanceof Date) {
        return timestamp.getTime();
    }

    if (typeof timestamp === "number") {
        return timestamp;
    }

    return null;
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
            completedAt: timestampToMilliseconds(data.completedAt)
        };
    });

    return sortDailyResults(results);
}

// Load public results and the result count for one date.
// The mystery country is deliberately not loaded from public data.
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
        resultCount: Number(
            dateData.resultCount ?? results.length
        ),
        results
    };
}

// Return only dates that have at least one submitted result.
export async function loadAvailableLeaderboardDates() {
    const datesRef = collection(db, "dailyLeaderboardDates");
    const snapshot = await getDocs(datesRef);

    return snapshot.docs
        .map((document) => {
            const data = document.data();

            return {
                dateKey: document.id,
                resultCount: Number(data.resultCount ?? 0)
            };
        })
        .filter((date) => date.resultCount > 0)
        .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
}

// Calculate all-time statistics by loading each Daily leaderboard
// separately. This avoids collectionGroup queries and uses the
// same Firestore read permissions as the Daily leaderboard.
export async function loadAllTimeLeaderboard() {
    const availableDates = await loadAvailableLeaderboardDates();

    const dailyResults = await Promise.all(
        availableDates.map(({ dateKey }) =>
            loadDailyLeaderboard(dateKey)
        )
    );

    const playerTotals = new Map();

    dailyResults.flat().forEach((result) => {
        const uid = result.uid;

        if (!uid) {
            return;
        }

        const score = Number(result.score ?? 0);
        const elapsedTimeMs = Number(
            result.elapsedTimeMs ?? 0
        );
        const guessesUsed = Number(result.guessesUsed ?? 0);
        const won = result.status === "won";
        const completedAt = result.completedAt;

        if (!playerTotals.has(uid)) {
            playerTotals.set(uid, {
                uid,
                displayName: result.displayName ?? "Unknown player",
                gamesPlayed: 0,
                gamesWon: 0,
                totalScore: 0,
                totalElapsedTimeMs: 0,
                totalWinningGuesses: 0,
                latestCompletedAt: -1
            });
        }

        const player = playerTotals.get(uid);

        player.gamesPlayed += 1;
        player.totalScore += score;
        player.totalElapsedTimeMs += elapsedTimeMs;

        if (won) {
            player.gamesWon += 1;
            player.totalWinningGuesses += guessesUsed;
        }

        if (
            completedAt !== null &&
            completedAt > player.latestCompletedAt
        ) {
            player.latestCompletedAt = completedAt;
            player.displayName =
                result.displayName ?? player.displayName;
        }
    });

    const results = Array.from(playerTotals.values()).map(
        (player) => ({
            uid: player.uid,
            displayName: player.displayName,
            gamesPlayed: player.gamesPlayed,
            gamesWon: player.gamesWon,
            totalScore: player.totalScore,
            averageScore: player.gamesPlayed > 0
                ? player.totalScore / player.gamesPlayed
                : 0,
            averageTimeMs: player.gamesPlayed > 0
                ? player.totalElapsedTimeMs / player.gamesPlayed
                : 0,
            averageGuessesToWin: player.gamesWon > 0
                ? player.totalWinningGuesses / player.gamesWon
                : null
        })
    );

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

// Submit one completed result and update the date index
// in the same Firestore transaction.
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

    return runTransaction(db, async (transaction) => {
        const [
            userSnapshot,
            resultSnapshot,
            dateSnapshot
        ] = await Promise.all([
            transaction.get(userRef),
            transaction.get(resultRef),
            transaction.get(dateRef)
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

        const leaderboardResult = {
            uid: user.uid,
            displayName: displayName.trim(),
            score,
            elapsedTimeMs,
            guessesUsed,
            status: result.status,
            completedAt: serverTimestamp()
        };

        // Save only public result information.
        transaction.set(resultRef, leaderboardResult);

        // Update the public date index without country information.
        const currentDateData = dateSnapshot.exists()
            ? dateSnapshot.data()
            : {};

        transaction.set(
            dateRef,
            {
                dateKey,
                resultCount:
                    Number(currentDateData.resultCount ?? 0) + 1,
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

// Update the display name on all historical Daily leaderboard
// results belonging to this user. No other result fields are changed.
export async function updateHistoricalLeaderboardDisplayName(
    user,
    displayName
) {
    if (!user?.uid) {
        throw new Error(
            "You must be signed in to update leaderboard usernames."
        );
    }

    if (
        typeof displayName !== "string" ||
        !/^[a-zA-Z0-9_]{3,20}$/.test(displayName)
    ) {
        throw new Error("The new leaderboard username is invalid.");
    }

    const availableDates = await loadAvailableLeaderboardDates();

    let updatedCount = 0;

    // Read dates in manageable groups rather than launching
    // an unlimited number of Firestore requests simultaneously.
    for (
        let start = 0;
        start < availableDates.length;
        start += MAX_BATCH_WRITES
    ) {
        const dateGroup = availableDates.slice(
            start,
            start + MAX_BATCH_WRITES
        );

        const resultSnapshots = await Promise.all(
            dateGroup.map(({ dateKey }) =>
                getDoc(
                    doc(
                        db,
                        "dailyLeaderboards",
                        dateKey,
                        "results",
                        user.uid
                    )
                )
            )
        );

        const matchingDocuments = resultSnapshots.filter(
            (snapshot) => snapshot.exists()
        );

        // Commit matching documents in batches of at most 450.
        for (
            let batchStart = 0;
            batchStart < matchingDocuments.length;
            batchStart += MAX_BATCH_WRITES
        ) {
            const matchingGroup = matchingDocuments.slice(
                batchStart,
                batchStart + MAX_BATCH_WRITES
            );

            const batch = writeBatch(db);

            matchingGroup.forEach((snapshot) => {
                batch.update(snapshot.ref, {
                    displayName
                });
            });

            await batch.commit();
            updatedCount += matchingGroup.length;
        }
    }

    return {
        updatedCount
    };
}
