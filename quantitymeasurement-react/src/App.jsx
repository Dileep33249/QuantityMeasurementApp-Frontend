import { useEffect, useState } from "react";
import AuthPage from "./components/AuthPage";
import TopNav from "./components/TopNav";
import OperationsPage from "./components/OperationsPage";
import HistoryPage from "./components/HistoryPage";
import {
  BASE_URL,
  initialHistoryForm,
  initialOperationForm,
  STORAGE_KEY,
  unitsByMeasurementType,
  USER_KEY
} from "./constants";
import { formatOutput, parseResponse } from "./utils";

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
      thisUnit: current.thisUnit && units.includes(current.thisUnit) ? current.thisUnit : "",
      thatUnit: current.thatUnit && units.includes(current.thatUnit) ? current.thatUnit : ""
    }));
  }, [operationForm.measurementType]);

  useEffect(() => {
    if (isConvert) {
      setOperationForm((current) => ({ ...current, thatValue: "0" }));
    }
  }, [isConvert]);

  const resetWorkspace = () => {
    setHistoryRecords([]);
    setHistoryEmptyMessage("");
  };

  const handleSetCurrentPage = (page) => {
    if (!isAuthenticated && page === "history") {
      setAuthMessage({ text: "You must be logged in to view history.", type: "error" });
      setCurrentPage("history");
      return;
    }
    setCurrentPage(page);
  };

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
      resetWorkspace();
    } catch (error) {
      setAuthMessage({ text: error.message || "Request failed.", type: "error" });
    }
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(USER_KEY);
    setUsername("");
    resetWorkspace();
    setAuthMessage({ text: "You have been logged out.", type: "success" });
  };

  const continueWithGoogle = () => {
    window.location.href = `${BASE_URL}/oauth2/authorization/google`;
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
    if (!operationForm.operation || !operationForm.measurementType) {
      setOperationOutput("Please select an operation and measurement type.");
      return;
    }
    if (!operationForm.thisUnit || !operationForm.thisValue) {
      setOperationOutput("Please enter the first quantity value and unit.");
      return;
    }
    if (!isConvert && (!operationForm.thatUnit || !operationForm.thatValue)) {
      setOperationOutput("Please enter the second quantity value and unit.");
      return;
    }

    const path = `/api/v1/quantities/${operationForm.operation}`;
    const body = {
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
    };

    if (isAuthenticated) {
      await sendProtectedRequest({ path, method: "POST", body });
    } else {
      try {
        const response = await fetch(`${BASE_URL}${path}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify(body)
        });
        const data = await parseResponse(response);
        setOperationOutput(formatOutput(path, data));
      } catch (error) {
        setOperationOutput(error.message || "Request failed.");
      }
    }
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

  return (
    <>
      <div className="pointer-events-none fixed -left-20 -top-28 z-0 h-80 w-80 rounded-full bg-accent/20 blur-3xl"></div>
      <div className="pointer-events-none fixed -bottom-28 -right-28 z-0 h-80 w-80 rounded-full bg-brand/20 blur-3xl"></div>

      {!isAuthenticated && currentPage === "history" ? (
        <AuthPage
          authTab={authTab}
          setAuthTab={setAuthTab}
          signupForm={signupForm}
          setSignupForm={setSignupForm}
          loginForm={loginForm}
          setLoginForm={setLoginForm}
          showSignupPassword={showSignupPassword}
          setShowSignupPassword={setShowSignupPassword}
          showLoginPassword={showLoginPassword}
          setShowLoginPassword={setShowLoginPassword}
          handleAuth={handleAuth}
          continueWithGoogle={continueWithGoogle}
          authMessage={authMessage}
          onBack={() => setCurrentPage("operations")}
        />
      ) : (
        <main className="relative z-10 mx-auto w-[min(1220px,calc(100%-32px))] py-7">
          <TopNav
            currentPage={currentPage}
            setCurrentPage={handleSetCurrentPage}
            username={username}
            logout={logout}
            isAuthenticated={isAuthenticated}
          />

          {currentPage === "operations" ? (
            <OperationsPage
              operationForm={operationForm}
              setOperationForm={setOperationForm}
              currentUnits={currentUnits}
              isConvert={isConvert}
              runOperation={runOperation}
              operationOutput={operationOutput}
              isAuthenticated={isAuthenticated}
            />
          ) : isAuthenticated ? (
            <HistoryPage
              historyForm={historyForm}
              setHistoryForm={setHistoryForm}
              runHistoryRequest={runHistoryRequest}
              historyRecords={historyRecords}
              historyEmptyMessage={historyEmptyMessage}
            />
          ) : (
            <AuthPage
              authTab={authTab}
              setAuthTab={setAuthTab}
              signupForm={signupForm}
              setSignupForm={setSignupForm}
              loginForm={loginForm}
              setLoginForm={setLoginForm}
              showSignupPassword={showSignupPassword}
              setShowSignupPassword={setShowSignupPassword}
              showLoginPassword={showLoginPassword}
              setShowLoginPassword={setShowLoginPassword}
              handleAuth={handleAuth}
              continueWithGoogle={continueWithGoogle}
              authMessage={authMessage}
              onBack={() => setCurrentPage("operations")}
            />
          )}
        </main>
      )}
    </>
  );
}

export default App;
