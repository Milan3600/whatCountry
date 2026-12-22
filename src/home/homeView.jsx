
import "./home.css";
import "./firebaseWarning.css";

import gameLogo from "../assets/whatCountryLogo.png";

import NotificationView from "./notificationView.jsx";

export default function HomeView({
    user,
    notification,
    onDismissNotification,
    dailyButtonText,
    dailyDescription,
    dailyDisabled,
    firebaseConnectionUnavailable,
    onPlayDaily,
    onPlayUnlimited,
    onLeaderboard,
    onProfile,
    onLogin,
    onLogout
}) {
    return (
        <main className="home-page">
            <NotificationView
                notification={notification}
                onDismissNotification={onDismissNotification}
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
                    <div className="daily-button-container">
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
                    </div>

                    <div className="unlimited-button-container">
                        <button
                            className={`game-button unlimited-button ${
                                firebaseConnectionUnavailable
                                    ? "unlimited-button-warning"
                                    : ""
                            }`}
                            onClick={onPlayUnlimited}
                        >
                            {firebaseConnectionUnavailable && (
                                <span
                                    className="firebase-warning-indicator firebase-warning-home"
                                    role="note"
                                    tabIndex={0}
                                    aria-label="Saving unavailable. Firebase is unavailable. Your game can still be played, but your statistics may not be saved."
                                >
                                    <span
                                        className="firebase-warning-cone"
                                        aria-hidden="true"
                                    />

                                    <span>Saving unavailable</span>

                                    <span className="firebase-warning-tooltip">
                                        Saving is unavailable. Your game can
                                        still be played, but your statistics may
                                        not be saved.
                                    </span>
                                </span>
                            )}

                            <span>Play Unlimited</span>

                            <small>
                                Play as many rounds as you like
                                <span
                                    className="info-tooltip"
                                    tabIndex={0}
                                    role="note"
                                    aria-label="Refreshing starts a new round. Unfinished progress is not saved."
                                >
                                    (i)
                                    <span className="info-tooltip-text">
                                        Refreshing starts a new round.
                                        Unfinished progress is not saved.
                                    </span>
                                </span>
                            </small>
                        </button>
                    </div>
                </div>
            </section>
        </main>
    );
}
