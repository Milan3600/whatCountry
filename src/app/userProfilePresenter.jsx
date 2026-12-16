import { useEffect } from "react";
import { useDispatch } from "react-redux";

import {
    profileLoaded,
    profileCleared,
    profileLoading,
    profileLoadFailed
} from "./userProfileModel.js";

import {
    startPersistenceListener
} from "./userProfilePersistence.js";

export default function UserProfilePresenter() {
    const dispatch = useDispatch();

    useEffect(() => {
        const unsubscribe = startPersistenceListener({
            onUserChanged: () => {
                dispatch(profileLoading());
            },

            onProfileLoaded: (profile) => {
                dispatch(profileLoaded(profile));
            },

            onSignedOut: () => {
                dispatch(profileCleared());
            },

            onError: (message) => {
                dispatch(profileLoadFailed(message));
            }
        });

        return unsubscribe;
    }, [dispatch]);

    return null;
}