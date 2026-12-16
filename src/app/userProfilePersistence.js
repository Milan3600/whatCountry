import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "firebase/firestore";

import { onAuthStateChanged } from "firebase/auth";

import { auth, db } from "./firebaseConfig.js";

const INITIAL_STATS = {
    unlimitedGamesPlayed: 0,
    unlimitedGamesWon: 0,
    totalScore: 0,
    bestScore: 0
};

export async function loadOrCreateUserProfile(user) {
    if (!user?.uid) {
        return null;
    }

    const userRef = doc(db, "users", user.uid);
    const snapshot = await getDoc(userRef);

    if (snapshot.exists()) {
        return snapshot.data();
    }

    const profile = {
        email: user.email ?? null,
        stats: INITIAL_STATS,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    };

    await setDoc(userRef, profile);

    return profile;
}

export function startPersistenceListener(callbacks) {
    return onAuthStateChanged(auth, async (firebaseUser) => {
        if (!firebaseUser) {
            callbacks.onSignedOut();
            return;
        }

        const user = {
            uid: firebaseUser.uid,
            email: firebaseUser.email
        };

        callbacks.onUserChanged(user);

        try {
            const profile = await loadOrCreateUserProfile(user);
            callbacks.onProfileLoaded(profile);
        } catch (error) {
            callbacks.onError(error.message);
        }
    });
}

export async function saveUnlimitedGameResult(user, gameResult) {
    if (!user?.uid) {
        return;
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
}