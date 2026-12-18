
import {
    collection,
    getDocs
} from "firebase/firestore";

import { db } from "../app/firebaseConfig.js";

// Load all submitted results for one Daily challenge.
export async function loadDailyLeaderboard(dateKey) {
    if (
        typeof dateKey !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)
    ) {
        throw new Error("The leaderboard date is invalid.");
    }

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
            completedAt: data.completedAt ?? null
        };
    });

    // Highest score ranks first.
    // If scores are equal, the fastest completion ranks first.
    results.sort((a, b) => {
        if (b.score !== a.score) {
            return b.score - a.score;
        }

        return a.elapsedTimeMs - b.elapsedTimeMs;
    });

    return results;
}
