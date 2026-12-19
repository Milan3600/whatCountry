
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendPasswordResetEmail,
    signOut,
    onAuthStateChanged,
    deleteUser
} from "firebase/auth";

import { auth } from "../app/firebaseConfig.js";

export async function createAuthUser(email, password) {
    const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
    );

    return result.user;
}

export async function signInAuthUser(email, password) {
    const result = await signInWithEmailAndPassword(
        auth,
        email,
        password
    );

    return result.user;
}

export async function sendAuthPasswordReset(email) {
    return sendPasswordResetEmail(auth, email);
}

export async function signOutAuthUser() {
    return signOut(auth);
}

export function observeAuthState(callback) {
    return onAuthStateChanged(auth, callback);
}

export async function deleteAuthUser(user) {
    return deleteUser(user);
}
