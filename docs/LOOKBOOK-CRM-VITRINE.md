# Lookbook — guide pour le technicien (sans jargon)

Ce document explique comment fonctionne la zone **LOOKBOOK / ARCHIVES** sur le site et comment la gérer depuis le **CRM admin**.  
Pour les tailles de fichiers en général, voir aussi : [`VISUELS-DIMENSIONS-CLIENT.md`](VISUELS-DIMENSIONS-CLIENT.md).

---

## En deux mots

- Sur la boutique, c’est le grand **mur de photos** (style polaroids) avec le **grand cadre téléphone** au centre.
- Dans le CRM : on gère une **liste de visuels**. L’**ordre de la liste** décide qui va où sur le mur.
- Les petits numéros **#00, #01, #02…** ne s’affichent **que pour toi** quand tu es connecté en admin sur la boutique. Les clients ne les voient pas.

---

## Les numéros sur les cadres (admin seulement)

| Numéro | C’est quoi |
|--------|------------|
| **#00** | Le grand cadre **téléphone** au milieu |
| **#01 à #28** | Les petites cases autour (collage) |
| **· P** | Une **photo** dans ce cadre |
| **· V** | Une **vidéo** dans ce cadre |
| Numéro seul, sans P/V | Case **vide** (pas encore de visuel à cet endroit visuel) |

**Clic sur un numéro** → ouvre le CRM onglet Lookbook, pour t’aider à retrouver la bonne ligne.

**Attention :** le #05 sur l’écran n’est pas un « tiroir » fixe en base. C’est la **5ᵉ place** sur le mur. Pour changer ce qui s’y affiche, il faut surtout **changer l’ordre** des visuels dans la liste CRM (voir plus bas).

---

## Photos — ce qu’on peut faire dans le CRM

| Règle | Détail |
|-------|--------|
| Fichiers | **JPG ou PNG** |
| Le site convertit en | **WebP** (automatique) |
| Poids max après conversion | **8 Mo** |
| Taille conseillée | Plus grand côté entre **1600 et 2400 pixels** |
| Import plusieurs fichiers | Jusqu’à **12** d’un coup |

**Créer ou modifier :** CRM → Vitrine → **Lookbook** → Nouvelle slide / **Modifier**.

**Important :** après avoir choisi une image, attendre la fin du message **« Upload en cours… »** avant de cliquer **Enregistrer**.

---

## Vidéos — ce qu’il faut savoir

### Le CRM n’accepte pas l’upload vidéo comme pour les photos

Dans la fenêtre Modifier, on ne peut choisir que des **images**.  
Pour une vidéo, il faut que le fichier soit **déjà en ligne** (lien qui finit par `.mp4` ou `.webm`) et que ce lien soit enregistré sur la slide (souvent fait côté technique / base de données).

### Combien de vidéos sur la page ?

**Maximum 3 en même temps :**

