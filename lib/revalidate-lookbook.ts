import { revalidatePath } from "next/cache";

/** Invalide vitrine + API lookbook après écriture CRM (www + /websitedx). */
export function revalidateLookbookVitrine(): void {
  revalidatePath("/");
  revalidatePath("/websitedx");
  revalidatePath("/api/lookbook");
  revalidatePath("/api/banners");
}