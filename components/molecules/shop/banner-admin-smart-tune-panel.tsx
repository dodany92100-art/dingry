"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import styles from "./banner-admin-smart-tune-panel.module.css";

export type BannerAdminTuneModule = {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  valueLabel: string;
  onChange: (value: number) => void;
  ariaLabel: string;
};

type NumericSliderSaveStatus = "idle" | "saving" | "saved" | "error";

export function adminSmartTuneSaveLabel(
  dirty: boolean,
  status: NumericSliderSaveStatus,
): string {
  if (status === "saving") return "Enregistrement…";
  if (!dirty) return "Fermer";
  if (status === "error") return "Réessayer";
  return "Enregistrer";
}

export function buildNumericSliderModules<const K extends string>(
  keys: readonly K[],
  options: {
    labels: Record<K, string>;
    values: Record<K, number>;
    min: number;
    max: number;
    step?: number;
    onChange: (key: K, value: number) => void;
    formatValueLabel: (key: K, value: number, label: string) => string;
    formatAriaLabel?: (key: K, label: string) => string;
  },
): BannerAdminTuneModule[] {
  return keys.map((key) => {
    const label = options.labels[key];
    const value = options.values[key];
    return {
      id: key,
      label,
      value,
      min: options.min,
      max: options.max,
      step: options.step ?? 1,
      valueLabel: options.formatValueLabel(key, value, label),
      ariaLabel: options.formatAriaLabel?.(key, label) ?? label,
      onChange: (next) => options.onChange(key, next),
    };
  });
}

export type BannerAdminSmartTab = { id: string; label: string };

export function BannerAdminSmartModuleShell({
  hint,
  tabs,
  activeId,
  onSelect,
  children,
  className,
}: {
  hint?: string;
  tabs: BannerAdminSmartTab[];
  activeId: string;
  onSelect: (id: string) => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn(styles.panel, className)}>
      {hint ? <p className="m-0 text-[9px] uppercase tracking-[0.14em] text-white/45">{hint}</p> : null}
      <div className={styles.moduleRow} role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeId === tab.id}
            className={cn(styles.moduleBtn, activeId === tab.id && styles.moduleBtnActive)}
            onClick={() => onSelect(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {children}
    </div>
  );
}

export function adminPickSurfaceClass(
  pickActive: boolean,
  selected: boolean,
  className: string,
) {
  return cn(
    className,
    pickActive && styles.pickable,
    pickActive && selected && styles.pick,
  );
}

type BannerAdminSmartTunePanelProps = {
  hint: string;
  modules: BannerAdminTuneModule[];
  activeId: string;
  onSelect: (id: string) => void;
  onSave: () => void;
  onReset?: () => void;
  onClose?: () => void;
  saveDisabled: boolean;
  saving: boolean;
  className?: string;
  saveLabel?: string;
  resetLabel?: string;
  closeWithoutSaveLabel?: string;
};

export function BannerAdminSmartTunePanel({
  hint,
  modules,
  activeId,
  onSelect,
  onSave,
  onReset,
  onClose,
  saveDisabled,
  saving,
  className,
  saveLabel,
  resetLabel,
  closeWithoutSaveLabel,
}: BannerAdminSmartTunePanelProps) {
  const active = modules.find((module) => module.id === activeId) ?? modules[0];
  if (!active) return null;

  const primaryLabel =
    saveLabel ??
    (saving ? "Enregistrement…" : saveDisabled ? "Fermer" : closeWithoutSaveLabel ?? "Enregistrer");

  return (
    <div className={cn(styles.panel, className)}>
      <p className="m-0 text-[9px] uppercase tracking-[0.14em] text-white/45">{hint}</p>
      <div className={styles.moduleRow} role="tablist">
        {modules.map((module) => (
          <button
            key={module.id}
            type="button"
            role="tab"
            aria-selected={activeId === module.id}
            className={cn(styles.moduleBtn, activeId === module.id && styles.moduleBtnActive)}
            onClick={() => onSelect(module.id)}
          >
            {module.label}
          </button>
        ))}
      </div>
      <label className={styles.label}>
        <span>{active.valueLabel}</span>
        <input
          type="range"
          min={active.min}
          max={active.max}
          step={active.step ?? 1}
          value={active.value}
          aria-label={active.ariaLabel}
          className="dingry-footer-shift-range"
          onChange={(event) => active.onChange(Number(event.target.value))}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="h-9 border border-[#c9a227]/70 px-3 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#c9a227] disabled:opacity-40"
          disabled={saving}
          onClick={() => {
            if (saveDisabled && onClose) {
              onClose();
              return;
            }
            onSave();
          }}
        >
          {primaryLabel}
        </button>
        {onReset ? (
          <button
            type="button"
            className="h-9 border border-white/25 px-3 text-[9px] uppercase tracking-[0.12em] text-white/75 disabled:opacity-40"
            disabled={saving}
            onClick={onReset}
          >
            {resetLabel ?? "Réinitialiser"}
          </button>
        ) : null}
      </div>
    </div>
  );
}