"use client";

import { type ReactNode } from "react";
import { useAdminPanelDrag } from "@/hooks/use-admin-panel-drag";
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
    bounds?: Partial<Record<K, { min: number; max: number }>>;
    step?: number;
    onChange: (key: K, value: number) => void;
    formatValueLabel: (key: K, value: number, label: string) => string;
    formatAriaLabel?: (key: K, label: string) => string;
  },
): BannerAdminTuneModule[] {
  return keys.map((key) => {
    const label = options.labels[key];
    const value = options.values[key];
    const axisBounds = options.bounds?.[key];
    return {
      id: key,
      label,
      value,
      min: axisBounds?.min ?? options.min,
      max: axisBounds?.max ?? options.max,
      step: options.step ?? 2,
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

/** Panneau calé à cheval sur le bord bas de la vignette (section suivante visible). */
export function BannerAdminTunePanelBridge({
  children,
  className,
  dragKey = "storefront-tune",
}: {
  children: ReactNode;
  className?: string;
  /** Clé session (déplacement au doigt mémorisé par vignette). */
  dragKey?: string;
}) {
  const { panelStyle, pointerProps } = useAdminPanelDrag(dragKey, { surface: "panel" });

  return (
    <div
      className={cn("dingry-admin-tune-panel-bridge", "dingry-admin-tune-panel-bridge--draggable", className)}
      style={panelStyle}
      {...pointerProps}
    >
      <div className="dingry-admin-tune-panel-bridge__anchor">{children}</div>
    </div>
  );
}

export function adminTuneHostClass(
  bridgeOpen: boolean,
  className?: string,
  modifierClass?: string,
) {
  return cn(
    "dingry-admin-tune-host",
    bridgeOpen && "dingry-admin-tune-host--bridge-open",
    modifierClass,
    className,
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
  /** Second curseur (ex. décalage vertical footer). */
  secondarySlider?: Pick<
    BannerAdminTuneModule,
    "value" | "min" | "max" | "step" | "valueLabel" | "ariaLabel" | "onChange"
  >;
  /** Onglets de mode (ex. mise en page / cadrage / triptych). */
  scopeTabs?: BannerAdminSmartTab[];
  scopeId?: string;
  onScopeSelect?: (id: string) => void;
  /** Contenu sous les onglets de mode (ex. éditeur de textes). */
  scopeBody?: ReactNode;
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
  secondarySlider,
  scopeTabs,
  scopeId,
  onScopeSelect,
  scopeBody,
}: BannerAdminSmartTunePanelProps) {
  const active = modules.find((module) => module.id === activeId) ?? modules[0];
  const showModuleSliders = Boolean(active) && !scopeBody;
  if (!active && !scopeBody) return null;

  const primaryLabel =
    saveLabel ??
    (saving ? "Enregistrement…" : saveDisabled ? "Fermer" : closeWithoutSaveLabel ?? "Enregistrer");

  return (
    <div className={cn(styles.panel, className)}>
      <p className={cn("m-0 text-[9px] uppercase tracking-[0.14em] text-white/45", styles.panelHint)}>
        <span className={styles.panelHintGrip} aria-hidden>
          ⠿
        </span>
        {hint}
        <span className="normal-case tracking-normal text-white/55"> · glisser ici</span>
      </p>
      {scopeTabs && scopeTabs.length > 0 && onScopeSelect ? (
        <div className={styles.scopeRow} role="tablist" aria-label="Mode de réglage">
          {scopeTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={scopeId === tab.id}
              className={cn(styles.scopeBtn, scopeId === tab.id && styles.scopeBtnActive)}
              onClick={() => onScopeSelect(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      ) : null}
      {scopeBody ? <div className={styles.scopeBody}>{scopeBody}</div> : null}
      {showModuleSliders ? (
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
      ) : null}
      {showModuleSliders && active ? (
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
          onInput={(event) => active.onChange(Number(event.currentTarget.value))}
        />
      </label>
      ) : null}
      {showModuleSliders && secondarySlider ? (
        <label className={styles.label}>
          <span>{secondarySlider.valueLabel}</span>
          <input
            type="range"
            min={secondarySlider.min}
            max={secondarySlider.max}
            step={secondarySlider.step ?? 1}
            value={secondarySlider.value}
            aria-label={secondarySlider.ariaLabel}
            className="dingry-footer-shift-range"
            onChange={(event) => secondarySlider.onChange(Number(event.target.value))}
            onInput={(event) => secondarySlider.onChange(Number(event.currentTarget.value))}
          />
        </label>
      ) : null}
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