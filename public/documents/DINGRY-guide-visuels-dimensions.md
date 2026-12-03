# DINGRY — Dimensions idéales des visuels (guide client)

**Téléchargement (boutique / prod)** : [page de téléchargement](/documents/DINGRY-guide-visuels-dimensions.html) · [PDF](/documents/DINGRY-guide-visuels-dimensions.pdf) · [Markdown](/documents/DINGRY-guide-visuels-dimensions.md)

**Régénérer le PDF** (après édition du `.md`) : `npx md-to-pdf docs/VISUELS-DIMENSIONS-CLIENT.md` puis copier vers `public/documents/DINGRY-guide-visuels-dimensions.pdf`.

Document de référence pour la préparation des fichiers **photo / vidéo** avant envoi ou upload CRM.  
Les tailles ci-dessous sont alignées sur le site actuel (boutique, fiche produit, atelier CUSTOM, lookbook, vitrine).

---

## Règles communes (toutes catégories)

| Règle | Détail |
|--------|--------|
| **Format livré** | **WebP** (conversion automatique à l’upload CRM / navigateur) |
| **Formats source acceptés** | JPEG, PNG, WebP, GIF (selon contexte) |
| **Espace colorimétrique** | **sRGB** |
| **Orientation** | Toujours exporter à l’orientation finale (pas de rotation EXIF « surprise ») |
| **Netteté** | Fichier source net ; le site redimensionne mais ne « répare » pas un flou |
| **Texte / logos dans la photo** | Éviter sur les visuels produit (le texte ville CUSTOM est ajouté par le site) |

---

## 1. Produits — catalogue & fiche produit (recto / verso)

Visuels portés par les fiches **CRM** (`recto` + `verso` optionnel).

### Référence format (formats entrants — déc. 2026)

**Fichier maître à reproduire** pour chaque nouveau recto / verso e-commerce :

| Élément | Valeur |
|--------|--------|
| **Dimensions exactes** | **1200 × 1600 px** |
| **Ratio** | **3 : 4** (portrait) |
| **Cadrage** | Pièce à plat, **entière**, centrée ; fond sombre type studio (dégradé discret) ; marges **haut / bas** visibles comme sur le hoodie marron de référence (déc. 2026) |
| **Cohérence** | Même cadrage et même type de fond entre coloris d’une même famille |

Les fichiers **plus grands** que 1200 × 1600 restent acceptés (compression CRM jusqu’à **2400 px** de bord), mais **ne pas viser 1800 × 2400** en standard : livrer **1200 × 1600** calqué sur la référence.

| Usage | Ratio | Dimensions entrée | Bord le plus long (max upload) | Poids cible |
|--------|-------|-------------------|-------------------------------|-------------|
| **Photo principale (recto)** | **3 : 4** | **1200 × 1600** (référence) | **2400 px** (compression auto) | ≤ **10 Mo** (WebP après upload) |
| **Photo dos (verso)** | **3 : 4** | **1200 × 1600** (même cadrage que recto) | **2400 px** | ≤ **10 Mo** |
| **Grille catalogue** (affichage) | 3 : 4 | **1200 × 1600** source | — | Livré ~**384 px** de large utile |
| **Miniatures** (panier, cross-sell) | 3 : 4 | Dérivées du même **1200 × 1600** | — | Livré ~**192–240 px** |
| **Fiche produit (modale)** | 3 : 4 | **1200 × 1600** | — | Affichage ~**600 × 800**, zoom jusqu’à **1440 px** de large |
| **Pastilles coloris** | 3 : 4 | Extrait recadré du **1200 × 1600** | — | ~**160 px** affiché |

**Cadrage produit :** reprendre la **référence hoodie marron** (déc. 2026) : pièce entière, marges latérales et verticales, fond shooting DINGRY homogène.

**Nommage R2 (variants) :** convention `dingry-{produit}-{couleur}.webp` (géré côté CRM pour les variantes).

---

## 2. Atelier CUSTOM — aperçu pièce & configurateur

| Usage | Ratio conseillé | Dimensions idéales (px) | Notes |
|--------|-----------------|-------------------------|--------|
| **Aperçu modèle** (tee / hoodie) | **638 : 1024** (~**5 : 8**) | **638 × 1024** (référence site) | Vignettes modale CUSTOM, même cadrage que les JPG atelier existants |
| **Strip « Choisis ta pièce »** | 3 : 4 | **400 × 533** min. | Miniatures ~**3,5 rem** à l’écran |
| **Grande preview + zoom** | 638 : 1024 ou 3 : 4 | **1280 × 2048** max. utile | Texte ville superposé par le moteur — **ne pas** graver la ville dans l’image |

Dossier stockage : `dingry/atelier/model-preview/{modelId}`.

---

## 3. Lookbook & contenus éditoriaux larges

| Usage | Ratio conseillé | Dimensions idéales (px) | Poids / technique |
|--------|-----------------|-------------------------|-------------------|
| **Slides lookbook** (photos) | **Portrait 3 : 4**, **carré 1 : 1**, **paysage 4 : 3** | Bord long **1600–2400 px** | **≤ 8 Mo** WebP · bord max **2400 px** à l’upload |
| **Cadre « téléphone »** (1ʳᵉ slide ou vidéo) | **9 : 16** | **1080 × 1920** (Full HD vertical) | MP4 / WebM acceptés pour la vidéo lifestyle |
| **Collage moodboard** | Mixte | Fournir en **haute résolution** ; le site recadre en petits slots | Privilégier sujets lisibles en petit format |

