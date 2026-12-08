"use client";

import { Plus, Trash2 } from "lucide-react";
import {
  STOREFRONT_COPY_LIMITS,
  type ShopStorefrontHeritageChronologyMilestone,
} from "@/lib/shop-storefront-copy";

type HeritageChronologyCopyEditorProps = {
  milestones: readonly ShopStorefrontHeritageChronologyMilestone[];
  onChange: (next: ShopStorefrontHeritageChronologyMilestone[]) => void;
  fieldClassName?: string;
};

function CharCount({ value, max }: { value: string; max: number }) {
  return (
    <span className="text-[9px] tabular-nums text-white/35">
      {value.length}/{max}
    </span>
  );
}

export function HeritageChronologyCopyEditor({
  milestones,
  onChange,
  fieldClassName = "w-full border border-white/15 bg-black/50 px-3 py-2 text-sm text-white",
}: HeritageChronologyCopyEditorProps) {
  const rows = [...milestones];

  function updateAt(index: number, patch: Partial<ShopStorefrontHeritageChronologyMilestone>) {
    onChange(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  function removeAt(index: number) {
    onChange(rows.filter((_, i) => i !== index));
  }

  function addRow() {
    if (rows.length >= STOREFRONT_COPY_LIMITS.heritageChronologyMaxItems) return;
    onChange([...rows, { year: "", label: "" }]);
  }

  return (
    <div className="grid gap-2">
      {rows.map((row, index) => (
        <div
          key={`chronology-row-${index}`}
          className="grid gap-2 rounded border border-white/10 bg-black/25 p-2 sm:grid-cols-[5.5rem_minmax(0,1fr)_auto] sm:items-start"
        >
          <label className="block min-w-0">
            <span className="mb-1 flex justify-between gap-1 text-[9px] uppercase tracking-[0.1em] text-white/40">
              Date
              <CharCount value={row.year} max={STOREFRONT_COPY_LIMITS.heritageChronologyYear} />
            </span>
            <input
              type="text"
              maxLength={STOREFRONT_COPY_LIMITS.heritageChronologyYear}
              value={row.year}
              placeholder="1992"
              className={fieldClassName}
              onChange={(event) => updateAt(index, { year: event.target.value })}
            />
          </label>
          <label className="block min-w-0">
            <span className="mb-1 flex justify-between gap-1 text-[9px] uppercase tracking-[0.1em] text-white/40">
              Libellé
              <CharCount value={row.label} max={STOREFRONT_COPY_LIMITS.heritageChronologyLabel} />
            </span>
            <textarea
              rows={2}
              maxLength={STOREFRONT_COPY_LIMITS.heritageChronologyLabel}
              value={row.label}
              placeholder="Étape du parcours"
              className={`${fieldClassName} resize-y leading-relaxed`}
              onChange={(event) => updateAt(index, { label: event.target.value })}
            />
          </label>
          <button
            type="button"
            className="flex h-9 w-9 shrink-0 items-center justify-center self-end border border-white/15 text-white/45 hover:border-red-500/40 hover:text-red-300 sm:self-center"
            aria-label={`Supprimer l’étape ${index + 1}`}
            onClick={() => removeAt(index)}
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
          </button>
        </div>
      ))}
      <button
        type="button"
        disabled={rows.length >= STOREFRONT_COPY_LIMITS.heritageChronologyMaxItems}
        className="inline-flex h-9 items-center justify-center gap-2 self-start rounded-full border border-[#c9a86a]/40 px-4 text-[10px] uppercase tracking-[0.14em] text-[#e8d5a3] hover:border-[#c9a86a]/65 disabled:opacity-35"
        onClick={addRow}
      >
        <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
        Ajouter une date
      </button>
    </div>
  );
}