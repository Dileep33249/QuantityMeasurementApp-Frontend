const STORAGE_KEY = "quantityMeasurementJwtToken";
const USER_KEY = "quantityMeasurementUsername";
const BASE_URL = "http://localhost:8080";

const authScreen = document.getElementById("authScreen");
const homeScreen = document.getElementById("homeScreen");
const navSignupBtn = document.getElementById("navSignupBtn");
const navLoginBtn = document.getElementById("navLoginBtn");
const navOperationsBtn = document.getElementById("navOperationsBtn");
const navHistoryBtn = document.getElementById("navHistoryBtn");
const signupPanel = document.getElementById("signupPanel");
const loginPanel = document.getElementById("loginPanel");
const authMessage = document.getElementById("authMessage");
const navWelcomeUser = document.getElementById("navWelcomeUser");
const responseViewer = document.getElementById("responseViewer");
const historyRecords = document.getElementById("historyRecords");
const operationsPage = document.getElementById("operationsPage");
const historyPage = document.getElementById("historyPage");
const connectorBadge = document.getElementById("connectorBadge");
const operationSelect = document.getElementById("operation");
const measurementTypeSelect = document.getElementById("measurementType");
const thisUnitSelect = document.getElementById("thisUnit");
const thatUnitSelect = document.getElementById("thatUnit");
const thatValueInput = document.getElementById("thatValue");
const signupPasswordInput = document.getElementById("signupPassword");
const loginPasswordInput = document.getElementById("loginPassword");
const signupGoogleBtn = document.getElementById("signupGoogleBtn");
const loginGoogleBtn = document.getElementById("loginGoogleBtn");

const unitsByMeasurementType = {
    LengthUnit: ["FEET", "INCHES", "YARD", "CENTIMETER"],
    WeightUnit: ["KILOGRAM", "GRAM", "TONNE"],
    VolumeUnit: ["LITER", "MILLILITER", "GALLON"],
    TemperatureUnit: ["CELSIUS", "FAHRENHEIT", "KELVIN"]
};

navSignupBtn.addEventListener("click", () => switchTab("signup"));
navLoginBtn.addEventListener("click", () => switchTab("login"));
navOperationsBtn.addEventListener("click", () => focusHomeSection("operations"));
navHistoryBtn.addEventListener("click", () => focusHomeSection("history"));
document.getElementById("signupBtn").addEventListener("click", () => authenticate("signup"));
document.getElementById("loginBtn").addEventListener("click", () => authenticate("login"));
document.getElementById("logoutBtn").addEventListener("click", logout);
document.getElementById("toggleSignupPassword").addEventListener("click", () => togglePassword(signupPasswordInput, document.getElementById("toggleSignupPassword")));
document.getElementById("toggleLoginPassword").addEventListener("click", () => togglePassword(loginPasswordInput, document.getElementById("toggleLoginPassword")));
signupGoogleBtn.addEventListener("click", continueWithGoogle);
loginGoogleBtn.addEventListener("click", continueWithGoogle);
document.getElementById("runOperationBtn").addEventListener("click", runOperation);
document.getElementById("historyByOperationBtn").addEventListener("click", () => runProtectedGet(`/api/v1/quantities/history/operation/${document.getElementById("historyOperation").value.trim()}`));
document.getElementById("historyByTypeBtn").addEventListener("click", () => runProtectedGet(`/api/v1/quantities/history/type/${document.getElementById("historyType").value.trim()}`));
document.getElementById("errorHistoryBtn").addEventListener("click", () => runProtectedGet("/api/v1/quantities/history/errored"));
document.getElementById("countBtn").addEventListener("click", () => runProtectedGet(`/api/v1/quantities/count/${document.getElementById("countOperation").value.trim()}`));
operationSelect.addEventListener("change", updateEndpointPreview);
measurementTypeSelect.addEventListener("change", syncUnitDropdowns);

syncUnitDropdowns();
updateEndpointPreview();
hydrateSession();

function switchTab(tab) {
    const isSignup = tab === "signup";
    navSignupBtn.classList.toggle("nav-link-active", isSignup);
    navLoginBtn.classList.toggle("nav-link-active", !isSignup);
    signupPanel.classList.toggle("hidden", !isSignup);
    loginPanel.classList.toggle("hidden", isSignup);
}