Dossiers : `dingry/lookbook/{slideId}`, staging `dingry/lookbook/staging`.

**Bannière personnalisation / atelier section :** même pipeline que lookbook (contenu large, **2400 px**, **8 Mo**). Dossiers : `dingry/banner/perso`, `dingry/atelier/section-hero`.

---

## 4. Hero boutique & slides vitrine

| Usage | Ratio conseillé | Dimensions idéales (px) | Notes |
|--------|-----------------|-------------------------|--------|
| **Hero accueil** (mobile) | **9 : 16** | **1080 × 1920** | Zone visible ~**56vh** max |
| **Hero tablette / desktop** | **3 : 4** | **1200 × 1600** ou **1440 × 1920** | Focal configurable dans le CRM |
| **Slides vitrine** (publication storefront) | 9 : 16 → 3 : 4 selon breakpoint | Bord long **2000–2400 px** | Dossier `dingry/vitrine/hero/{slideId}` |

Prévoir **tête / sujet au centre** ou point focal marqué (recadrage par `object-position`).

---

## 5. Heritage, bandeaux éditoriaux & détails vitrine

| Usage | Ratio conseillé | Dimensions idéales (px) | Poids |
|--------|-----------------|-------------------------|--------|
| **Bandeaux triptyque / éditorial** | **1024 : 606** (~**17 : 10**) | **2048 × 1212** ou **1920 × 1136** | Contenu large · **8 Mo** |
| **Cartes détail « Origines »** (vitrine) | Portrait ou carré selon maquette | Bord long **1200–1600 px** | **≤ 500 Ko** WebP après conversion |
| **Portraits / covers Heritage** | **3 : 4** ou **1 : 1** | **1200 px** bord long min. | Qualité éditoriale, fonds sombres site |

Dossier détails : `dingry/vitrine/heritage-details`.

---

## 6. Fiche produit — ambiance modale (arrière-plan)

| Usage | Ratio conseillé | Dimensions idéales (px) | Notes |
|--------|-----------------|-------------------------|--------|
| **Image d’ambiance** (derrière la modale PDP) | **Paysage** | **1920 × 1080** min. · **2400 × 1350** conseillé | Texture discrète, faible contraste — ne pas distraire du produit |

Dossier : `dingry/vitrine/modal-ambience`.

---

## 7. Identité marque & partage social

| Usage | Dimensions exactes (px) | Format | Notes |
|--------|-------------------------|--------|--------|
| **Open Graph / réseaux** | **1200 × 630** | WebP / JPEG | Ratio **1,91 : 1** — texte DINGRY centré, lisible en miniature |
| **Wordmark navbar** | Proportion ~**723 × 345** (existant) | WebP fond transparent si possible | Ne pas rasteriser trop petit (< **400 px** large) |
| **Favicon / app icon** | **400 × 400** | Carré | Version simple, lisible à 32 px |
| **Wordmarks éditoriaux** (Rock The Street, etc.) | Largeur **1200–1600 px** | PNG ou WebP alpha | Pour titres Heritage |

Dossiers typiques : `dingry/brand/hero`, `dingry/brand/logo`, `dingry/brand/og`, `dingry/brand/editorial`.

---

## 8. Synthèse rapide par cas d’usage

| Je prépare… | Ratio | Taille idéale | Format final |
|-------------|-------|---------------|--------------|
| T-shirt / hoodie e-commerce | 3 : 4 | **1200 × 1600** (ref. hoodie déc. 2026) | WebP |
| Dos produit | 3 : 4 | **1200 × 1600** | WebP |
| Modèle atelier CUSTOM | 638 : 1024 | **638 × 1024** | WebP |
| Lookbook | 3:4 / 1:1 / 4:3 | Bord **2400 px** | WebP ≤ 8 Mo |
| Vidéo lookbook mobile | 9 : 16 | **1080 × 1920** | MP4 / WebM |
| Hero boutique | 9:16 + 3:4 | **1080 × 1920** & **1440 × 1920** | WebP |
| Bandeau Heritage | 1024:606 | **2048 × 1212** | WebP |
| Carte Origines | variable | Bord **1600 px** | WebP ≤ 500 Ko |
| Partage Facebook / X | 1,91:1 | **1200 × 630** | WebP |

---

## 9. Ce que le site fait automatiquement

- Redimensionnement au **bord le plus long** (2400 px produits, 2400 px contenus lookbook, 1600 px cartes Origines).
- Compression **WebP** adaptative (qualité ~0,86 → baisse si poids trop élevé).
- Affichage responsive : plusieurs **largeurs de livraison** (ex. 384 px catalogue, 720–1440 px PDP) à partir d’**une seule** source haute définition.

**Conseil client :** livrer **un master** **1200 × 1600** par visuel produit (aligné sur la référence hoodie) ; ne pas envoyer plusieurs tailles pour le même fichier.

---

## 10. Contact / validation

Pour un nouveau type de visuel (campagne, collab, packaging) : valider **ratio + bord minimal** avec l’équipe DINGRY avant shooting, afin d’éviter des recadrages sur le configurateur CUSTOM ou le lookbook.

*Document généré à partir des règles techniques du dépôt `dodany92100-art/dingry` (médias R2, limites CRM, composants boutique). Dernière révision : décembre 2026 — format produit **1200 × 1600** (réf. photo hoodie marron).*