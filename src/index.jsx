import React from "react";
import { createRoot } from "react-dom/client";
import AppPresenter from "./app/appPresenter.jsx";

const root = createRoot(document.getElementById("root"));

root.render(
    <React.StrictMode>
        <AppPresenter />
    </React.StrictMode>
);