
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
    bestScore: 0,

    dailyGamesPlayed: 0,
    dailyGamesWon: 0,
    dailyTotalScore: 0,
    dailyBestScore: 0
};

const MIN_DISPLAY_NAME_LENGTH = 3;
const MAX_DISPLAY_NAME_LENGTH = 20;
const USERNAME_CHANGE_COOLDOWN_MS = 24 * 60 * 60 * 1000;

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

function mergeStats(existingStats = {}) {
    return {
        ...INITIAL_STATS,
        ...existingStats
    };
}

function getTimestampMilliseconds(timestamp) {
    if (!timestamp) {
        return null;
    }

    if (typeof timestamp.toMillis === "function") {
        return timestamp.toMillis();
    }

    if (timestamp instanceof Date) {
        return timestamp.getTime();
    }

    if (typeof timestamp === "string") {
        const milliseconds = Date.parse(timestamp);

        return Number.isNaN(milliseconds)
            ? null
            : milliseconds;
    }

    return null;
}

function formatRemainingCooldown(milliseconds) {
    const totalMinutes = Math.ceil(milliseconds / (60 * 1000));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (hours > 0 && minutes > 0) {
        return `${hours} hour(s) and ${minutes} minute(s)`;
    }

    if (hours > 0) {
        return `${hours} hour(s)`;
    }

    return `${minutes} minute(s)`;
}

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

export async function loadOrCreateUserProfile(user) {
    if (!user?.uid) {
        return null;
    }

    const userRef = doc(db, "users", user.uid);
    const snapshot = await getDoc(userRef);

    if (snapshot.exists()) {
        const existingProfile = snapshot.data();
        const updatedStats = mergeStats(existingProfile.stats);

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

// Record personal Daily statistics exactly once.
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

        transaction.update(userRef, {
            stats: updatedStats,
            updatedAt: serverTimestamp()
        });

        transaction.update(dailyGameRef, {
            statsRecorded: true,
            statsRecordedAt: serverTimestamp()
        });

        return updatedStats;
    });
}

// Submit a completed Daily result to the shared leaderboard.
// The user's Firebase UID is the result document ID, so each
// player can have only one result for each challenge date.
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

    if (
        typeof dateKey !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)
    ) {
        throw new Error("The Daily challenge date is invalid.");
    }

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

    return runTransaction(db, async (transaction) => {
        const userSnapshot = await transaction.get(userRef);
        const resultSnapshot = await transaction.get(resultRef);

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

        transaction.set(resultRef, leaderboardResult);

        return {
            submitted: true,
            alreadySubmitted: false
        };
    });
}

// Change a user's display name and reserve the new name atomically.
// A successful change starts a 24-hour cooldown.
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

        const profile = userSnapshot.data();
        const currentDisplayName = profile.displayName;

        if (
            typeof currentDisplayName === "string" &&
            currentDisplayName.trim() === cleanedName
        ) {
            throw new Error(
                "That is already your current username."
            );
        }

        // Check the cooldown using the saved Firestore timestamp.
        const lastChangeMilliseconds = getTimestampMilliseconds(
            profile.lastUsernameChangeAt
        );

        if (lastChangeMilliseconds !== null) {
            const elapsedMilliseconds =
                Date.now() - lastChangeMilliseconds;

            const remainingMilliseconds =
                USERNAME_CHANGE_COOLDOWN_MS - elapsedMilliseconds;

            if (remainingMilliseconds > 0) {
                const remainingTime =
                    formatRemainingCooldown(remainingMilliseconds);

                throw new Error(
                    `You can change your username again in ${remainingTime}.`
                );
            }
        }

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

        let oldUsernameRef = null;
        let oldUsernameSnapshot = null;

        if (currentDisplayName) {
            const oldNormalizedName =
                currentDisplayName.trim().toLowerCase();

            if (oldNormalizedName !== normalizedName) {
                oldUsernameRef = doc(
                    db,
                    "usernames",
                    oldNormalizedName
                );

                oldUsernameSnapshot = await transaction.get(
                    oldUsernameRef
                );
            }
        }

        if (
            oldUsernameSnapshot?.exists() &&
            oldUsernameSnapshot.data().uid === user.uid
        ) {
            transaction.delete(oldUsernameRef);
        }

        transaction.set(newUsernameRef, {
            uid: user.uid,
            displayName: cleanedName,
            updatedAt: serverTimestamp()
        });

        transaction.update(userRef, {
            displayName: cleanedName,
            lastUsernameChangeAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        });
    });

    return cleanedName;
}
