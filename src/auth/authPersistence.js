
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendPasswordResetEmail,
    signOut,
    onAuthStateChanged,
    deleteUser
} from "firebase/auth";

import { auth } from "../app/firebaseConfig.js";

// Create a Firebase Authentication account.
export async function createAuthUser(email, password) {
    const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
    );

    return result.user;
}

// Sign in an existing user.
export async function signInAuthUser(email, password) {
    const result = await signInWithEmailAndPassword(
        auth,
        email,
        password
    );

    return result.user;
}

// Send a password-reset email.
export async function sendAuthPasswordReset(email) {
    return sendPasswordResetEmail(auth, email);
}

// Sign out the current user.
export async function signOutAuthUser() {
    return signOut(auth);
}

// Subscribe to Firebase Authentication state changes.
export function observeAuthState(callback) {
    return onAuthStateChanged(auth, callback);
}

// Delete a Firebase Authentication account.
// Used to roll back an unsuccessful registration.
export async function deleteAuthUser(user) {
    return deleteUser(user);
}
