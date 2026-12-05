"use client";

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Minus, Plus, X } from "lucide-react";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type HTMLAttributes,
  type ReactNode,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { useAdminPanelDrag } from "@/hooks/use-admin-panel-drag";
import { cn } from "@/lib/utils";
import styles from "./banner-admin-smart-tune-panel.module.css";

const ADMIN_TUNE_DRAG_HANDLE_MEDIA = "(min-width: 768px)";

function subscribeAdminTuneDesktopViewport(onStoreChange: () => void) {
  const mq = window.matchMedia(ADMIN_TUNE_DRAG_HANDLE_MEDIA);
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getAdminTuneDesktopViewport() {
  return window.matchMedia(ADMIN_TUNE_DRAG_HANDLE_MEDIA).matches;
}

type AdminTuneBridgeControls = {
  pointerProps: HTMLAttributes<HTMLElement>;
  nudgeBy: (dx: number, dy: number) => void;
};

const AdminTuneBridgeContext = createContext<AdminTuneBridgeControls | undefined>(undefined);

function useAdminTuneDragHandleProps() {
  return useContext(AdminTuneBridgeContext)?.pointerProps;
}

function useAdminTunePanelNudge() {
  return useContext(AdminTuneBridgeContext)?.nudgeBy;
}

const ADMIN_TUNE_PANEL_NUDGE_STEP_PX = 14;

function PanelPositionNudgeButtons() {
  const nudgeBy = useAdminTunePanelNudge();
  if (!nudgeBy) return null;
  const step = ADMIN_TUNE_PANEL_NUDGE_STEP_PX;
  const btnClass = cn(
    styles.panelMoveNudgeBtn,
    "dingry-luxe-gold-frame",
    "dingry-interactive-luxe",
  );
  const iconProps = {
    size: 16,
    strokeWidth: 2.5,
    className: styles.panelMoveNudgeIcon,
    "aria-hidden": true as const,
  };
  return (
    <div className={styles.panelMoveNudgeRow} data-admin-no-drag>
      <button
        type="button"
        className={btnClass}
        onClick={() => nudgeBy(-step, 0)}
        aria-label="Décaler le panneau vers la gauche"
      >
        <ArrowLeft {...iconProps} />
      </button>
      <button
        type="button"
        className={btnClass}
        onClick={() => nudgeBy(step, 0)}
        aria-label="Décaler le panneau vers la droite"
      >
        <ArrowRight {...iconProps} />
      </button>
      <button
        type="button"
        className={btnClass}
        onClick={() => nudgeBy(0, -step)}
        aria-label="Décaler le panneau vers le haut"
      >
        <ArrowUp {...iconProps} />
      </button>
      <button
        type="button"
        className={btnClass}
        onClick={() => nudgeBy(0, step)}
        aria-label="Décaler le panneau vers le bas"
      >
        <ArrowDown {...iconProps} />
      </button>
    </div>
  );
}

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

function clampSliderValue(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

type TuneSliderNudgeMode = "value" | "gaucheDroite" | "hautBas";

/** Flèches ↔ / ↕ ou ± selon l’id du module (atelier logoX, footer, etc.). */
function resolveSliderNudgeMode(moduleId: string, explicit: TuneSliderNudgeMode): TuneSliderNudgeMode {
  if (explicit !== "value") return explicit;
  const id = moduleId.toLowerCase();
  if (
    id.endsWith("y") ||
    id.includes("vertical") ||
    id.includes("↕") ||
    id.includes("haut") ||
    id === "focusy"
  ) {
    return "hautBas";
  }
  if (
    id.endsWith("x") ||
    id.includes("↔") ||
    id.includes("horiz") ||
    id === "focusx"
  ) {
    return "gaucheDroite";
  }
  return "value";
}

function tuneOngletBtnClass(active: boolean, className?: string) {
  return cn(
    className,
    "dingry-catalog-custom-tab",
    "dingry-nav-custom-tab",
    "dingry-interactive-luxe",
    active && "dingry-catalog-custom-tab--active dingry-nav-custom-tab--active",
  );
}

function tuneActionBtnClass(primary: boolean, className?: string) {
  return cn(
    className,
    "dingry-catalog-custom-tab",
    "dingry-interactive-luxe",
    primary && "dingry-nav-custom-tab",
  );
}

const TUNE_NUDGE_ICON_PROPS = {
  size: 22,
  strokeWidth: 2.75,
  className: styles.sliderNudgeIcon,
} as const;

function TuneNudgeIcon({
  mode,
  direction,
}: {
  mode: TuneSliderNudgeMode;
  direction: "decrease" | "increase";
}) {
  if (mode === "gaucheDroite") {
    return direction === "decrease" ? (
      <ArrowLeft {...TUNE_NUDGE_ICON_PROPS} aria-hidden />
    ) : (
      <ArrowRight {...TUNE_NUDGE_ICON_PROPS} aria-hidden />
    );
  }
  if (mode === "hautBas") {
    return direction === "decrease" ? (
      <ArrowUp {...TUNE_NUDGE_ICON_PROPS} aria-hidden />
    ) : (
      <ArrowDown {...TUNE_NUDGE_ICON_PROPS} aria-hidden />
    );
  }
  return direction === "decrease" ? (
    <Minus {...TUNE_NUDGE_ICON_PROPS} aria-hidden />
  ) : (
    <Plus {...TUNE_NUDGE_ICON_PROPS} aria-hidden />
  );
}

function TuneSliderWithGaucheDroite({
  valueLabel,
  ariaLabel,
  min,
  max,
  step,
  value,
  onChange,
  nudgeMode = "value",
}: {
  valueLabel: string;
  ariaLabel: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  /** Libellés de nudge : gauche/droite, haut/bas, ou plus/moins. */
  nudgeMode?: TuneSliderNudgeMode;
}) {
  const gaucheDroite = nudgeMode === "gaucheDroite";
  const hautBas = nudgeMode === "hautBas";
  const nudge = (delta: number) => {
    onChange(clampSliderValue(value + delta, min, max));
  };
  const nudgeStep = Math.max(step * 12, 10);
  const labelSep = valueLabel.lastIndexOf(" · ");
  const labelTitle = labelSep >= 0 ? valueLabel.slice(0, labelSep) : valueLabel;
  const labelValue = labelSep >= 0 ? valueLabel.slice(labelSep + 3) : null;
  const nudgeDecreaseCaption = gaucheDroite ? "Gauche" : hautBas ? "Haut" : "Moins";
  const nudgeIncreaseCaption = gaucheDroite ? "Droite" : hautBas ? "Bas" : "Plus";

  return (
    <div className={styles.sliderBlock}>
      {labelValue ? (
        <div className={styles.sliderBlockHeading}>
          <span className={styles.sliderBlockMeta}>{labelTitle}</span>
          <span className={styles.sliderBlockValue}>{labelValue}</span>
        </div>
      ) : (
        <span className={styles.sliderBlockLabel}>{valueLabel}</span>
      )}
      <div className={styles.sliderNudgeRow}>
        <button
          type="button"
          className={cn(
            styles.sliderNudgeBtn,
            styles.sliderNudgeBtnGlyph,
            "dingry-luxe-gold-frame",
            "dingry-interactive-luxe",
          )}
          onClick={() => nudge(-nudgeStep)}
          aria-label={
            gaucheDroite ? "Décaler vers la gauche" : hautBas ? "Décaler vers le haut" : "Diminuer"
          }
        >
          <TuneNudgeIcon mode={nudgeMode} direction="decrease" />
          <span className={styles.sliderNudgeCaption}>{nudgeDecreaseCaption}</span>
        </button>
        <button
          type="button"
          className={cn(
            styles.sliderNudgeBtn,
            styles.sliderNudgeBtnGlyph,
            "dingry-luxe-gold-frame",
            "dingry-interactive-luxe",
          )}
          onClick={() => nudge(nudgeStep)}
          aria-label={
            gaucheDroite ? "Décaler vers la droite" : hautBas ? "Décaler vers le bas" : "Augmenter"
          }
        >
          <TuneNudgeIcon mode={nudgeMode} direction="increase" />
          <span className={styles.sliderNudgeCaption}>{nudgeIncreaseCaption}</span>
        </button>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={ariaLabel}
        className={cn("dingry-atelier-range", styles.tuneRange)}
        onChange={(event) => onChange(Number(event.target.value))}
        onInput={(event) => onChange(Number(event.currentTarget.value))}
      />
    </div>
  );
}

export function adminSmartTuneSaveLabel(
  _dirty: boolean,
  status: NumericSliderSaveStatus,
): string {
  if (status === "saving") return "Enregistrement…";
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
    <div className={cn(styles.panel, "dingry-luxe-gold-frame", "dingry-luxe-gold-frame--strong", className)}>
      {hint ? <p className={styles.shellHint}>{hint}</p> : null}
      <div className={styles.moduleRow} role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeId === tab.id}
            className={tuneOngletBtnClass(activeId === tab.id, styles.moduleBtn)}
            onClick={() => onSelect(tab.id)}
          >
            <span className={styles.tunePlainGold}>{tab.label}</span>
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
  placement = "bridge",
}: {
  children: ReactNode;
  className?: string;
  /** Clé session (déplacement au doigt mémorisé par vignette). */
  dragKey?: string;
  /** `viewport` : centré écran, déplaçable partout (hero atelier). `bridge` : calé sous la vignette. */
  placement?: "bridge" | "viewport";
}) {
  const [portalReady, setPortalReady] = useState(false);
  useEffect(() => {
    setPortalReady(true);
  }, []);

  const desktopCentered = useSyncExternalStore(
    subscribeAdminTuneDesktopViewport,
    getAdminTuneDesktopViewport,
    () => false,
  );
  const { drag, pointerProps, nudgeBy } = useAdminPanelDrag(dragKey, { surface: "panel" });
  const viewportFloating = placement === "viewport";

  const panelStyle = viewportFloating
    ? {
        transform: `translate(calc(-50% + ${drag.x}px), calc(-50% + ${drag.y}px))`,
      }
    : desktopCentered
      ? {
          transform: `translate(calc(-50% + ${drag.x}px), ${drag.y}px)`,
        }
      : {
          transform: `translate(${drag.x}px, ${drag.y}px)`,
        };

  const bridgeNode = (
    <AdminTuneBridgeContext.Provider value={{ pointerProps, nudgeBy }}>
      <div
        className={cn(
          "dingry-admin-tune-panel-bridge",
          "dingry-admin-tune-panel-bridge--draggable",
          viewportFloating && "dingry-admin-tune-panel-bridge--viewport",
          !viewportFloating && desktopCentered && "dingry-admin-tune-panel-bridge--center-x",
          className,
        )}
        style={panelStyle}
      >
        <div className="dingry-admin-tune-panel-bridge__anchor">{children}</div>
      </div>
    </AdminTuneBridgeContext.Provider>
  );

  if (viewportFloating && portalReady) {
    return createPortal(bridgeNode, document.body);
  }

  return bridgeNode;
}

