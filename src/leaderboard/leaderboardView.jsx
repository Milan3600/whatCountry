
import "./leaderboard.css";

export default function LeaderboardView({
    user,
    children,
    onBackToMenu,
    onHome,
    onProfile,
    onLogout
}) {
    return (
        <main className="home-page content-page">
            <header className="home-header">
                <nav className="home-nav">
                    <div className="home-nav-left">
                        <button
                            type="button"
                            className="nav-button nav-button-active"
                            onClick={onBackToMenu}
                            aria-current="page"
                        >
                            Leaderboard
                        </button>
                    </div>

                    <div className="home-nav-actions">
                        {user && (
                            <>
                                <span className="home-user-email">
                                    {user.email}
                                </span>

                                <button
                                    type="button"
                                    className="nav-button"
                                    onClick={onProfile}
                                >
                                    Profile
                                </button>

                                <button
                                    type="button"
                                    className="nav-button logout-button"
                                    onClick={onLogout}
                                >
                                    Log out
                                </button>
                            </>
                        )}
                    </div>
                </nav>
            </header>

            <section className="content-container">
                <button
                    type="button"
                    className="content-home-link"
                    onClick={onHome}
                >
                    ← Back to Home
                </button>

                {children}
            </section>
        </main>
    );
}