async function authenticate(mode) {
    const usernameInput = document.getElementById(mode === "signup" ? "signupUsername" : "loginUsername");
    const passwordInput = document.getElementById(mode === "signup" ? "signupPassword" : "loginPassword");

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    if (!username || !password) {
        setAuthMessage("Username and password are required.", false);
        return;
    }

    const path = mode === "signup" ? "/api/v1/auth/register" : "/api/v1/auth/login";

    try {
        const response = await fetch(makeUrl(path), {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json"
            },
            body: JSON.stringify({ username, password })
        });

        const data = await parseResponse(response);
        if (!response.ok) {
            setAuthMessage(data.message || "Authentication failed.", false);
            return;
        }

        localStorage.setItem(STORAGE_KEY, data.token);
        localStorage.setItem(USER_KEY, data.username);
        setAuthMessage(`${mode === "signup" ? "Signup" : "Login"} successful. Redirecting to home...`, true);
        showHome(data.username);
    } catch (error) {
        setAuthMessage(error.message || "Request failed.", false);
    }
}

async function runOperation() {
    await sendProtectedRequest({
        path: `/api/v1/quantities/${operationSelect.value}`,
        method: "POST",
        body: {
            thisQuantityDTO: {
                value: Number(document.getElementById("thisValue").value),
                unit: thisUnitSelect.value,
                measurementType: measurementTypeSelect.value
            },
            thatQuantityDTO: {
                value: Number(document.getElementById("thatValue").value),
                unit: thatUnitSelect.value,
                measurementType: measurementTypeSelect.value
            }
        }
    });
}

async function runProtectedGet(path) {
    await sendProtectedRequest({ path, method: "GET" });
}

async function sendProtectedRequest({ path, method, body }) {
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
        const response = await fetch(makeUrl(path), {
            method,
            headers,
            body: body ? JSON.stringify(body) : undefined
        });

        const data = await parseResponse(response);

        if (response.status === 401 || response.status === 403) {
            setAuthMessage("Session expired or token missing. Please login again.", false);
            logout();
            return;
        }

        if (path.includes("/history/") || path.includes("/count/")) {
            focusHomeSection("history");
            renderHistoryOutput(path, data);
        } else {
            focusHomeSection("operations");
            responseViewer.classList.remove("hidden");
            responseViewer.textContent = formatOutput(path, data);
        }
    } catch (error) {
        if (path.includes("/history/") || path.includes("/count/")) {
            focusHomeSection("history");
            historyRecords.classList.remove("hidden");
            historyRecords.innerHTML = `<div class="history-empty">${error.message || "Request failed."}</div>`;
        } else {
            focusHomeSection("operations");
            responseViewer.classList.remove("hidden");
            responseViewer.textContent = error.message || "Request failed.";
        }
    }
}

function updateEndpointPreview() {
    const isConvert = operationSelect.value === "convert";
    const connectorSymbols = {
        compare: "⇄",
        convert: "→",
        add: "+",
        subtract: "−",
        multiply: "×",
        divide: "÷"
    };

    connectorBadge.textContent = connectorSymbols[operationSelect.value] || "→";
    thatValueInput.disabled = isConvert;
    thatValueInput.classList.toggle("field-disabled", isConvert);
    if (isConvert) {
        thatValueInput.value = "0";
    }
}

function syncUnitDropdowns() {
    const selectedMeasurementType = measurementTypeSelect.value;
    const units = unitsByMeasurementType[selectedMeasurementType] || [];
    const previousThisUnit = thisUnitSelect.value;
    const previousThatUnit = thatUnitSelect.value;

    thisUnitSelect.innerHTML = "";
    thatUnitSelect.innerHTML = "";

    units.forEach((unit) => {
        thisUnitSelect.add(new Option(unit, unit));
        thatUnitSelect.add(new Option(unit, unit));
    });

    thisUnitSelect.value = units.includes(previousThisUnit) ? previousThisUnit : units[0];
    thatUnitSelect.value = units.includes(previousThatUnit) ? previousThatUnit : (units[1] || units[0]);
}

