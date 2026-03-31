import { useEffect, useState } from "react";

const STORAGE_KEY = "quantityMeasurementJwtToken";
const USER_KEY = "quantityMeasurementUsername";
const BASE_URL = "http://localhost:8080";

const unitsByMeasurementType = {
  LengthUnit: ["FEET", "INCHES", "YARD", "CENTIMETER"],
  WeightUnit: ["KILOGRAM", "GRAM", "TONNE"],
  VolumeUnit: ["LITER", "MILLILITER", "GALLON"],
  TemperatureUnit: ["CELSIUS", "FAHRENHEIT", "KELVIN"]
};

const connectorSymbols = {
  compare: "⇄",
  convert: "→",
  add: "+",
  subtract: "−",
  multiply: "×",
  divide: "÷"
};

const initialOperationForm = {
  operation: "compare",
  measurementType: "LengthUnit",
  thisValue: "1",
  thisUnit: "FEET",
  thatValue: "12",
  thatUnit: "INCHES"
};

const initialHistoryForm = {
  historyOperation: "COMPARE",
  historyType: "LengthUnit",
  countOperation: "COMPARE"
};

function App() {
  const [authTab, setAuthTab] = useState("signup");
  const [signupForm, setSignupForm] = useState({ username: "", password: "" });
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [authMessage, setAuthMessage] = useState({ text: "", type: "" });
  const [username, setUsername] = useState("");
  const [currentPage, setCurrentPage] = useState("operations");
  const [operationForm, setOperationForm] = useState(initialOperationForm);
  const [historyForm, setHistoryForm] = useState(initialHistoryForm);
  const [operationOutput, setOperationOutput] = useState("");
  const [historyRecords, setHistoryRecords] = useState([]);
  const [historyEmptyMessage, setHistoryEmptyMessage] = useState("");

  const isAuthenticated = Boolean(username && localStorage.getItem(STORAGE_KEY));
  const currentUnits = unitsByMeasurementType[operationForm.measurementType] || [];
  const isConvert = operationForm.operation === "convert";

  useEffect(() => {
    const currentUrl = new URL(window.location.href);
    const oauthToken = currentUrl.searchParams.get("token");
    const oauthUsername = currentUrl.searchParams.get("username");

    if (oauthToken && oauthUsername) {
      localStorage.setItem(STORAGE_KEY, oauthToken);
      localStorage.setItem(USER_KEY, oauthUsername);
      setUsername(oauthUsername);
      setAuthMessage({ text: "Google login successful.", type: "success" });
      currentUrl.searchParams.delete("token");
      currentUrl.searchParams.delete("username");
      currentUrl.searchParams.delete("provider");
      window.history.replaceState({}, document.title, currentUrl.pathname);
      return;
    }

    const savedToken = localStorage.getItem(STORAGE_KEY);
    const savedUser = localStorage.getItem(USER_KEY);

    if (savedToken && savedUser) {
      setUsername(savedUser);
    }
  }, []);

  useEffect(() => {
    const units = unitsByMeasurementType[operationForm.measurementType] || [];
    setOperationForm((current) => ({
      ...current,
      thisUnit: units.includes(current.thisUnit) ? current.thisUnit : units[0] || "",
      thatUnit: units.includes(current.thatUnit) ? current.thatUnit : units[1] || units[0] || ""
    }));
  }, [operationForm.measurementType]);

  useEffect(() => {
    if (isConvert) {
      setOperationForm((current) => ({ ...current, thatValue: "0" }));
    }
  }, [isConvert]);

  const handleAuth = async (mode) => {
    const form = mode === "signup" ? signupForm : loginForm;
    const usernameValue = form.username.trim();
    const passwordValue = form.password;

    if (!usernameValue || !passwordValue) {
      setAuthMessage({ text: "Username and password are required.", type: "error" });
      return;
    }

    const path = mode === "signup" ? "/api/v1/auth/register" : "/api/v1/auth/login";

    try {
      const response = await fetch(`${BASE_URL}${path}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          username: usernameValue,
          password: passwordValue
        })
      });

      const data = await parseResponse(response);
      if (!response.ok) {
        setAuthMessage({ text: data.message || "Authentication failed.", type: "error" });
        return;
      }

      localStorage.setItem(STORAGE_KEY, data.token);
      localStorage.setItem(USER_KEY, data.username);
      setUsername(data.username);
      setAuthMessage({
        text: `${mode === "signup" ? "Signup" : "Login"} successful.`,
        type: "success"
      });
      setCurrentPage("operations");
      setOperationOutput("");
      setHistoryRecords([]);
      setHistoryEmptyMessage("");
    } catch (error) {
      setAuthMessage({ text: error.message || "Request failed.", type: "error" });
    }
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(USER_KEY);
    setUsername("");
    setCurrentPage("operations");
    setOperationOutput("");
    setHistoryRecords([]);
    setHistoryEmptyMessage("");
    setAuthMessage({ text: "You have been logged out.", type: "success" });
  };

  const sendProtectedRequest = async ({ path, method, body }) => {
    const token = localStorage.getItem(STORAGE_KEY);
    if (!token) {
      logout();
      return;
    }

    const headers = {
      Accept: "application/json",
      Authorization: `Bearer ${token}`
    };

    if (body) {
      headers["Content-Type"] = "application/json";
    }

    try {
      const response = await fetch(`${BASE_URL}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
      });

      const data = await parseResponse(response);

      if (response.status === 401 || response.status === 403) {
        setAuthMessage({ text: "Session expired or token missing. Please login again.", type: "error" });
        logout();
        return;
      }

      if (path.includes("/history/") || path.includes("/count/")) {
        setCurrentPage("history");
        renderHistoryOutput(path, data);
      } else {
        setCurrentPage("operations");
        setOperationOutput(formatOutput(path, data));
      }
    } catch (error) {
      if (path.includes("/history/") || path.includes("/count/")) {
        setCurrentPage("history");
        setHistoryRecords([]);
        setHistoryEmptyMessage(error.message || "Request failed.");
      } else {
        setCurrentPage("operations");
        setOperationOutput(error.message || "Request failed.");
      }
    }
  };

  const runOperation = async () => {
    await sendProtectedRequest({
      path: `/api/v1/quantities/${operationForm.operation}`,
      method: "POST",
      body: {
        thisQuantityDTO: {
          value: Number(operationForm.thisValue),
          unit: operationForm.thisUnit,
          measurementType: operationForm.measurementType
        },
        thatQuantityDTO: {
          value: Number(operationForm.thatValue),
          unit: operationForm.thatUnit,
          measurementType: operationForm.measurementType
        }
      }
    });
  };

  const runHistoryRequest = async (type) => {
    if (type === "operation") {
      await sendProtectedRequest({
        path: `/api/v1/quantities/history/operation/${historyForm.historyOperation}`,
        method: "GET"
      });
      return;
    }

    if (type === "type") {
      await sendProtectedRequest({
        path: `/api/v1/quantities/history/type/${historyForm.historyType}`,
        method: "GET"
      });
      return;
    }

    if (type === "error") {
      await sendProtectedRequest({
        path: "/api/v1/quantities/history/errored",
        method: "GET"
      });
      return;
    }

    await sendProtectedRequest({
      path: `/api/v1/quantities/count/${historyForm.countOperation}`,
      method: "GET"
    });
  };

  const renderHistoryOutput = (path, data) => {
    if (Array.isArray(data)) {
      if (!data.length) {
        setHistoryRecords([]);
        setHistoryEmptyMessage("No history records found for the selected filter.");
        return;
      }

      setHistoryEmptyMessage("");
      setHistoryRecords(data);
      return;
    }

    setHistoryRecords([]);
    setHistoryEmptyMessage(formatOutput(path, data));
  };

  const continueWithGoogle = () => {
    window.location.href = `${BASE_URL}/oauth2/authorization/google`;
  };

  const googleButtonContent = (
    <>
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-red-50 text-[0.95rem] font-extrabold text-red-600 shadow-sm">
        G
      </span>
      <span>Continue with Google</span>
    </>
  );

  return (
    <>
      <div className="pointer-events-none fixed -left-20 -top-28 z-0 h-80 w-80 rounded-full bg-accent/20 blur-3xl"></div>
      <div className="pointer-events-none fixed -bottom-28 -right-28 z-0 h-80 w-80 rounded-full bg-brand/20 blur-3xl"></div>

      {!isAuthenticated ? (
        <main className="relative z-10 mx-auto w-[min(1220px,calc(100%-32px))] py-7">
          <section className="grid justify-center gap-6">
            <nav className="glass-card flex items-center justify-between gap-4 px-6 py-5">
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
                    {googleButtonContent}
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
                    {googleButtonContent}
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
      ) : (
        <main className="relative z-10 mx-auto w-[min(1220px,calc(100%-32px))] py-7">
          <nav className="glass-card mb-1.5 flex flex-wrap items-center justify-between gap-4 px-6 py-5">
            <div className="flex items-center gap-3 font-display text-[1.05rem] font-bold tracking-[0.02em]">
              <img className="h-[52px] w-[52px] rounded-2xl object-cover shadow-[0_10px_20px_rgba(24,34,44,0.12)]" src="/app-logo.png" alt="Quantity Measurement App logo" />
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
                <span className="inline-flex min-w-[118px] items-center justify-center rounded-[14px] bg-brand/10 px-4 py-2.5 text-center text-[0.95rem] font-bold text-brand-deep">
                  {username}
                </span>
                <button className="nav-button" type="button" onClick={logout}>
                  Logout
                </button>
              </div>
            </div>
          </nav>

          {currentPage === "operations" ? (
            <section>
              <header className="mb-5 flex items-start justify-between gap-5">
                <div>
                  <p className="mt-2 text-[1.04rem] leading-7 text-muted">
                    Select a measurement type, enter the values and units, and get the result for
                    comparison, conversion, or arithmetic operations.
                  </p>
                </div>
              </header>

              <section className="grid grid-cols-12 gap-5">
                <article className="glass-card col-span-12 p-7">
                  <div className="mb-[18px]">
                    <h3 className="font-display text-2xl">Operation</h3>
                    <p className="mt-2 text-muted">
                      Trigger compare, convert, arithmetic, and unit calculations from one place.
                    </p>
                  </div>

                  <div className="grid gap-3.5 md:grid-cols-3">
                    <label className="flex flex-col gap-2">
                      <span className="text-sm font-semibold text-muted">Operation</span>
                      <select
                        className="field-shell"
                        value={operationForm.operation}
                        onChange={(event) =>
                          setOperationForm((current) => ({ ...current, operation: event.target.value }))
                        }
                      >
                        <option value="compare">Compare</option>
                        <option value="convert">Convert</option>
                        <option value="add">Add</option>
                        <option value="subtract">Subtract</option>
                        <option value="multiply">Multiply</option>
                        <option value="divide">Divide</option>
                      </select>
                    </label>

                    <label className="flex flex-col gap-2">
                      <span className="text-sm font-semibold text-muted">Measurement Type</span>
                      <select
                        className="field-shell"
                        value={operationForm.measurementType}
                        onChange={(event) =>
                          setOperationForm((current) => ({
                            ...current,
                            measurementType: event.target.value
                          }))
                        }
                      >
                        <option value="LengthUnit">LengthUnit</option>
                        <option value="WeightUnit">WeightUnit</option>
                        <option value="VolumeUnit">VolumeUnit</option>
                        <option value="TemperatureUnit">TemperatureUnit</option>
                      </select>
                    </label>
                  </div>

                  <div className="mt-[18px] grid items-center gap-3.5 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
                    <div className="rounded-[22px] border border-black/10 bg-white/60 p-[18px]">
                      <h4 className="mb-3.5 font-display text-xl">First Quantity</h4>
                      <label className="mb-3.5 flex flex-col gap-2">
                        <span className="text-sm font-semibold text-muted">Value</span>
                        <input
                          className="field-shell"
                          type="number"
                          step="0.01"
                          value={operationForm.thisValue}
                          onChange={(event) =>
                            setOperationForm((current) => ({ ...current, thisValue: event.target.value }))
                          }
                        />
                      </label>
                      <label className="flex flex-col gap-2">
                        <span className="text-sm font-semibold text-muted">Unit</span>
                        <select
                          className="field-shell"
                          value={operationForm.thisUnit}
                          onChange={(event) =>
                            setOperationForm((current) => ({ ...current, thisUnit: event.target.value }))
                          }
                        >
                          {currentUnits.map((unit) => (
                            <option key={unit} value={unit}>
                              {unit}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="flex items-center justify-center">
                      <span className="inline-flex h-16 min-w-16 items-center justify-center rounded-full border border-brand/20 bg-gradient-to-br from-brand/15 to-accent/25 font-display text-[1.1rem] font-bold tracking-[0.04em] text-brand-deep">
                        {connectorSymbols[operationForm.operation] || "→"}
                      </span>
                    </div>

                    <div className="rounded-[22px] border border-black/10 bg-accent-soft p-[18px]">
                      <h4 className="mb-3.5 font-display text-xl">Second Quantity</h4>
                      <label className="mb-3.5 flex flex-col gap-2">
                        <span className="text-sm font-semibold text-muted">Value</span>
                        <input
                          className={`field-shell ${isConvert ? "opacity-60" : ""}`}
                          type="number"
                          step="0.01"
                          value={operationForm.thatValue}
                          disabled={isConvert}
                          onChange={(event) =>
                            setOperationForm((current) => ({ ...current, thatValue: event.target.value }))
                          }
                        />
                      </label>
                      <label className="flex flex-col gap-2">
                        <span className="text-sm font-semibold text-muted">Target Unit</span>
                        <select
                          className="field-shell"
                          value={operationForm.thatUnit}
                          onChange={(event) =>
                            setOperationForm((current) => ({ ...current, thatUnit: event.target.value }))
                          }
                        >
                          {currentUnits.map((unit) => (
                            <option key={unit} value={unit}>
                              {unit}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>

                  <div className="mt-[18px] grid justify-center">
                    <button className="primary-button min-w-[180px] max-w-[260px]" type="button" onClick={runOperation}>
                      Run Operation
                    </button>
                  </div>
                </article>

                <article className="glass-card col-span-12 p-7">
                  <div className="mb-[18px]">
                    <h3 className="font-display text-2xl">Output</h3>
                  </div>
                  {operationOutput ? (
                    <div className="flex min-h-[88px] items-center overflow-auto rounded-[22px] border border-black/10 bg-gradient-to-br from-[#fff8ef] to-[#f6ede2] px-6 py-[22px] text-[1.02rem] font-semibold leading-7 text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]">
                      {operationOutput}
                    </div>
                  ) : null}
                </article>
              </section>
            </section>
          ) : (
            <section>
              <header className="mb-5 flex items-start justify-between gap-5">
                <div>
                  <p className="mt-2 text-[1.04rem] leading-7 text-muted">
                    Browse saved quantity operations, type-based records, errors, and operation counts
                    from your secured history.
                  </p>
                </div>
              </header>

              <section className="grid grid-cols-12 gap-5">
                <article className="glass-card col-span-12 p-7">
                  <div className="mb-[18px]">
                    <h3 className="font-display text-2xl">History Filters</h3>
                    <p className="mt-2 text-muted">
                      Fetch records by operation, measurement type, errors, or successful count.
                    </p>
                  </div>

                  <div className="grid gap-3.5 md:grid-cols-3">
                    <label className="flex flex-col gap-2">
                      <span className="text-sm font-semibold text-muted">History by Operation</span>
                      <select
                        className="field-shell"
                        value={historyForm.historyOperation}
                        onChange={(event) =>
                          setHistoryForm((current) => ({
                            ...current,
                            historyOperation: event.target.value
                          }))
                        }
                      >
                        <option value="COMPARE">COMPARE</option>
                        <option value="CONVERT">CONVERT</option>
                        <option value="ADD">ADD</option>
                        <option value="SUBTRACT">SUBTRACT</option>
                        <option value="MULTIPLY">MULTIPLY</option>
                        <option value="DIVIDE">DIVIDE</option>
                      </select>
                    </label>

                    <label className="flex flex-col gap-2">
                      <span className="text-sm font-semibold text-muted">History by Type</span>
                      <select
                        className="field-shell"
                        value={historyForm.historyType}
                        onChange={(event) =>
                          setHistoryForm((current) => ({ ...current, historyType: event.target.value }))
                        }
                      >
                        <option value="LengthUnit">LengthUnit</option>
                        <option value="WeightUnit">WeightUnit</option>
                        <option value="VolumeUnit">VolumeUnit</option>
                        <option value="TemperatureUnit">TemperatureUnit</option>
                      </select>
                    </label>

                    <label className="flex flex-col gap-2">
                      <span className="text-sm font-semibold text-muted">Count Operation</span>
                      <select
                        className="field-shell"
                        value={historyForm.countOperation}
                        onChange={(event) =>
                          setHistoryForm((current) => ({
                            ...current,
                            countOperation: event.target.value
                          }))
                        }
                      >
                        <option value="COMPARE">COMPARE</option>
                        <option value="CONVERT">CONVERT</option>
                        <option value="ADD">ADD</option>
                        <option value="SUBTRACT">SUBTRACT</option>
                        <option value="MULTIPLY">MULTIPLY</option>
                        <option value="DIVIDE">DIVIDE</option>
                      </select>
                    </label>
                  </div>

                  <div className="mt-[18px] grid gap-3.5 md:grid-cols-2 xl:grid-cols-4">
                    <button className="secondary-button" type="button" onClick={() => runHistoryRequest("operation")}>
                      Get Operation History
                    </button>
                    <button className="secondary-button" type="button" onClick={() => runHistoryRequest("type")}>
                      Get Type History
                    </button>
                    <button className="secondary-button" type="button" onClick={() => runHistoryRequest("error")}>
                      Get Error History
                    </button>
                    <button className="secondary-button" type="button" onClick={() => runHistoryRequest("count")}>
                      Get Count
                    </button>
                  </div>
                </article>

                <article className="glass-card col-span-12 p-7">
                  <div className="mb-[18px]">
                    <h3 className="font-display text-2xl">History Records</h3>
                  </div>

                  {historyRecords.length ? (
                    <div className="grid gap-3.5">
                      {historyRecords.map((entry, index) => (
                        <div
                          className="rounded-[22px] border border-black/10 bg-white/70 px-5 py-[18px]"
                          key={`${entry.operation}-${index}`}
                        >
                          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-3">
                            <div className="font-display text-base font-bold">
                              {humanizeOperation(entry.operation)} operation
                            </div>
                            <span
                              className={`inline-flex items-center justify-center rounded-full px-3 py-[7px] text-[0.82rem] font-extrabold ${
                                entry.error ? "bg-red-200/70 text-danger" : "bg-brand/10 text-brand-deep"
                              }`}
                            >
                              {entry.error ? "Error" : "Success"}
                            </span>
                          </div>

                          <div
                            className="text-[0.92rem] leading-[1.65] text-muted"
                            dangerouslySetInnerHTML={{
                              __html: [
                                buildQuantityText(entry.thisValue, entry.thisUnit, entry.thisMeasurementType, "First"),
                                buildQuantityText(entry.thatValue, entry.thatUnit, entry.thatMeasurementType, "Second"),
                                buildHistoryResult(entry)
                              ]
                                .filter(Boolean)
                                .join("<br>")
                            }}
                          />

                          {entry.errorMessage ? (
                            <div className="mt-2.5 font-bold text-danger">{entry.errorMessage}</div>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ) : historyEmptyMessage ? (
                    <div className="rounded-[22px] bg-white/70 px-6 py-[22px] font-semibold text-muted">
                      {historyEmptyMessage}
                    </div>
                  ) : null}
                </article>
              </section>
            </section>
          )}
        </main>
      )}
    </>
  );
}

async function parseResponse(response) {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function formatOutput(path, data) {
  if (typeof data === "string") {
    return data || "No output available.";
  }

  if (path.includes("/count/")) {
    return `${data.operation} count is ${data.count}.`;
  }

  if (path.includes("/history/")) {
    const size = Array.isArray(data) ? data.length : 0;
    return `${size} record(s) fetched successfully.`;
  }

  if (data.error) {
    return data.errorMessage || "Operation failed.";
  }

  if (data.operation === "compare") {
    return `Comparison result is ${data.resultString}.`;
  }

  if (data.resultValue !== undefined && data.resultValue !== null) {
    const unit = data.resultUnit ? ` ${data.resultUnit}` : "";
    return `Result is ${data.resultValue}${unit}.`;
  }

  return "Output received successfully.";
}

function buildQuantityText(value, unit, type, label) {
  if (value === undefined || value === null || unit === undefined || unit === null) {
    return "";
  }

  return `${label}: ${value} ${unit}${type ? ` (${type})` : ""}`;
}

function buildHistoryResult(entry) {
  if (entry.resultString) {
    return `Result: ${entry.resultString}`;
  }

  if (entry.resultValue !== undefined && entry.resultValue !== null) {
    return `Result: ${entry.resultValue}${entry.resultUnit ? ` ${entry.resultUnit}` : ""}${
      entry.resultMeasurementType ? ` (${entry.resultMeasurementType})` : ""
    }`;
  }

  return "";
}

function humanizeOperation(operation) {
  if (!operation) {
    return "Unknown";
  }

  const value = String(operation).toLowerCase();
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default App;
