export const STORAGE_KEY = "quantityMeasurementJwtToken";
export const USER_KEY = "quantityMeasurementUsername";
export const BASE_URL = "http://localhost:8082";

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
