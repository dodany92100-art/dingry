# Rapport DINGRY — Checklist session, timing, ampleur et règles de livraison

**Date de rédaction :** 3 décembre 2026  
**Périmètre :** vitrine boutique (`/websitedx`), session admin + corrections UX rapports client  
**Statut code :** travail **non commité** sur la branche locale (sauf accord explicite de commit / push / deploy)

---

## 1. Résumé exécutif (pour clients)

Une demande du type « mets le même style partout » ou « corrige le prix custom » **ne modifie pas un bouton dans un fichier**. Sur DINGRY, chaque changement visible touche souvent :

- plusieurs **composants React** (desktop / mobile, lazy-load, modales),
- des **styles** (CSS modules, tokens globaux, typo Anton vs Inter),
- parfois des **API + Supabase** (persistance des réglages admin),
- et une **chaîne de validation** avant mise en production.

**Ce n’est pas faisable en « deux secondes »** au sens informatique : le clic client est instantané, mais la chaîne **conception → code → typage → tests → revue → build → déploiement → test manuel mobile** prend typiquement **plusieurs heures à plusieurs jours**, selon l’ampleur.

Ce document explique **ce qui a été fait**, **ce qu’il reste**, **pourquoi le temps est nécessaire**, et **les règles** que nous appliquons pour ne pas casser paiement, auth, ou données clients.

---

## 2. Checklist — livrables de la session (état au 03/12/2026)

### 2.1 Système admin « Smart Tune » (réglages dorés)

| Zone | Statut | Détail |
|------|--------|--------|
| Composant partagé `BannerAdminSmartTunePanel` | ✅ | Puces module + 1 curseur + Enregistrer / Réinitialiser / Fermer |
| Bandeaux éditoriaux (logo, FYMA photo, RTS triptych) | ✅ | Clic contour or + modules |
| Footer (décalage colonnes) | ✅ | Panneau smart + icône sliders |
| Hero atelier (logo / CUSTOM) | ✅ | Panneau smart |
| Origines (cadrage / opacité) | ✅ | Panneau smart |
| Logos marques catalogue | ✅ | Panneau smart |
| Dialogues texte (catalogue / Origines / footer) | ✅ | Onglets modules, un champ à la fois |
| Bandeaux éditoriaux — dialogue **texte** en modules | ⏳ | Non généralisé (à demander explicitement) |

### 2.2 Contenus & typo vitrine

| Sujet | Statut |
|-------|--------|
| Eyebrow **LOOKBOOK** = même style que **ORIGINES** (`dingry-section-eyebrow`) | ✅ |
| Documents **LÉGAL** : fond blanc, logo noir | ✅ |
| Documents légaux : **sans gras perçu** (Inter 400, neutralisation `strong`) | ✅ |
| Modal CUSTOM : prix **35 €** + **+5 €** uniquement si case cochée | ✅ |

### 2.3 Travaux antérieurs (même lot non commité)

Déjà présents dans l’arbre local (lookbook, FYMA scale, RTS triptych shift, limites texte Origines, etc.) — voir `git status` pour la liste exacte des fichiers.

### 2.4 Définition « terminé » — pas encore complète côté prod

Selon nos règles internes, **terminé** signifie encore :

