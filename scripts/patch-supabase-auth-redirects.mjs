#!/usr/bin/env node
/**
 * Met à jour Site URL + Redirect URLs Supabase (PKCE boutique).
 * Prérequis : SUPABASE_ACCESS_TOKEN dans .env.local (scope auth_config_write).
 *
 * Usage : node scripts/patch-supabase-auth-redirects.mjs
 */
import { config as loadDotenv } from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
loadDotenv({ path: path.join(root, ".env") });
loadDotenv({ path: path.join(root, ".env.local"), override: true });

const PROJECT_REF = "qzpcednlckcqjyhyyayp";
const token = (process.env.SUPABASE_ACCESS_TOKEN ?? "").trim();

if (!token) {
  console.error("Manquant : SUPABASE_ACCESS_TOKEN dans .env.local");
  process.exit(1);
}

/** Aligné .cursor/rules/auth.mdc — wildcards pour ?next= et sb_flow_id */
const REDIRECT_URLS = [
  "https://www.dingry.com/auth/callback**",
  "https://dingry.com/auth/callback**",
  "http://localhost:3000/auth/callback**",
  "https://www.dingry.com/**",
  "https://dingry.com/**",
  "http://localhost:3000/**",
];

const body = {
  site_url: "https://www.dingry.com/websitedx",
  uri_allow_list: REDIRECT_URLS.join(","),
};

const response = await fetch(`https://api.supabase.com/v1/projects/${PROJECT_REF}/config/auth`, {
  method: "PATCH",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify(body),
});

const text = await response.text();
if (!response.ok) {
  console.error(`Échec PATCH auth (${response.status}):`, text.slice(0, 800));
  process.exit(1);
}

let parsed;
try {
  parsed = JSON.parse(text);
} catch {
  parsed = null;
}

console.log("Supabase Auth mis à jour (dingry-db).");
console.log("site_url:", parsed?.site_url ?? body.site_url);
console.log("uri_allow_list (extrait):", (parsed?.uri_allow_list ?? body.uri_allow_list).slice(0, 200), "…");