export function adminTuneHostClass(
  bridgeOpen: boolean,
  className?: string,
  modifierClass?: string,
  options?: { floatingPanel?: boolean },
) {
  return cn(
    "dingry-admin-tune-host",
    bridgeOpen && "dingry-admin-tune-host--bridge-open",
    bridgeOpen && options?.floatingPanel && "dingry-admin-tune-host--bridge-floating",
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
  onSave: () => void | Promise<void>;
  onReset?: () => void;
  /** Annule les réglages depuis l’ouverture du panneau. */
  onUndo?: () => void;
  undoDisabled?: boolean;
  undoLabel?: string;
  onClose?: () => void;
  saveDisabled: boolean;
  saving: boolean;
  className?: string;
  saveLabel?: string;
  resetLabel?: string;
  closeWithoutSaveLabel?: string;
  /** Second curseur (ex. gauche / droite). */
  secondarySlider?: Pick<
    BannerAdminTuneModule,
    "value" | "min" | "max" | "step" | "valueLabel" | "ariaLabel" | "onChange"
  >;
  secondaryNudgeMode?: TuneSliderNudgeMode;
  /** Troisième curseur (ex. haut / bas). */
  tertiarySlider?: Pick<
    BannerAdminTuneModule,
    "value" | "min" | "max" | "step" | "valueLabel" | "ariaLabel" | "onChange"
  >;
  tertiaryNudgeMode?: TuneSliderNudgeMode;
  primaryNudgeMode?: TuneSliderNudgeMode;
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
  onUndo,
  undoDisabled = false,
  undoLabel = "Revenir en arrière",
  onClose,
  saveDisabled,
  saving,
  className,
  saveLabel,
  resetLabel,
  closeWithoutSaveLabel,
  secondarySlider,
  secondaryNudgeMode = "gaucheDroite",
  tertiarySlider,
  tertiaryNudgeMode = "hautBas",
  primaryNudgeMode = "value",
  scopeTabs,
  scopeId,
  onScopeSelect,
  scopeBody,
}: BannerAdminSmartTunePanelProps) {
  const dragHandleProps = useAdminTuneDragHandleProps();
  const active = modules.find((module) => module.id === activeId) ?? modules[0];
  const showModuleSliders = Boolean(active) && !scopeBody;
  if (!active && !scopeBody) return null;

  const saveButtonLabel =
    saveLabel ?? (saving ? "Enregistrement…" : "Enregistrer");

  const bannerBar = !scopeBody;
  const activePrimaryNudgeMode = active
    ? resolveSliderNudgeMode(active.id, primaryNudgeMode)
    : primaryNudgeMode;

  const panelHintBlock = (
    <div
      className={cn(styles.panelHint, "dingry-luxe-gold-frame")}
      role="presentation"
      aria-hidden={bannerBar}
    >
      <span className={styles.panelHintGrip} aria-hidden>
        ⠿
      </span>
      <span className={styles.panelHintBody}>
        <span className={styles.panelHintTitle}>Glisser pour déplacer</span>
        <span className={styles.panelHintDetail}>{hint}</span>
      </span>
      <PanelPositionNudgeButtons />
    </div>
  );

  const panelCloseIconBtn = onClose ? (
    <button
      type="button"
      className={cn(styles.panelClose, "dingry-luxe-gold-frame", "dingry-interactive-luxe")}
      onClick={onClose}
      disabled={saving}
      aria-label="Fermer le panneau de réglage"
    >
      <X className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
    </button>
  ) : null;

  const panelHeader = (
    <div className={styles.panelHeader}>
      {panelHintBlock}
      {!bannerBar ? panelCloseIconBtn : null}
    </div>
  );

  const scopeTabsRow =
    scopeTabs && scopeTabs.length > 0 && onScopeSelect ? (
      <div className={styles.scopeRow} role="tablist" aria-label="Mode de réglage">
        {scopeTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={scopeId === tab.id}
            className={tuneOngletBtnClass(scopeId === tab.id, styles.scopeBtn)}
            onClick={() => onScopeSelect(tab.id)}
          >
            <span className={styles.tunePlainGold}>{tab.label}</span>
          </button>
        ))}
      </div>
    ) : null;

  const moduleTabsRow = showModuleSliders ? (
    <div className={styles.moduleRow} role="tablist">
      {modules.map((module) => (
        <button
          key={module.id}
          type="button"
          role="tab"
          aria-selected={activeId === module.id}
          className={tuneOngletBtnClass(activeId === module.id, styles.moduleBtn)}
          onClick={() => onSelect(module.id)}
        >
          <span className={styles.tunePlainGold}>{module.label}</span>
        </button>
      ))}
    </div>
  ) : null;

  const sliderBlocks = showModuleSliders ? (
    <>
      {active ? (
        <TuneSliderWithGaucheDroite
          valueLabel={active.valueLabel}
          ariaLabel={active.ariaLabel}
          min={active.min}
          max={active.max}
          step={active.step ?? 1}
          value={active.value}
          onChange={active.onChange}
          nudgeMode={activePrimaryNudgeMode}
        />
      ) : null}
      {secondarySlider ? (
        <TuneSliderWithGaucheDroite
          valueLabel={secondarySlider.valueLabel}
          ariaLabel={secondarySlider.ariaLabel}
          min={secondarySlider.min}
          max={secondarySlider.max}
          step={secondarySlider.step ?? 1}
          value={secondarySlider.value}
          onChange={secondarySlider.onChange}
          nudgeMode={secondaryNudgeMode}
        />
      ) : null}
      {tertiarySlider ? (
        <TuneSliderWithGaucheDroite
          valueLabel={tertiarySlider.valueLabel}
          ariaLabel={tertiarySlider.ariaLabel}
          min={tertiarySlider.min}
          max={tertiarySlider.max}
          step={tertiarySlider.step ?? 1}
          value={tertiarySlider.value}
          onChange={tertiarySlider.onChange}
          nudgeMode={tertiaryNudgeMode}
        />
      ) : null}
    </>
  ) : null;

  const actionRow = (
    <div className={cn(styles.actionRow, bannerBar && styles.actionRowBanner)}>
      <button
        type="button"
        className={tuneActionBtnClass(true, styles.actionBtnPrimary)}
        disabled={saving || saveDisabled}
        onClick={() => void onSave()}
      >
        <span className={styles.tunePlainGold}>{saveButtonLabel}</span>
      </button>
      {onUndo ? (
        <button
          type="button"
          className={tuneActionBtnClass(false, styles.actionBtnSecondary)}
          disabled={saving || undoDisabled}
          onClick={onUndo}
        >
          <span className={styles.tunePlainGold}>{undoLabel}</span>
        </button>
      ) : null}
      {onClose ? (
        <button
          type="button"
          className={tuneActionBtnClass(false, styles.actionBtnSecondary)}
          disabled={saving}
          onClick={onClose}
        >
          <span className={styles.tunePlainGold}>{closeWithoutSaveLabel ?? "Fermer"}</span>
        </button>
      ) : null}
      <button
        type="button"
        className={tuneActionBtnClass(false, styles.actionBtnSecondary)}
        disabled={saving || !onReset}
        onClick={() => onReset?.()}
        title={onReset ? undefined : "Réinitialisation indisponible dans ce mode"}
      >
        <span className={styles.tunePlainGold}>{resetLabel ?? "Tout remettre à zéro"}</span>
      </button>
    </div>
  );

  return (
    <div
      className={cn(
        styles.panel,
        "dingry-luxe-gold-frame",
        bannerBar && "dingry-luxe-gold-frame--strong",
        bannerBar && styles.panelBanner,
        dragHandleProps && styles.panelDraggable,
        className,
      )}
      data-tune-layout={bannerBar ? "banner" : "stack"}
      {...dragHandleProps}
      role="presentation"
      aria-label="Déplacer le panneau à gauche, à droite, en haut ou en bas"
    >
      {bannerBar ? (
        <>
          <div className={styles.panelBannerRow}>
            {panelHeader}
            {scopeTabsRow}
            {moduleTabsRow}
            {panelCloseIconBtn}
          </div>
          <div className={styles.panelBannerRow}>
            <div className={styles.panelBannerSliders}>{sliderBlocks}</div>
            {actionRow}
          </div>
        </>
      ) : (
        <>
          {panelHeader}
          {scopeTabsRow}
          {scopeBody ? <div className={styles.scopeBody}>{scopeBody}</div> : null}
          {moduleTabsRow}
          {sliderBlocks}
          {actionRow}
        </>
      )}
    </div>
  );
}