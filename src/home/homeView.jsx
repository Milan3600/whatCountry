
import "./home.css";
import gameLogo from "../assets/whatCountryLogo.png";

export default function HomeView({
    user,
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
