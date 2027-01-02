import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Info, Plus } from "lucide-react";
import { useI18n } from "../i18n";
import {
  CABIN_OPTIONS,
  validateRoute,
  validateTargetPrice,
} from "../lib/configDraft";
import { cabinLabel } from "../lib/format";
import type { Cabin, RouteConfig, TripType } from "../types";
import { AtlasDrawer } from "./AtlasDrawer";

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
    tripType: "one_way",
    departureDate: "",
    returnDate: "",
    passengers: "1",
    cabin: "ECONOMY",
    currency: currency || "CNY",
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
        className="font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-secondary"
      >
        {label}
      </label>
      <div className="mt-2">{children}</div>
      {hint ? (
        <p className="mt-2 text-[11px] leading-relaxed text-ink/70">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

const inputClass =
  "h-11 w-full rounded-sm border border-white/20 bg-[#0b0d15] px-3 font-mono text-[12px] text-ink outline-none transition-colors placeholder:text-secondary/45 focus:border-coral";

export function RouteForm({
  open,
  onClose,
  onAdd,
  routes,
  defaultCurrency,
}: RouteFormProps) {
  const { t } = useI18n();
  const [form, setForm] = useState<FormState>(() =>
    initialState(defaultCurrency),
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setForm(initialState(defaultCurrency));
      setError(null);
    }
  }, [defaultCurrency, open]);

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
    <AtlasDrawer
      open={open}
      onClose={onClose}
      eyebrow={t("NEW DESTINATION")}
      title={t("Add route")}
      tone="light"
      size="wide"
    >
      <form onSubmit={handleSubmit} className="flex min-h-full flex-col">
        <div className="space-y-7 p-5 sm:p-6">
          <div className="flex items-start gap-3 border border-highlight/40 bg-highlight/15 px-4 py-3 text-[12px] leading-relaxed text-ink">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-coral" strokeWidth={1.6} />
            <p>
              {t(
                "This route is saved to your local working copy. Export routes.json and commit it to start automatic monitoring.",
              )}
            </p>
          </div>

          {error ? (
            <div
              role="alert"
              className="border border-coral/40 bg-coral/10 px-4 py-3 font-mono text-[10px] leading-relaxed tracking-[0.04em] text-ink"
            >
              {t(error)}
            </div>
          ) : null}

          <section>
            <div className="flex items-center gap-3 border-b border-ink/10 pb-2.5">
              <span className="font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-coral">
                01
              </span>
              <h3 className="font-display text-[17px] font-semibold tracking-[-0.01em] text-ink">
                {t("Identity")}
              </h3>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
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
                  placeholder="tyn-foc-jan23"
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
                  placeholder={t("Taiyuan → Fuzhou")}
                  autoComplete="off"
                  maxLength={80}
                />
              </Field>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 border-b border-ink/10 pb-2.5">
              <span className="font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-coral">
                02
              </span>
              <h3 className="font-display text-[17px] font-semibold tracking-[-0.01em] text-ink">
                {t("The itinerary")}
              </h3>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label={t("ORIGIN IATA *")} htmlFor="route-origin">
                <input
                  id="route-origin"
                  value={form.origin}
                  onChange={(event) =>
                    update("origin", event.target.value.toUpperCase())
                  }
                  className={`${inputClass} uppercase`}
                  placeholder="TYN"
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
                  placeholder="FOC"
                  maxLength={3}
                  autoComplete="off"
                  spellCheck={false}
                />
              </Field>
            </div>

            <div className="mt-5">
              <span className="font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-secondary">
                {t("TRIP TYPE *")}
              </span>
              <div className="mt-2 inline-flex rounded-sm border border-white/20 bg-[#0b0d15] p-1">
                {(["one_way", "round_trip"] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={form.tripType === type}
                    onClick={() => handleTripType(type)}
                    className={`focus-ring rounded-sm px-3.5 py-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.1em] transition-colors ${
                      form.tripType === type
                        ? "bg-coral text-white"
                        : "text-secondary hover:text-ink"
                    }`}
                  >
                    {type === "one_way" ? t("ONE WAY") : t("RETURN")}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label={t("DEPARTURE DATE *")} htmlFor="route-departure">
                <input
                  id="route-departure"
                  type="date"
                  value={form.departureDate}
                  onChange={(event) =>
                    update("departureDate", event.target.value)
                  }
                  className={inputClass}
                />
              </Field>
              {form.tripType === "round_trip" ? (
                <Field label={t("RETURN DATE *")} htmlFor="route-return">
                  <input
                    id="route-return"
                    type="date"
                    value={form.returnDate}
                    onChange={(event) =>
                      update("returnDate", event.target.value)
                    }
                    className={inputClass}
                  />
                </Field>
              ) : (
                <div className="hidden sm:block" />
              )}
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label={t("PASSENGERS *")} htmlFor="route-passengers">
                <input
                  id="route-passengers"
                  type="number"
                  min={1}
                  max={9}
                  value={form.passengers}
                  onChange={(event) =>
                    update("passengers", event.target.value)
                  }
                  className={inputClass}
                />
              </Field>
              <Field label={t("CABIN *")} htmlFor="route-cabin">
                <select
                  id="route-cabin"
                  value={form.cabin}
                  onChange={(event) =>
                    update("cabin", event.target.value as Cabin)
                  }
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
            <div className="flex items-center gap-3 border-b border-ink/10 pb-2.5">
              <span className="font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-coral">
                03
              </span>
              <h3 className="font-display text-[17px] font-semibold tracking-[-0.01em] text-ink">
                {t("Fare & monitoring")}
              </h3>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label={t("CURRENCY *")} htmlFor="route-currency">
                <input
                  id="route-currency"
                  value={form.currency}
                  onChange={(event) =>
                    update("currency", event.target.value.toUpperCase())
                  }
                  className={`${inputClass} uppercase`}
                  placeholder="CNY"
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
                  onChange={(event) =>
                    update("targetPrice", event.target.value)
                  }
                  className={inputClass}
                  placeholder="1500"
                />
              </Field>
            </div>
            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-sm border border-white/10 bg-white/[0.03] px-4 py-3">
              <input
                type="checkbox"
                checked={form.enabled}
                onChange={(event) => update("enabled", event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#E23A4E]"
              />
              <span>
                <span className="block font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-ink">
                  {t("ENABLE IMMEDIATELY IN WORKING COPY")}
                </span>
                <span className="mt-1 block text-[11px] leading-relaxed text-ink/70">
                  {t(
                    "The collector only queries enabled routes after this config is exported and deployed.",
                  )}
                </span>
              </span>
            </label>
          </section>
        </div>

        <div className="sticky bottom-0 mt-auto flex shrink-0 items-center justify-between gap-3 border-t border-white/10 bg-[#0d0f18]/95 px-5 py-3 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="focus-ring rounded-sm border border-white/20 px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-secondary transition-colors hover:border-coral hover:text-ink"
          >
            {t("CANCEL")}
          </button>
          <button
            type="submit"
            className="focus-ring inline-flex items-center gap-2 rounded-sm bg-coral px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#f04a5e]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
            {t("ADD TO WORKING COPY")}
          </button>
        </div>
      </form>
    </AtlasDrawer>
  );
}
