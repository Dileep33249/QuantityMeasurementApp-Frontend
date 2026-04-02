import { buildHistoryResult, buildQuantityText, humanizeOperation } from "../utils";

export default function HistoryPage({
  historyForm,
  setHistoryForm,
  runHistoryRequest,
  historyRecords,
  historyEmptyMessage
}) {
  return (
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
  );
}