function hydrateSession() {
    const currentUrl = new URL(window.location.href);
    const oauthToken = currentUrl.searchParams.get("token");
    const oauthUsername = currentUrl.searchParams.get("username");

    if (oauthToken && oauthUsername) {
        localStorage.setItem(STORAGE_KEY, oauthToken);
        localStorage.setItem(USER_KEY, oauthUsername);
        setAuthMessage("Google login successful.", true);
        currentUrl.searchParams.delete("token");
        currentUrl.searchParams.delete("username");
        currentUrl.searchParams.delete("provider");
        window.history.replaceState({}, document.title, currentUrl.pathname);
        showHome(oauthUsername);
        return;
    }

    const token = localStorage.getItem(STORAGE_KEY);
    const username = localStorage.getItem(USER_KEY);
    if (token && username) {
        showHome(username);
    } else {
        showAuth();
    }
}

function showHome(username) {
    navWelcomeUser.textContent = username;
    authScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");
    responseViewer.textContent = "";
    responseViewer.classList.add("hidden");
    historyRecords.innerHTML = "";
    historyRecords.classList.add("hidden");
    focusHomeSection("operations");
}

function showAuth() {
    authScreen.classList.remove("hidden");
    homeScreen.classList.add("hidden");
}

function logout() {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(USER_KEY);
    showAuth();
    setAuthMessage("You have been logged out.", true);
}

function continueWithGoogle() {
    window.location.href = makeUrl("/oauth2/authorization/google");
}

function focusHomeSection(section) {
    const showOperations = section !== "history";
    navOperationsBtn.classList.toggle("nav-link-active", showOperations);
    navHistoryBtn.classList.toggle("nav-link-active", !showOperations);
    operationsPage.classList.toggle("hidden", !showOperations);
    historyPage.classList.toggle("hidden", showOperations);
}

function setAuthMessage(message, isSuccess) {
    authMessage.textContent = message;
    authMessage.className = `message ${isSuccess ? "message-success" : "message-error"}`;
}

function makeUrl(path) {
    return `${BASE_URL}${path}`;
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
        return `Output: ${data.operation} count is ${data.count}.`;
    }

    if (path.includes("/history/")) {
        const size = Array.isArray(data) ? data.length : 0;
        return `Output: ${size} record(s) fetched successfully.`;
    }

    if (data.error) {
        return `Output: ${data.errorMessage || "Operation failed."}`;
    }

    if (data.operation === "compare") {
        return `Output: comparison result is ${data.resultString}.`;
    }

    if (data.resultValue !== undefined && data.resultValue !== null) {
        const unit = data.resultUnit ? ` ${data.resultUnit}` : "";
        return `Output: result is ${data.resultValue}${unit}.`;
    }

    return "Output received successfully.";
}

function renderHistoryOutput(path, data) {
    if (Array.isArray(data)) {
        if (!data.length) {
            historyRecords.classList.remove("hidden");
            historyRecords.innerHTML = '<div class="history-empty">No history records found for the selected filter.</div>';
            return;
        }

        historyRecords.classList.remove("hidden");
        historyRecords.innerHTML = data.map((entry) => {
            const title = `${humanizeOperation(entry.operation)} operation`;
            const badgeClass = entry.error ? "history-badge history-badge-error" : "history-badge";
            const badgeText = entry.error ? "Error" : "Success";
            const meta = [
                buildQuantityText(entry.thisValue, entry.thisUnit, entry.thisMeasurementType, "First"),
                buildQuantityText(entry.thatValue, entry.thatUnit, entry.thatMeasurementType, "Second"),
                buildHistoryResult(entry)
            ].filter(Boolean).join("<br>");

            return `
                <div class="history-item">
                    <div class="history-item-top">
                        <div class="history-item-title">${title}</div>
                        <span class="${badgeClass}">${badgeText}</span>
                    </div>
                    <div class="history-item-meta">${meta}</div>
                    ${entry.errorMessage ? `<div class="history-item-error">${entry.errorMessage}</div>` : ""}
                </div>
            `;
        }).join("");
        return;
    }

    historyRecords.classList.remove("hidden");
    historyRecords.innerHTML = `<div class="history-empty">${formatOutput(path, data)}</div>`;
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
        return `Result: ${entry.resultValue}${entry.resultUnit ? ` ${entry.resultUnit}` : ""}${entry.resultMeasurementType ? ` (${entry.resultMeasurementType})` : ""}`;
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

function togglePassword(input, toggleButton) {
    const shouldShow = input.type === "password";
    input.type = shouldShow ? "text" : "password";
    toggleButton.textContent = shouldShow ? "Hide" : "Show";
}
