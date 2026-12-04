
import "./home.css";

export default function HomeView({
    onPlayDaily,
    onPlayUnlimited,
    onLeaderboard,
    onProfile
}) {
    return (
        <main className="home-page">
            <header className="home-header">
                <button
                    className="nav-button"
                    onClick={onLeaderboard}
                >
                    Leaderboard
                </button>

                <h1 className="logo">What Country?</h1>

                <button
                    className="nav-button"
                    onClick={onProfile}
                >
                    Profile
                </button>
            </header>

            <section className="home-content">
                <h2>How well do you know the world?</h2>

                <p>
                    Guess the mystery country using progressive clues.
                </p>

                <div className="game-buttons">
                    <button
                        className="game-button daily-button"
                        onClick={onPlayDaily}
                    >
                        <span>Play Daily</span>
                        <small>Everyone gets the same country today</small>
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
