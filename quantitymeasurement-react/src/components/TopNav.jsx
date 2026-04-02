export default function TopNav({ currentPage, setCurrentPage, username, logout, isAuthenticated }) {
  return (
    <nav className="glass-card mb-1.5 flex flex-wrap items-center justify-between gap-4 px-6 py-5">
      <div className="flex items-center gap-3 font-display text-[1.05rem] font-bold tracking-[0.02em]">
        <img
          className="h-[52px] w-[52px] rounded-2xl object-cover shadow-[0_10px_20px_rgba(24,34,44,0.12)]"
          src="/app-logo.png"
          alt="Quantity Measurement App logo"
        />
        <span>Quantity Measurement App</span>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3.5">
        <div className="flex gap-2.5">
          <button
            className={`nav-button ${currentPage === "operations" ? "nav-button-active" : ""}`}
            type="button"
            onClick={() => setCurrentPage("operations")}
          >
            Operations
          </button>
          <button
            className={`nav-button ${currentPage === "history" ? "nav-button-active" : ""}`}
            type="button"
            onClick={() => setCurrentPage("history")}
          >
            History
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isAuthenticated ? (
            <>
              <span className="inline-flex min-w-[118px] items-center justify-center rounded-[14px] bg-brand/10 px-4 py-2.5 text-center text-[0.95rem] font-bold text-brand-deep">
                {username}
              </span>
              <button className="nav-button" type="button" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <button
              className="nav-button"
              type="button"
              onClick={() => setCurrentPage("history")}
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
