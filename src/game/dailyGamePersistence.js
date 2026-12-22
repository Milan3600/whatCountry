
import {
    doc,
    getDocFromServer,
    setDoc,
    serverTimestamp
} from "firebase/firestore";

import { db } from "../app/firebaseConfig.js";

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

    // Require a successful server response; do not use cached data.
    const snapshot = await getDocFromServer(dailyGameRef);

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
