
import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "firebase/firestore";

import { db } from "./firebaseConfig.js";

const INITIAL_STATS = {
    unlimitedGamesPlayed: 0,
    unlimitedGamesWon: 0,
    totalScore: 0,
    bestScore: 0
};

function makeSerializable(value) {
    if (value && typeof value.toDate === "function") {
        return value.toDate().toISOString();
    }

    if (Array.isArray(value)) {
        return value.map(makeSerializable);
    }

    if (value && typeof value === "object") {
        return Object.fromEntries(
            Object.entries(value).map(([key, item]) => [
                key,
                makeSerializable(item)
            ])
        );
    }

    return value;
}

export async function loadOrCreateUserProfile(user) {
    if (!user?.uid) {
        return null;
    }

    const userRef = doc(db, "users", user.uid);
    const snapshot = await getDoc(userRef);

    if (snapshot.exists()) {
        return makeSerializable(snapshot.data());
    }

    const profile = {
        email: user.email ?? null,
        stats: INITIAL_STATS,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    };

    await setDoc(userRef, profile);

    const createdSnapshot = await getDoc(userRef);

    return makeSerializable(createdSnapshot.data());
}

export async function saveUnlimitedGameResult(user, gameResult) {
    if (!user?.uid) {
        return null;
    }

    const userRef = doc(db, "users", user.uid);
    const snapshot = await getDoc(userRef);

    const existingProfile = snapshot.exists()
        ? snapshot.data()
        : {};

    const currentStats = existingProfile.stats ?? INITIAL_STATS;

    const score = gameResult.score ?? 0;
    const won = gameResult.status === "won";

    const updatedStats = {
        unlimitedGamesPlayed:
            (currentStats.unlimitedGamesPlayed ?? 0) + 1,

        unlimitedGamesWon:
            (currentStats.unlimitedGamesWon ?? 0) + (won ? 1 : 0),

        totalScore:
            (currentStats.totalScore ?? 0) + score,

        bestScore: Math.max(
            currentStats.bestScore ?? 0,
            score
        )
    };

    await setDoc(
        userRef,
        {
            stats: updatedStats,
            updatedAt: serverTimestamp()
        },
        { merge: true }
    );

    return updatedStats;
}

// Load a user's progress for a particular UTC daily challenge.
export async function loadDailyGameProgress(user, dateKey) {
    if (!user?.uid || !dateKey) {
        return null;
    }

    const dailyGameRef = doc(
        db,
        "users",
        user.uid,
        "dailyGames",
        dateKey
    );

    const snapshot = await getDoc(dailyGameRef);

    if (!snapshot.exists()) {
        return null;
    }

    return makeSerializable(snapshot.data());
}

// Save a user's progress for a particular UTC daily challenge.
export async function saveDailyGameProgress(
    user,
    dateKey,
    progress
) {
    if (!user?.uid || !dateKey || !progress) {
        return;
    }

    const dailyGameRef = doc(
        db,
        "users",
        user.uid,
        "dailyGames",
        dateKey
    );

    await setDoc(
        dailyGameRef,
        {
            ...progress,
            updatedAt: serverTimestamp()
        },
        { merge: true }
    );
}