- [ ] `npm run verify:anti-regression` sur la mission complète
- [ ] Tests Vitest des fichiers touchés (lot concerné)
- [ ] Build Vercel **Ready**
- [ ] Test manuel vitrine **+ mobile**
- [ ] Commit + PR + merge sur accord explicite (« fusionne #N »)
- [ ] Déploiement sur accord explicite

---

## 3. Timing — ordres de grandeur et mesures observées

### 3.1 Ce que voit le client (≈ secondes)

- Ouvrir la boutique, cliquer un crayon admin, bouger un curseur : **instantané**.
- Attendre qu’un prestataire « fasse la modif » : souvent perçu comme **quelques secondes**.

### 3.2 Ce que mesure réellement l’équipe (minutes à heures)

Sur cette session, **une seule commande** `npx tsc --noEmit` a pris environ **22 s à 90 s** selon la machine et la charge (mesures agent : ~59–63 s typiques sur ce dépôt). Une mission correcte enchaîne souvent :

| Étape | Durée indicative | Pourquoi |
|-------|-------------------|----------|
| Comprendre la cible (sélecteur navigateur, capture, fil de discussion) | 5–30 min | Une phrase cache N écrans (footer, atelier, bandeaux, modales) |
| Exploration ciblée (`rg`, lectures partielles) | 10–45 min | Next 16, React 19, CSS modules, hooks, API |
| Implémentation chirurgicale | 30 min – plusieurs h | Extraire un composant partagé = toucher 8–15 fichiers |
| `tsc --noEmit` (×1 à ×n) | 1–5 min chacun | Typage strict, pas de `any` |
| Tests unitaires ciblés | 2–15 min | Régressions prix panier, lookbook, parsers, etc. |
| `verify:anti-regression` | variable | Garde-fous projet |
| Test manuel desktop + mobile | 15–45 min | Lazy sections, scroll, admin session |
| Build Vercel + preview | 5–20 min | CI / cache |
| Revue, commit, PR | 15–60 min | Règles git DINGRY (pas de `git add -A`) |

**Session type « harmoniser l’admin + 4 bugs UX »** : ampleur **demi-journée à 2 jours** réaliste, pas « 2 secondes ».

### 3.3 Pourquoi l’IA / l’agent ne compresse pas tout à 2 secondes

1. **Sérialisation** : lecture → modification → vérification ; chaque aller-retour a un coût.
2. **Sécurité métier** : zones interdites (paiement, auth) = contournements interdits, chemins plus longs.
3. **Gel UX** : pas de refonte implicite ; chaque zone doit être **nommée**.
4. **Qualité** : un changement typo (Anton) peut annuler visuellement « sans gras » sans règles CSS dédiées — itérations.
5. **Surface du produit** : vitrine + CRM + split domaine + R2 + Supabase.

---

## 4. Ampleur technique (« le temple » = l’architecture portée)

DINGRY n’est pas une page statique. Chaque bouton admin visible peut dépendre de :

```
┌─────────────────────────────────────────────────────────────┐
│  Navigateur (desktop / mobile, lazy load, scroll)            │
├─────────────────────────────────────────────────────────────┤
│  Composants React 19 · CSS modules · tokens globals.css     │
├─────────────────────────────────────────────────────────────┤
│  Hooks · contexte copie vitrine · session admin               │
├─────────────────────────────────────────────────────────────┤
│  API Routes Next · validation · supabaseAdmin (serveur)     │
├─────────────────────────────────────────────────────────────┤
│  Postgres + RLS · shop_private_config · migrations          │
├─────────────────────────────────────────────────────────────┤
│  Médias R2 · CDN · cache Vercel                              │
├─────────────────────────────────────────────────────────────┤
│  CI : tsc · vitest · anti-regression · build · e2e (release) │
└─────────────────────────────────────────────────────────────┘
```

Exemple **prix custom +5 €** : l’affichage modal (`personalize-modal.tsx`) doit rester aligné avec `lib/checkout-draft.ts` et `lib/checkout-line-resolve.ts` (panier / centimes). Une « correction affichage » sans vérifier le panier = incident client.

Exemple **documents légaux** : modale portée dans `.dingry-shop` hérite de **Anton** (visuellement gras). Correction = panneau dédié + `globals.css` + pages `/legal/*` + lettre en-tête.

---

## 5. Règles de gouvernance DINGRY (référence complète)

Ces règles sont dans `.cursor/rules/dingry.mdc` et s’appliquent à toute intervention humaine ou agent.

### 5.1 Projet

- Dépôt `dodany92100-art/dingry`, vitrine `/websitedx`, domaines **www** / **crm**.
- Stack : **Next 16**, **React 19**, **Tailwind 4**, **TS strict**, médias **R2**, hébergement **Vercel**, marque blanche.

### 5.2 Gel UX

- **Aucun** changement code / style / contenu / comportement sans **cible nommée** et **consigne d’agir** explicite.
- « Lis / explique / vérifie » = **lecture seule**.
- « Continue », capture, screenshot **≠** accord pour modifier, fusionner ou déployer.

### 5.3 Zones protégées (diff minimal, fichier nommé)

| Zone | Chemins (résumé) |
|------|------------------|
| Auth | `components/auth/**`, `lib/supabase/**`, `app/auth/**`, `lib/auth/**`, `hooks/use-shop-auth.ts` |
| Sécurité | `lib/admin/totp.ts`, `lib/proxy-gate.ts` |
| Commandes | `lib/shop/**`, `app/api/shop/orders/**`, `app/api/shop/fulfillment/**` |
| Paiement | `lib/paypal-*`, `app/api/checkout/**`, `app/checkout/**`, hooks commandes — **accord explicite** |

### 5.4 Secrets et données

- Pas de `.env*` commité (hors `.env.example`).
- Jamais de clés, tokens OAuth, hash d’URL dans code / logs / commits.
- **RLS deny-by-default** ; config privée dans `shop_private_config` ; écritures sensibles via **supabaseAdmin** côté serveur.

### 5.5 Git et déploiement

- Une mission = **une branche** = **un commit** (chemins explicites, jamais `git add -A`).
- Pas de commit / push / merge / deploy **sans accord**.
- Fusion PR : uniquement sur message **« fusionne #N »** (numéro explicite).
- « go », « ok », « continue » **≠** fusion `master` ni déploiement.

### 5.6 Critère « Terminé »

1. `npx tsc --noEmit`  
2. `npm run verify:anti-regression`  
3. Tests des fichiers touchés  
4. Build Vercel **Ready**  
5. Test manuel **mobile inclus**  
6. CI rouge = signaler, **ne pas contourner**

### 5.7 Économie et qualité code

- Recherche ciblée avant grosses lectures.
- Zéro `any`.
- Pas de dépendance ni renommage de masse sans accord.

---

## 6. Fichiers principaux touchés (session récente)

**Admin smart tune**

- `components/molecules/shop/banner-admin-smart-tune-panel.tsx` (+ `.module.css`)
- `components/organisms/shop/brand-heritage-banners.tsx`
- `components/organisms/shop-footer.tsx`
- `components/organisms/shop/atelier-custom-section.tsx`
- `components/organisms/shop/heritage-section.tsx`
- `components/molecules/shop/catalog-brand-logo-scale-admin.tsx`
- `components/molecules/shop/admin-storefront-copy-panel.tsx`

**Vitrine / légal / custom**

- `components/organisms/shop/lookbook-catalog-strip.tsx` (+ `.module.css`)
- `components/molecules/dingry-legal-doc-modal.tsx`
- `components/atoms/legal-document-letterhead.tsx`
- `app/legal/layout.tsx`, `app/legal/[doc]/page.tsx`
- `app/globals.css` (`.dingry-legal-doc-surface`, `.dingry-legal-panel--paper`)
- `components/organisms/shop/personalize-modal.tsx`

*(Liste non exhaustive du lot non commité — voir `git status`.)*

---

## 7. Prochaines actions recommandées (équipe produit)

1. **Valider en local** : `npm run dev` → parcours admin (bandeaux, footer, atelier, Origines, lookbook, légal, modal CUSTOM).  
2. **Lancer** : `npm run verify:anti-regression` + tests Vitest du lot.  
3. **Décider** : branche, commit, PR — en une phrase explicite (pas « ok » seul pour merge).  
4. **Optionnel** : généraliser le dialogue texte **bandeaux éditoriaux** en modules smart (hors scope implicite actuel).

---

*Document interne / partage client — généré pour transparence sur checklist, timing et gouvernance DINGRY.*