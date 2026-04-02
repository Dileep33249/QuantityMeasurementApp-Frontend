export async function parseResponse(response) {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export function formatOutput(path, data) {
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

  if (data.resultString !== undefined && data.resultString !== null && data.resultString !== "") {
    const normalized = String(data.resultString).trim().toLowerCase();
    if (normalized === "true" || normalized === "false") {
      return normalized;
    }
    if (String(data.operation || "").toLowerCase() === "compare") {
      return normalized;
    }
    return `Result is ${data.resultString}.`;
  }

  if (String(data.operation || "").toLowerCase() === "compare") {
    return String(data.resultString || "").trim().toLowerCase();
  }

  if (data.resultValue !== undefined && data.resultValue !== null) {
    const unit = data.resultUnit ? ` ${data.resultUnit}` : "";
    return `Result is ${data.resultValue}${unit}.`;
  }

  return "Output received successfully.";
}

export function buildQuantityText(value, unit, type, label) {
  if (value === undefined || value === null || unit === undefined || unit === null) {
    return "";
  }

  return `${label}: ${value} ${unit}${type ? ` (${type})` : ""}`;
}

export function buildHistoryResult(entry) {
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

export function humanizeOperation(operation) {
  if (!operation) {
    return "Unknown";
  }

  const value = String(operation).toLowerCase();
  return value.charAt(0).toUpperCase() + value.slice(1);
}