1. Une dans le **cadre téléphone** (#00) — en général la **première vidéo** de la liste  
2. Deux dans des **petits cadres verticaux** réservés : **#06** et **#16**

Le reste = photos dans les autres cases.

### Tailles conseillées (pour que le site reste fluide)

| Où | Format | Taille image | Poids conseillé |
|----|--------|--------------|-----------------|
| Cadre téléphone #00 | Vertical 9:16 | 720 × 1280 | **4 Mo max**, clip court (quelques secondes en boucle) |
| Petits cadres vidéo #06 et #16 | Vertical 9:16 | 540 × 960 | **2 Mo max** |
| Type de fichier | MP4 (H.264) ou WebM | — | Boucle **3 à 12 secondes** |

Plus la vidéo est lourde, plus la page charge lentement. Privilégier **court** et **léger**.

Les vidéos du collage ne se chargent vraiment que quand on les voit à l’écran (ou au survol), pour économiser la connexion.

---

## Forme des cadres (contour, ratio)

Chaque place sur le mur a déjà un **style par défaut** (polaroid, contour blanc, nu, portrait / carré / paysage).

Dans **Modifier la slide**, tu peux forcer pour **cette slide uniquement** :

- **Cadre vitrine** : Auto, Nu, Contour blanc, Polaroid  
- **Format photo** : Auto, Portrait, Carré, Paysage  

**Auto** = le site garde le style prévu pour la place où la slide se retrouve.

---

## Comment une slide se retrouve sur le mur

Ce n’est **pas** : « je clique #12 et je mets un fichier dans #12 ».

C’est :

1. Tu mets tes visuels dans la **liste** CRM (ordre = haut en premier).  
2. Le site place **automatiquement** :  
   - 1ʳᵉ vidéo → souvent le **téléphone**  
   - 2ᵉ et 3ᵉ vidéo → **#06** et **#16**  
   - les photos → les autres cases libres, dans l’ordre  
3. S’il manque des visuels, il reste des **cadres vides** (numérotés chez l’admin).

Pour « déplacer » un visuel sur le mur : **monter ou descendre** sa ligne dans la liste (glisser-déposer si les boutons ne sont pas grisés).

---

## Pourquoi je n’arrive pas à modifier / enregistrer ?

### Ligne marquée « défaut code »

- Ce sont des visuels **d’exemple** livrés avec le site.  
- **Modifier** et **Supprimer** sont **désactivés**.  
- **Solution :** **Importer** des fichiers ou **Nouvelle slide**, puis travailler sur les lignes **« CRM »**.

### Le bouton Enregistrer ne fait rien ou erreur rouge

Vérifier dans l’ordre :

1. **Titre** rempli ?  
2. **Nouvelle slide** : une image a bien été choisie ?  
3. Message **Upload en cours** bien terminé avant Enregistrer ?  
4. Image pas trop lourde (**8 Mo** max après conversion) ?  
5. **Un seul onglet** CRM ouvert — si « conflit », attendre 3 secondes et réessayer.  
6. Toujours connecté en **admin** (pas session expirée).

### Problème côté hébergement (technique avancé)

L’enregistrement a besoin de :

- **Base Supabase** configurée sur l’environnement (local ou Vercel)  
- **Stockage R2** (fichiers images) configuré  

Sans ça, le serveur répond souvent par une erreur du type **stockage non configuré**. À régler dans les variables d’environnement / Vercel — pas dans l’écran Lookbook.

Si une personne technique est dispo : regarder dans le navigateur (F12 → Réseau) si **Enregistrer** envoie une requête en **erreur rouge** et noter le message.

---

## Liste de contrôle avant de rendre la main

- [ ] Les visuels à éditer sont en **CRM**, pas seulement « défaut code »  
- [ ] Photos en JPG/PNG corrects, pas énormes avant upload  
- [ ] Vidéos courtes, légères, liens .mp4 / .webm si besoin  
- [ ] Ordre de liste = ordre voulu sur le mur (1 = priorité téléphone)  
- [ ] Rafraîchir la boutique et contrôler sur **mobile** (téléphone + fluidité)  
- [ ] Vérifier en navigation **normale client** : pas de numéros visibles  

---

## Résumé pour le client / la prod

| Besoin | Où agir |
|--------|---------|
| Ajouter des photos | CRM Lookbook → Importer ou Nouvelle slide |
| Changer titre / légende | Modifier la slide |
| Changer l’image d’une slide CRM | Modifier → nouveau fichier → attendre upload → Enregistrer |
| Changer la place sur le mur | Réordonner la liste (pas le numéro #xx directement) |
| Ajouter une vidéo | Lien hébergé .mp4/.webm + ordre dans la liste (souvent aide technique) |
| Cases vides #19, #20… | Normal : ajouter plus de slides ou réordonner |

---

## Besoins futurs (pas encore sur le site)

- Envoyer une **vidéo** comme une photo, depuis le CRM  
- Choisir à la main : « cette slide = toujours cadre #12 »  

Pour l’instant, seul l’**ordre de la liste** pilote le mur.

---

*Document aligné sur la boutique actuelle : 28 cases collage + cadre #00, pastilles admin P/V, 6 cases en plus en bas du moodboard.*