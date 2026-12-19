import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";

import AppPresenter from "./app/appPresenter.jsx";

import {
    store,
    initializeApplication
} from "./app/applicationStateModel.js";

import { startAuthListener } from "./auth/authModel.js";
import "./app/app.css";

// Start listening for Firebase authentication changes.
store.dispatch(startAuthListener());

// Load country data.
store.dispatch(initializeApplication());

const root = createRoot(document.getElementById("root"));

root.render(
    <React.StrictMode>
        <Provider store={store}>
            <AppPresenter />
        </Provider>
    </React.StrictMode>
);