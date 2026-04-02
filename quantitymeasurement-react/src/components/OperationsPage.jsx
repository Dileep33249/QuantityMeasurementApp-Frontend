import { connectorSymbols } from "../constants";

export default function OperationsPage({
  operationForm,
  setOperationForm,
  currentUnits,
  isConvert,
  runOperation,
  operationOutput,
  isAuthenticated
}) {
  return (
    <section>
      <header className="mb-5 flex items-start justify-between gap-5">
        <div>
          <p className="mt-2 text-[1.04rem] leading-7 text-muted">
            Select a measurement type, enter the values and units, and get the result for
            comparison, conversion, or arithmetic operations.
          </p>
          {!isAuthenticated && (
            <p className="mt-3 rounded-lg bg-brand/10 px-4 py-3 text-[0.95rem] text-brand-deep">
              💡 <strong>Tip:</strong> Sign in to save your calculation history and access it anytime!
            </p>
          )}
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
                <option value="" disabled>
                  Select operation
                </option>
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
                <option value="" disabled>
                  Select type
                </option>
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
                  onWheel={(event) => event.currentTarget.blur()}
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
                disabled={!operationForm.measurementType}
                onChange={(event) =>
                  setOperationForm((current) => ({ ...current, thisUnit: event.target.value }))
                }
              >
                <option value="" disabled>
                  {operationForm.measurementType ? "Select unit" : "Select type first"}
                </option>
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
                  onWheel={(event) => event.currentTarget.blur()}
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
                disabled={!operationForm.measurementType}
                onChange={(event) =>
                  setOperationForm((current) => ({ ...current, thatUnit: event.target.value }))
                }
              >
                <option value="" disabled>
                  {operationForm.measurementType ? "Select unit" : "Select type first"}
                </option>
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
  );
}
