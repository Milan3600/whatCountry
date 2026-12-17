
import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp,
    runTransaction
} from "firebase/firestore";

import { db } from "./firebaseConfig.js";

const INITIAL_STATS = {
    unlimitedGamesPlayed: 0,
    unlimitedGamesWon: 0,
    totalScore: 0,
    bestScore: 0
};

const MIN_DISPLAY_NAME_LENGTH = 3;
const MAX_DISPLAY_NAME_LENGTH = 20;

// Convert Firestore values into data that Redux can safely store.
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

// Validate and normalize a display name.
export function normalizeDisplayName(displayName) {
    if (typeof displayName !== "string") {
        throw new Error("Please enter a valid display name.");
    }

    const trimmedName = displayName.trim();

    if (
        trimmedName.length < MIN_DISPLAY_NAME_LENGTH ||
        trimmedName.length > MAX_DISPLAY_NAME_LENGTH
    ) {
        throw new Error(
            `Your display name must be between ${MIN_DISPLAY_NAME_LENGTH} and ${MAX_DISPLAY_NAME_LENGTH} characters.`
        );
    }

    if (!/^[a-zA-Z0-9_]+$/.test(trimmedName)) {
        throw new Error(
            "Display names can only contain letters, numbers and underscores."
        );
    }

    return {
        displayName: trimmedName,
        normalizedName: trimmedName.toLowerCase()
    };
}

// Reserve a display name for a user.
// The transaction prevents two users from claiming the same name.
export async function reserveDisplayName(displayName, userId) {
    if (!userId) {
        throw new Error("You must be signed in to reserve a display name.");
    }

    const {
        displayName: cleanedName,
        normalizedName
    } = normalizeDisplayName(displayName);

    const usernameRef = doc(db, "usernames", normalizedName);

    await runTransaction(db, async (transaction) => {
        const snapshot = await transaction.get(usernameRef);

        if (snapshot.exists()) {
            const existingUserId = snapshot.data().uid;

            if (existingUserId !== userId) {
                throw new Error("That display name is already taken.");
            }
        }

        transaction.set(usernameRef, {
            uid: userId,
            displayName: cleanedName,
            updatedAt: serverTimestamp()
        });
    });

    return cleanedName;
}

// Release a reserved display name, but only if it belongs to this user.
export async function releaseDisplayName(displayName, userId) {
    if (!displayName || !userId) {
        return;
    }

    const {
        normalizedName
    } = normalizeDisplayName(displayName);

    const usernameRef = doc(db, "usernames", normalizedName);

    await runTransaction(db, async (transaction) => {
        const snapshot = await transaction.get(usernameRef);

        if (
            snapshot.exists() &&
            snapshot.data().uid === userId
        ) {
            transaction.delete(usernameRef);
        }
    });
}

// Create or load a user's Firestore profile.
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
        displayName: null,
        stats: INITIAL_STATS,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    };

    await setDoc(userRef, profile);

    const createdSnapshot = await getDoc(userRef);

    return makeSerializable(createdSnapshot.data());
}

// Save a completed Unlimited game result.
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

// Load a user's progress for a particular UTC Daily challenge.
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

// Save a user's progress for a particular UTC Daily challenge.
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

// Change a user's display name and reserve the new name atomically.
export async function updateDisplayName(user, newDisplayName) {
    if (!user?.uid) {
        throw new Error("You must be signed in to change your display name.");
    }

    const {
        displayName: cleanedName,
        normalizedName
    } = normalizeDisplayName(newDisplayName);

    const userRef = doc(db, "users", user.uid);

    await runTransaction(db, async (transaction) => {
        const userSnapshot = await transaction.get(userRef);

        if (!userSnapshot.exists()) {
            throw new Error("Your user profile could not be found.");
        }

        const currentDisplayName = userSnapshot.data().displayName;

        const newUsernameRef = doc(db, "usernames", normalizedName);
        const newUsernameSnapshot = await transaction.get(newUsernameRef);

        if (
            newUsernameSnapshot.exists() &&
            newUsernameSnapshot.data().uid !== user.uid
        ) {
            throw new Error("That display name is already taken.");
        }

        let oldUsernameRef = null;

        if (currentDisplayName) {
            const oldNormalizedName = currentDisplayName.trim().toLowerCase();

            if (oldNormalizedName !== normalizedName) {
                oldUsernameRef = doc(
                    db,
                    "usernames",
                    oldNormalizedName
                );

                const oldUsernameSnapshot = await transaction.get(
                    oldUsernameRef
                );

                if (
                    oldUsernameSnapshot.exists() &&
                    oldUsernameSnapshot.data().uid === user.uid
                ) {
                    transaction.delete(oldUsernameRef);
                }
            }
        }

        transaction.set(newUsernameRef, {
            uid: user.uid,
            displayName: cleanedName,
            updatedAt: serverTimestamp()
        });

        transaction.update(userRef, {
            displayName: cleanedName,
            updatedAt: serverTimestamp()
        });
    });

    return cleanedName;
}
