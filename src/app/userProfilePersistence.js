import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "firebase/firestore";

import { onAuthStateChanged } from "firebase/auth";

import { auth } from "./firebaseConfig.js";
import { db } from "./firebaseConfig.js";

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

export function startPersistenceListener(onProfileLoaded, onSignedOut) {
    return onAuthStateChanged(auth, async (user) => {
        if (!user) {
            onSignedOut();
            return;
        }

        try {
            const profile = await loadOrCreateUserProfile(user);
            onProfileLoaded(profile);
        } catch (error) {
            console.error("Could not load user profile:", error);
        }
    });
}