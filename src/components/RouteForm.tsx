import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Plus } from "lucide-react";
import {
  CABIN_OPTIONS,
  validateRoute,
  validateTargetPrice,
} from "../lib/configDraft";
import type { Cabin, RouteConfig, TripType } from "../types";
import { SidePanel } from "./SidePanel";
import { useI18n } from "../i18n";
import { cabinLabel } from "../lib/format";

interface RouteFormProps {
  open: boolean;
  onClose: () => void;
  onAdd: (route: RouteConfig) => void;
  routes: RouteConfig[];
  defaultCurrency: string;
}

interface FormState {
  id: string;
  label: string;
  origin: string;
  destination: string;
  tripType: TripType;
  departureDate: string;
  returnDate: string;
  passengers: string;
  cabin: Cabin;
  currency: string;
  targetPrice: string;
  enabled: boolean;
}

function initialState(currency: string): FormState {
  return {
    id: "",
    label: "",
    origin: "",
    destination: "",
    tripType: "round_trip",
    departureDate: "",
    returnDate: "",
    passengers: "1",
    cabin: "ECONOMY",
    currency: currency || "USD",
    targetPrice: "",
    enabled: true,
  };
}

function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="font-mono text-[9px] uppercase tracking-[0.12em] text-terminal/65"
      >
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {hint ? (
        <p className="mt-1 font-mono text-[8px] leading-relaxed text-terminal/65">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

const inputClass =
  "h-9 w-full border border-terminal/25 bg-paper px-2.5 font-mono text-[11px] text-terminal outline-none transition-colors placeholder:text-terminal/25 focus:border-terminal";

export function RouteForm({
  open,
  onClose,
  onAdd,
  routes,
  defaultCurrency,
}: RouteFormProps) {
  const { t } = useI18n();
  const [form, setForm] = useState<FormState>(() => initialState(defaultCurrency));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setForm(initialState(defaultCurrency));
      setError(null);
    }
  }, [open, defaultCurrency]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleTripType(next: TripType) {
    setForm((current) => ({
      ...current,
      tripType: next,
      returnDate: next === "round_trip" ? current.returnDate : "",
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const targetPrice = validateTargetPrice(form.targetPrice);
    if (targetPrice === "invalid") {
      setError("Target price must be a positive number, or left empty.");
      return;
    }
    const route: RouteConfig = {
      id: form.id.trim(),
      label: form.label.trim(),
      origin: form.origin.trim().toUpperCase(),
      destination: form.destination.trim().toUpperCase(),
      departureDate: form.departureDate,
      returnDate: form.tripType === "round_trip" ? form.returnDate : null,
      tripType: form.tripType,
      passengers: Number(form.passengers),
      cabin: form.cabin,
      targetPrice,
      currency: form.currency.trim().toUpperCase(),
      enabled: form.enabled,
    };
    const problem = validateRoute(route, routes);
    if (problem) {
      setError(problem);
      return;
    }
    onAdd(route);
    onClose();
  }

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      eyebrow={t("ROUTE CONTROL / CONFIG ENTRY")}
      title={t("ADD ROUTE")}
    >
      <form onSubmit={handleSubmit} className="flex min-h-full flex-col">
        <div className="space-y-6 p-4 sm:p-5">
          <div className="border border-amber bg-amber px-3 py-2 font-mono text-[9px] uppercase leading-relaxed tracking-[0.08em] text-terminal">
            {t(
              "LOCAL DRAFT ONLY · EXPORT routes.json AFTER EDITING. THE BROWSER CANNOT WRITE TO THE REPOSITORY.",
            )}
          </div>

          {error ? (
            <div
              role="alert"
              className="bg-up px-3 py-2 font-mono text-[9px] uppercase leading-relaxed tracking-[0.08em] text-terminal"
            >
              {t(error)}
            </div>
          ) : null}

          <section>
            <div className="border-b border-terminal/20 pb-2">
              <h3 className="font-display text-sm font-semibold uppercase tracking-terminal">
                {t("IDENTITY")}
              </h3>
            </div>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <Field
                label={t("ROUTE ID *")}
                htmlFor="route-id"
                hint={t("Stable id. Lowercase, digits, '-' or '_'.")}
              >
                <input
                  id="route-id"
                  value={form.id}
                  onChange={(event) => update("id", event.target.value)}
                  className={inputClass}
                  placeholder="kix-tpe-feb"
                  autoComplete="off"
                  spellCheck={false}
                />
              </Field>
              <Field label={t("LABEL")} htmlFor="route-label">
                <input
                  id="route-label"
                  value={form.label}
                  onChange={(event) => update("label", event.target.value)}
                  className={inputClass}
                  placeholder={t("Osaka Kansai → Taipei")}
                  autoComplete="off"
                  maxLength={80}
                />
              </Field>
            </div>
          </section>

          <section>
            <div className="border-b border-terminal/20 pb-2">
              <h3 className="font-display text-sm font-semibold uppercase tracking-terminal">
                {t("ROUTE")}
              </h3>
            </div>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <Field label={t("ORIGIN IATA *")} htmlFor="route-origin">
                <input
                  id="route-origin"
                  value={form.origin}
                  onChange={(event) =>
                    update("origin", event.target.value.toUpperCase())
                  }
                  className={`${inputClass} uppercase`}
                  placeholder="KIX"
                  maxLength={3}
                  autoComplete="off"
                  spellCheck={false}
                />
              </Field>
              <Field label={t("DESTINATION IATA *")} htmlFor="route-destination">
                <input
                  id="route-destination"
                  value={form.destination}
                  onChange={(event) =>
                    update("destination", event.target.value.toUpperCase())
                  }
                  className={`${inputClass} uppercase`}
                  placeholder="TPE"
                  maxLength={3}
                  autoComplete="off"
                  spellCheck={false}
                />
              </Field>
            </div>

            <div className="mt-4">
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-terminal/65">
                {t("TRIP TYPE *")}
              </span>
              <div className="mt-1.5 flex gap-1">
                {(["one_way", "round_trip"] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={form.tripType === type}
                    onClick={() => handleTripType(type)}
                    className={`border px-3 py-2 font-mono text-[9px] uppercase tracking-[0.1em] transition-colors ${
                      form.tripType === type
                        ? "border-terminal bg-terminal text-chalk"
                        : "border-terminal/25 text-terminal/65 hover:border-terminal"
                    }`}
                  >
                    {type === "one_way" ? t("ONE WAY") : t("RETURN")}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label={t("DEPARTURE DATE *")} htmlFor="route-departure">
                <input
                  id="route-departure"
                  type="date"
                  value={form.departureDate}
                  onChange={(event) => update("departureDate", event.target.value)}
                  className={inputClass}
                />
              </Field>
              {form.tripType === "round_trip" ? (
                <Field label={t("RETURN DATE *")} htmlFor="route-return">
                  <input
                    id="route-return"
                    type="date"
                    value={form.returnDate}
                    onChange={(event) => update("returnDate", event.target.value)}
                    className={inputClass}
                  />
                </Field>
              ) : (
                <div className="hidden sm:block" />
              )}
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label={t("PASSENGERS *")} htmlFor="route-passengers">
                <input
                  id="route-passengers"
                  type="number"
                  min={1}
                  max={9}
                  value={form.passengers}
                  onChange={(event) => update("passengers", event.target.value)}
                  className={inputClass}
                />
              </Field>
              <Field label={t("CABIN *")} htmlFor="route-cabin">
                <select
                  id="route-cabin"
                  value={form.cabin}
                  onChange={(event) => update("cabin", event.target.value as Cabin)}
                  className={inputClass}
                >
                  {CABIN_OPTIONS.map((cabin) => (
                    <option key={cabin} value={cabin}>
                      {t(cabinLabel(cabin))}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </section>

          <section>
            <div className="border-b border-terminal/20 pb-2">
              <h3 className="font-display text-sm font-semibold uppercase tracking-terminal">
                {t("FARE")}
              </h3>
            </div>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <Field label={t("CURRENCY *")} htmlFor="route-currency">
                <input
                  id="route-currency"
                  value={form.currency}
                  onChange={(event) =>
                    update("currency", event.target.value.toUpperCase())
                  }
                  className={`${inputClass} uppercase`}
                  placeholder="JPY"
                  maxLength={3}
                  autoComplete="off"
                  spellCheck={false}
                />
              </Field>
              <Field
                label={t("TARGET PRICE")}
                htmlFor="route-target"
                hint={t("Optional. Alerts fire when the observed price is below it.")}
              >
                <input
                  id="route-target"
                  type="number"
                  min={0}
                  step="any"
                  value={form.targetPrice}
                  onChange={(event) => update("targetPrice", event.target.value)}
                  className={inputClass}
                  placeholder="22000"
                />
              </Field>
            </div>
            <label className="mt-4 flex cursor-pointer items-start gap-2 border border-terminal/15 bg-paper px-3 py-2.5">
              <input
                type="checkbox"
                checked={form.enabled}
                onChange={(event) => update("enabled", event.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 accent-[#111D25]"
              />
              <span>
                <span className="block font-mono text-[9px] uppercase tracking-[0.1em] text-terminal">
                  {t("ENABLE IMMEDIATELY IN WORKING COPY")}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-terminal/65">
                  {t(
                    "The collector only queries enabled routes after this config is exported and deployed.",
                  )}
                </span>
              </span>
            </label>
          </section>
        </div>

        <div className="sticky bottom-0 mt-auto flex shrink-0 items-center justify-between gap-3 border-t border-terminal/20 bg-chalk px-4 py-3 sm:px-5">
          <button
            type="button"
            onClick={onClose}
            className="focus-ring border border-terminal/25 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.1em] text-terminal/65 transition-colors hover:border-terminal hover:text-terminal"
          >
            {t("CANCEL")}
          </button>
          <button
            type="submit"
            className="focus-ring inline-flex items-center gap-2 border border-terminal bg-terminal px-3 py-2 font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-chalk transition-colors hover:border-amber hover:text-amber"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
            {t("ADD TO WORKING COPY")}
          </button>
        </div>
      </form>
    </SidePanel>
  );
}
