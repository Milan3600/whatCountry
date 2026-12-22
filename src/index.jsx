
import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";

import "./app/app.css";

import App from "./app/app.jsx";

import {
    createApplicationStore,
    initializeApplication
} from "./store/applicationStateModel.js";

import {
    persistenceListener
} from "./store/applicationStatePersistence.js";

import {
    startAuthListener
} from "./auth/authStatePersistence.js";

// Assemble the application store with its Persistence middleware.
const store = createApplicationStore(
    persistenceListener.middleware
);

// Start monitoring Firebase authentication state.
store.dispatch(startAuthListener());

// Load initial country data.
store.dispatch(initializeApplication());

const root = createRoot(document.getElementById("root"));

root.render(
    <React.StrictMode>
        <Provider store={store}>
            <App />
        </Provider>
    </React.StrictMode>
);
