import "./auth.css";

export default function AuthView({
    isRegistering,
    email,
    password,
    error,
    loading,
    onEmailChange,
    onPasswordChange,
    onSubmit,
    onToggleMode,
    onBack
}) {
    return (
        <main className="auth-page">
            <section className="auth-card">
                <h1>What Country?</h1>

                <h2>
                    {isRegistering
                        ? "Create your account"
                        : "Welcome back"}
                </h2>

                <p>
                    {isRegistering
                        ? "Create an account to access your profile and daily games."
                        : "Log in to continue."}
                </p>

                <form onSubmit={onSubmit}>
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
                    className="auth-back"
                    onClick={onBack}
                    type="button"
                >
                    Back to home
                </button>
            </section>
        </main>
    );
}