export default function AuthPage({
  authTab,
  setAuthTab,
  signupForm,
  setSignupForm,
  loginForm,
  setLoginForm,
  showSignupPassword,
  setShowSignupPassword,
  showLoginPassword,
  setShowLoginPassword,
  handleAuth,
  continueWithGoogle,
  authMessage,
  onBack
}) {
  return (
    <main className="relative z-10 mx-auto w-[min(1220px,calc(100%-32px))] py-7">
      <section className="grid justify-center gap-6">
        <nav className="glass-card flex flex-wrap items-center justify-between gap-4 px-6 py-5">
          <div className="flex gap-2.5">
            <button
              className={`nav-button ${authTab === "signup" ? "nav-button-active" : ""}`}
              type="button"
              onClick={() => setAuthTab("signup")}
            >
              Sign Up
            </button>
            <button
              className={`nav-button ${authTab === "login" ? "nav-button-active" : ""}`}
              type="button"
              onClick={() => setAuthTab("login")}
            >
              Login
            </button>
          </div>
          <button className="nav-button" type="button" onClick={onBack}>
            Back to Operations
          </button>
        </nav>

        <div className="glass-card w-[min(520px,100vw-32px)] p-7">
          {authTab === "signup" ? (
            <section className="flex flex-col gap-3.5">
              <h2 className="font-display text-3xl text-slate-950">Create Account</h2>
              <p className="mb-1 text-muted">Create a new account.</p>

              <label className="flex flex-col gap-2">
                <span className="text-sm font-semibold text-muted">Username</span>
                <input
                  className="field-shell"
                  type="text"
                  placeholder="Username"
                  value={signupForm.username}
                  onChange={(event) =>
                    setSignupForm((current) => ({ ...current, username: event.target.value }))
                  }
                />
              </label>

              <label className="flex flex-col gap-2">
                <span className="text-sm font-semibold text-muted">Password</span>
                <div className="grid grid-cols-[1fr_auto] items-center gap-2.5">
                  <input
                    className="field-shell"
                    type={showSignupPassword ? "text" : "password"}
                    placeholder="Password"
                    value={signupForm.password}
                    onChange={(event) =>
                      setSignupForm((current) => ({ ...current, password: event.target.value }))
                    }
                  />
                  <button
                    className="password-toggle"
                    type="button"
                    onClick={() => setShowSignupPassword((current) => !current)}
                  >
                    {showSignupPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </label>

              <div className="pt-1">
                <button className="primary-button w-full" type="button" onClick={() => handleAuth("signup")}>
                  Create Account
                </button>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <div className="h-px flex-1 bg-black/10"></div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-muted">or</span>
                <div className="h-px flex-1 bg-black/10"></div>
              </div>

              <button
                className="nav-button flex w-full items-center justify-center gap-2.5 bg-white/90"
                type="button"
                onClick={continueWithGoogle}
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-red-50 text-[0.95rem] font-extrabold text-red-600 shadow-sm">
                  G
                </span>
                <span>Continue with Google</span>
              </button>
            </section>
          ) : (
            <section className="flex flex-col gap-3.5">
              <h2 className="font-display text-3xl text-slate-950">Welcome Back</h2>
              <p className="mb-1 text-muted">Login with an existing account.</p>

              <label className="flex flex-col gap-2">
                <span className="text-sm font-semibold text-muted">Username</span>
                <input
                  className="field-shell"
                  type="text"
                  placeholder="Username"
                  value={loginForm.username}
                  onChange={(event) =>
                    setLoginForm((current) => ({ ...current, username: event.target.value }))
                  }
                />
              </label>

              <label className="flex flex-col gap-2">
                <span className="text-sm font-semibold text-muted">Password</span>
                <div className="grid grid-cols-[1fr_auto] items-center gap-2.5">
                  <input
                    className="field-shell"
                    type={showLoginPassword ? "text" : "password"}
                    placeholder="Password"
                    value={loginForm.password}
                    onChange={(event) =>
                      setLoginForm((current) => ({ ...current, password: event.target.value }))
                    }
                  />
                  <button
                    className="password-toggle"
                    type="button"
                    onClick={() => setShowLoginPassword((current) => !current)}
                  >
                    {showLoginPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </label>

              <div className="pt-1">
                <button className="primary-button w-full" type="button" onClick={() => handleAuth("login")}>
                  Login
                </button>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <div className="h-px flex-1 bg-black/10"></div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-muted">or</span>
                <div className="h-px flex-1 bg-black/10"></div>
              </div>

              <button
                className="nav-button flex w-full items-center justify-center gap-2.5 bg-white/90"
                type="button"
                onClick={continueWithGoogle}
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-red-50 text-[0.95rem] font-extrabold text-red-600 shadow-sm">
                  G
                </span>
                <span>Continue with Google</span>
              </button>
            </section>
          )}

          {authMessage.text ? (
            <div
              className={`mt-5 rounded-2xl px-4 py-3.5 font-semibold ${
                authMessage.type === "success"
                  ? "bg-brand/10 text-brand-deep"
                  : "bg-red-200/60 text-danger"
              }`}
            >
              {authMessage.text}
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}
