
import "../home/home.css";
import "../leaderboard/leaderboard.css";
import "./auth.css";

export default function AuthView({
    isRegistering,
    displayName,
    email,
    password,
    error,
    loading,
    onDisplayNameChange,
    onEmailChange,
    onPasswordChange,
    onSubmit,
    onToggleMode,
    onBack
}) {
    return (
        <main className="home-page leaderboard-page auth-page">
            <section className="leaderboard-content auth-content">
                <section className="leaderboard-panel auth-card">
                    <h1>What Country?</h1>

                    <h2>
                        {isRegistering
                            ? "Create your account"
                            : "Welcome back"}
                    </h2>

                    <p className="auth-description">
                        {isRegistering
                            ? "Create an account to access your profile and daily games."
                            : "Log in to continue."}
                    </p>

                    <form className="auth-form" onSubmit={onSubmit}>
                        {isRegistering && (
                            <>
                                <label htmlFor="displayName">
                                    Display name
                                </label>

                                <input
                                    id="displayName"
                                    type="text"
                                    value={displayName}
                                    onChange={(event) =>
                                        onDisplayNameChange(event.target.value)
                                    }
                                    required
                                    minLength={3}
                                    maxLength={20}
                                    pattern="[a-zA-Z0-9_]+"
                                    title="Use 3–20 letters, numbers or underscores."
                                    autoComplete="nickname"
                                />
                            </>
                        )}

                        <label htmlFor="email">Email</label>

                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(event) =>
                                onEmailChange(event.target.value)
                            }
                            required
                            autoComplete="email"
                        />

                        <label htmlFor="password">Password</label>

                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(event) =>
                                onPasswordChange(event.target.value)
                            }
                            required
                            minLength={6}
                            autoComplete={
                                isRegistering
                                    ? "new-password"
                                    : "current-password"
                            }
                        />

                        {error && (
                            <p className="auth-error">
                                {error}
                            </p>
                        )}

                        <button
                            className="auth-submit"
                            type="submit"
                            disabled={loading}
                        >
                            {loading
                                ? "Please wait..."
                                : isRegistering
                                    ? "Create account"
                                    : "Log in"}
                        </button>
                    </form>

                    <button
                        className="auth-switch"
                        onClick={onToggleMode}
                        type="button"
                    >
                        {isRegistering
                            ? "Already have an account? Log in"
                            : "New here? Create an account"}
                    </button>

                    <button
                        className="leaderboard-home-link auth-back"
                        onClick={onBack}
                        type="button"
                    >
                        ← Back to Home
                    </button>
                </section>
            </section>
        </main>
    );
}
