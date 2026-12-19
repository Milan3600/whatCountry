
import { useEffect } from "react";

import "./home.css";
import gameLogo from "../assets/whatCountryLogo.png";

function ToastNotification({
    notification,
    onDismiss
}) {
    useEffect(() => {
        if (!notification) {
            return;
        }

        const timeoutId = window.setTimeout(() => {
            onDismiss();
        }, 3000);

        return () => {
            window.clearTimeout(timeoutId);
        };
    }, [notification, onDismiss]);

    if (!notification) {
        return null;
    }

    return (
        <div
            key={notification.id}
            className="home-toast"
            role="status"
            aria-live="polite"
        >
            <div className="home-toast-content">
                <span className="home-toast-icon" aria-hidden="true">
                    ✓
                </span>

                <span className="home-toast-message">
                    {notification.message}
                </span>
            </div>

            <button
                type="button"
                className="home-toast-close"
                onClick={onDismiss}
                aria-label="Close notification"
            >
                ×
            </button>

            <div
                className="home-toast-progress-track"
                aria-hidden="true"
            >
                <div className="home-toast-progress-fill" />
            </div>
        </div>
    );
}

export default function HomeView({
    user,
    notification,
    onDismissNotification,
    dailyButtonText,
    dailyDescription,
    dailyDisabled,
    onPlayDaily,
    onPlayUnlimited,
    onLeaderboard,
    onProfile,
    onLogin,
    onLogout
}) {
    return (
        <main className="home-page">
            <ToastNotification
                notification={notification}
                onDismiss={onDismissNotification}
            />

            <header className="home-header">
                <nav className="home-nav">
                    <div className="home-nav-left">
                        <button
                            className="nav-button"
                            onClick={onLeaderboard}
                        >
                            Leaderboard
                        </button>
                    </div>

                    <div className="home-nav-actions">
                        {user ? (
                            <>
                                <span className="home-user-email">
                                    {user.email}
                                </span>

                                <button
                                    className="nav-button"
                                    onClick={onProfile}
                                >
                                    Profile
                                </button>

                                <button
                                    className="nav-button logout-button"
                                    onClick={onLogout}
                                >
                                    Log out
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    className="nav-button"
                                    onClick={onLogin}
                                >
                                    Log in
                                </button>

                                <button
                                    className="nav-button"
                                    onClick={onProfile}
                                >
                                    Profile
                                </button>
                            </>
                        )}
                    </div>
                </nav>
            </header>

            <section className="home-content">
                <img
                    src={gameLogo}
                    alt="What Country?"
                    className="home-logo"
                />

                <h2>How well do you know the world?</h2>

                <p>
                    Guess the mystery country using progressive clues.
                </p>

                <section className="how-to-play">
                    <h3>How to Play</h3>

                    <div className="how-to-play-items">
                        <div className="how-to-play-item">
                            <span className="how-to-play-number">1</span>
                            <div>
                                <strong>Find the mystery country</strong>
                                <p>
                                    Use the clues to identify the hidden country.
                                </p>
                            </div>
                        </div>

                        <div className="how-to-play-item">
                            <span className="how-to-play-number">2</span>
                            <div>
                                <strong>You have five guesses</strong>
                                <p>
                                    Each incorrect guess reveals another clue.
                                </p>
                            </div>
                        </div>

                        <div className="how-to-play-item">
                            <span className="how-to-play-number">3</span>
                            <div>
                                <strong>Earn points</strong>
                                <p>
                                    Fewer guesses and less time mean a higher score.
                                </p>
                            </div>
                        </div>

                        <div className="how-to-play-item">
                            <span className="how-to-play-number">4</span>
                            <div>
                                <strong>Use neighbour hints</strong>
                                <p>
                                    Reveal neighbouring countries for extra help,
                                    at a score penalty.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <div className="game-buttons">
                    <button
                        className={`game-button daily-button ${
                            dailyDisabled ? "daily-button-disabled" : ""
                        }`}
                        onClick={onPlayDaily}
                        disabled={dailyDisabled}
                    >
                        <span>{dailyButtonText}</span>
                        <small>{dailyDescription}</small>
                    </button>

                    <button
                        className="game-button unlimited-button"
                        onClick={onPlayUnlimited}
                    >
                        <span>Play Unlimited</span>
                        <small>Play as many rounds as you like</small>
                    </button>
                </div>
            </section>
        </main>
    );
}
