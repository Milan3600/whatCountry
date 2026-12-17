
import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp,
    runTransaction
} from "firebase/firestore";

import { db } from "./firebaseConfig.js";

const INITIAL_STATS = {
    // Unlimited statistics
    unlimitedGamesPlayed: 0,
    unlimitedGamesWon: 0,
    totalScore: 0,
    bestScore: 0,

    // Daily statistics
    dailyGamesPlayed: 0,
    dailyGamesWon: 0,
    dailyTotalScore: 0,
    dailyBestScore: 0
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

// Ensure existing profiles contain all statistics fields.
function mergeStats(existingStats = {}) {
    return {
        ...INITIAL_STATS,
        ...existingStats
    };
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

    const { normalizedName } = normalizeDisplayName(displayName);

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
        const existingProfile = snapshot.data();
        const updatedStats = mergeStats(existingProfile.stats);

        // Add missing statistics fields without losing existing values.
        await setDoc(
            userRef,
            {
                stats: updatedStats
            },
            { merge: true }
        );

        return makeSerializable({
            ...existingProfile,
            stats: updatedStats
        });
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

    const currentStats = mergeStats(existingProfile.stats);

    const score = gameResult.score ?? 0;
    const won = gameResult.status === "won";

    const updatedStats = {
        ...currentStats,

        unlimitedGamesPlayed:
            currentStats.unlimitedGamesPlayed + 1,

        unlimitedGamesWon:
            currentStats.unlimitedGamesWon + (won ? 1 : 0),

        totalScore:
            currentStats.totalScore + score,

        bestScore: Math.max(
            currentStats.bestScore,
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

// Record a completed Daily challenge exactly once.
// The profile update and statsRecorded marker are written atomically.
export async function recordDailyGameResult(
    user,
    dateKey,
    result
) {
    if (!user?.uid) {
        throw new Error(
            "You must be signed in to save Daily statistics."
        );
    }

    if (!dateKey || !result) {
        throw new Error("Missing Daily challenge result.");
    }

    if (!["won", "lost"].includes(result.status)) {
        throw new Error(
            "Only completed Daily challenges can be recorded."
        );
    }

    const score = Number(result.score);

    if (!Number.isFinite(score) || score < 0) {
        throw new Error("The Daily challenge score is invalid.");
    }

    const userRef = doc(db, "users", user.uid);

    const dailyGameRef = doc(
        db,
        "users",
        user.uid,
        "dailyGames",
        dateKey
    );

    return runTransaction(db, async (transaction) => {
        const userSnapshot = await transaction.get(userRef);
        const dailyGameSnapshot = await transaction.get(dailyGameRef);

        if (!userSnapshot.exists()) {
            throw new Error("Your user profile could not be found.");
        }

        if (!dailyGameSnapshot.exists()) {
            throw new Error(
                "Your saved Daily challenge could not be found."
            );
        }

        const dailyGame = dailyGameSnapshot.data();

        const currentStats = mergeStats(
            userSnapshot.data().stats
        );

        // Do not count the same challenge twice.
        if (dailyGame.statsRecorded === true) {
            return currentStats;
        }

        const won = result.status === "won";

        const updatedStats = {
            ...currentStats,

            dailyGamesPlayed:
                currentStats.dailyGamesPlayed + 1,

            dailyGamesWon:
                currentStats.dailyGamesWon + (won ? 1 : 0),

            dailyTotalScore:
                currentStats.dailyTotalScore + score,

            dailyBestScore: Math.max(
                currentStats.dailyBestScore,
                score
            )
        };

        // Update the user's statistics.
        transaction.update(userRef, {
            stats: updatedStats,
            updatedAt: serverTimestamp()
        });

        // Mark this challenge as recorded.
        transaction.update(dailyGameRef, {
            statsRecorded: true,
            statsRecordedAt: serverTimestamp()
        });

        return updatedStats;
    });
}

// Change a user's display name and reserve the new name atomically.
export async function updateDisplayName(user, newDisplayName) {
    if (!user?.uid) {
        throw new Error(
            "You must be signed in to change your display name."
        );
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

        const newUsernameRef = doc(
            db,
            "usernames",
            normalizedName
        );

        const newUsernameSnapshot = await transaction.get(
            newUsernameRef
        );

        if (
            newUsernameSnapshot.exists() &&
            newUsernameSnapshot.data().uid !== user.uid
        ) {
            throw new Error("That display name is already taken.");
        }

        if (currentDisplayName) {
            const oldNormalizedName =
                currentDisplayName.trim().toLowerCase();

            if (oldNormalizedName !== normalizedName) {
                const oldUsernameRef = doc(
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
