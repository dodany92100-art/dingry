import { ADMIN_CRM_SUBMIT_BTN } from "@/components/organisms/admin/admin-crm-field-styles";

type AdminCrmBlockSubmitProps = {
  disabled?: boolean;
  busy?: boolean;
  label: string;
  busyLabel?: string;
  type?: "submit" | "button";
  onClick?: () => void;
  /** Bandeau séparateur au-dessus du CTA (défaut : oui). */
  bordered?: boolean;
};

/** CTA orange en bas de chaque panneau CRM (même style qu’Atelier CUSTOM). */
export function AdminCrmBlockSubmit({
  disabled = false,
  busy = false,
  label,
  busyLabel = "Enregistrement…",
  type = "submit",
  onClick,
  bordered = true,
}: AdminCrmBlockSubmitProps) {
  const off = disabled || busy;
  return (
    <div className={bordered ? "mt-5 border-t border-white/10 pt-4" : "mt-4"}>
      <button type={type} disabled={off} onClick={onClick} className={ADMIN_CRM_SUBMIT_BTN}>
        {busy ? busyLabel : label}
      </button>
    </div>
  );
}