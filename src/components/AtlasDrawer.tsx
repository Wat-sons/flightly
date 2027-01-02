import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useI18n } from "../i18n";

interface AtlasDrawerProps {
  open: boolean;
  onClose: () => void;
  eyebrow: string;
  title: string;
  tone?: "light" | "dark";
  size?: "narrow" | "default" | "wide";
  children: ReactNode;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const WIDTH: Record<NonNullable<AtlasDrawerProps["size"]>, string> = {
  narrow: "sm:max-w-[440px]",
  default: "sm:max-w-[520px]",
  wide: "sm:max-w-[620px]",
};

export function AtlasDrawer({
  open,
  onClose,
  eyebrow,
  title,
  tone = "light",
  size = "default",
  children,
}: AtlasDrawerProps) {
  const { t } = useI18n();
  const titleId = useId();
  const panelRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);
  const dark = tone === "dark";
  const [closing, setClosing] = useState(false);
  const closingRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (open) {
      closingRef.current = false;
      setClosing(false);
    }
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, [open]);

  function requestClose() {
    if (closingRef.current) {
      return;
    }
    closingRef.current = true;
    setClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      closingRef.current = false;
      onCloseRef.current();
    }, 230);
  }

  useEffect(() => {
    if (!open) {
      return;
    }
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        requestClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) {
        return;
      }
      const focusable = [
        ...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
      ].filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [open]);

  if (!open) {
    return null;
  }

  return createPortal(
    <div
      className={`fixed inset-0 z-[60] flex justify-end ${
        closing ? "drawer-closing" : ""
      }`}
    >
      <div
        className="drawer-backdrop-enter absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={requestClose}
        aria-hidden="true"
      />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`drawer-panel-enter relative z-10 flex h-full w-full flex-col border-l ${
          dark ? "border-white/12 bg-[#0a0c14] text-white" : "border-white/12 bg-[#10121b] text-ink"
        } ${WIDTH[size]}`}
      >
        <div
          className={`flex shrink-0 items-start justify-between gap-4 border-b px-5 py-4 sm:px-6 ${
            dark ? "border-white/10" : "border-ink/10"
          }`}
        >
          <div className="min-w-0">
            <p
              className={`font-mono text-[9px] font-medium uppercase tracking-[0.18em] ${
                dark ? "text-white/50" : "text-secondary"
              }`}
            >
              {eyebrow}
            </p>
            <h2
              id={titleId}
              className="mt-1.5 font-hero text-[28px] font-normal leading-tight tracking-[0.015em]"
            >
              {title}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={requestClose}
            aria-label={t("Close {title}", { title })}
            className={`${dark ? "focus-ring-dark" : "focus-ring"} flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border transition-colors ${
              dark
                ? "border-white/15 text-white/70 hover:border-coral hover:text-coral"
                : "border-ink/15 text-secondary hover:border-coral hover:text-coral"
            }`}
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
        <div className="drawer-stagger min-h-0 flex-1 overflow-y-auto">
          {children}
        </div>
      </aside>
    </div>,
    document.body,
  );
}
