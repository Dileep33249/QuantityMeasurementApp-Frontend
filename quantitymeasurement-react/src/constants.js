export const STORAGE_KEY = "quantityMeasurementJwtToken";
export const USER_KEY = "quantityMeasurementUsername";
const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() || "http://localhost:8080";
export const BASE_URL = configuredApiBaseUrl.replace(/\/+$/, "");

export const unitsByMeasurementType = {
  LengthUnit: ["FEET", "INCHES", "YARD", "CENTIMETER"],
  WeightUnit: ["KILOGRAM", "GRAM", "TONNE"],
  VolumeUnit: ["LITER", "MILLILITER", "GALLON"],
  TemperatureUnit: ["CELSIUS", "FAHRENHEIT", "KELVIN"]
};

export const connectorSymbols = {
  compare: "⇄",
  convert: "→",
  add: "+",
  subtract: "−",
  multiply: "×",
  divide: "÷"
};

export const initialOperationForm = {
  operation: "",
  measurementType: "",
  thisValue: "",
  thisUnit: "",
  thatValue: "",
  thatUnit: ""
};

export const initialHistoryForm = {
  historyOperation: "COMPARE",
  historyType: "LengthUnit",
  countOperation: "COMPARE"
};
