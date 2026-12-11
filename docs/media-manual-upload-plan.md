# Plan d'upload manuel des images

Les scripts d'import automatique ne téléchargent plus d'images côté legacy (source éteinte). Ce qui manque doit être uploadé manuellement dans Payload.

## Diagnostic actuel

Auditez à tout moment avec :

```bash
npm run audit:media        # rattachements + manques par collection
npm run audit:media:usage  # poids, dimensions et réutilisations par image
```

Résultat au 20/04/2026 :

| Zone | Présent | Attendu | Reste à uploader |
|---|---|---|---|
| Accueil — bandeau (hero) | 1 (à améliorer, voir §Hero) | 1 | — |
| Logo / blason (header) | 1 | 1 | — |
| Photos élus | 5 | 15 | **10** |
| Photos agents | 0 | 9 | **9** |
| Logos associations | 2 | 11 | **9** |
| Actualités (heroImage) | 77 | — | — |
| Documents (PDF) | 218 | — | — |

**La collection `media` ne contient aucun média orphelin** : tous les fichiers uploadés sont déjà rattachés à un contenu. Pas de script d'auto-matching à écrire.

## Hero de la page d'accueil — à remplacer

Image actuelle : `lesclefs1.jpg`, **955 × 600 px**, 137 Ko. Trop petite : elle sera upscalée et floue sur grand écran (1920 px et plus). C'est la première impression du site, donc prioritaire.

Cible :

- Photo horizontale du village / des Aravis (vue dégagée, entrée du village, vallée, vue aérienne).
- **Minimum 1600 × 1200 px, ratio 4:3**, format JPEG, 200–300 Ko.
- Pas de texte incrusté, pas de logo, pas de copyright tiers (photo libre, photo commune, photo offerte avec cession).

Procédure :

1. Admin → Collection `media` → Nouveau média, `alt` = ex. « Les Clefs, vue de la vallée ».
2. Globaux → Page d'accueil → Bandeau → Image → sélectionner le nouveau média → Sauvegarder.
3. Aller sur `/`, vérifier le rendu desktop + mobile. Relancer `npm run audit:media:usage` et confirmer que le hero n'est plus en dessous de 1200 × 900.

Tant que ce remplacement n'est pas fait, l'image actuelle reste acceptable en attendant — pas de fallback intermédiaire requis.

## Images d'actualités lourdes — pas d'action, mais règle pour les suivantes

12 images d'actualités dépassent 300 Ko en base (la plus lourde : `sedd.png` à 769 Ko). **Ce n'est pas un souci côté visiteur** : `next/image` + `sharp` réencode en WebP/AVIF à la volée, le navigateur ne reçoit jamais ces tailles. Aucune retouche à faire sur l'existant.

Règle pour les prochains uploads, afin de ne pas alourdir `media/` inutilement :

- Viser **≤ 250 Ko à l'upload** pour une affiche ou illustration d'actu.
- Redimensionner à **1600 px de large maximum** avant upload si la source est une affiche haute définition.
- Préférer JPEG à PNG pour les photos / affiches en aplats photographiques (compression plus efficace).
- Garder PNG pour les logos et visuels avec transparence / texte net uniquement.

Un seul média dépasse 2000 px et pourrait être redimensionné si l'occasion se présente : `lesclefs-fetemusique.jpg` (1587 × 2245). Non bloquant.

## Personnes / entités concernées

### Élus sans photo (10)

Convention de nom : `elu-<nom>.jpg`

- Violette Barthélemy (`violette-barthelemy`)
- Olivier Aubin (`olivier-aubin`)
- Aurélie Roussel (`aurelie-roussel`)
- François Hiolle (`francois-hiolle`)
- Philippe Gauthier (`philippe-gauthier`)
- Marie-Françoise Maistre Bazin Roy (`marie-francoise-maistre-bazin-roy`)
- Elisabeth Martin (`elisabeth-martin`)
- Patrice Angelloz-Nicoud (`patrice-angelloz-nicoud`)
- Roselyne Da Rugna (`roselyne-da-rugna`)
- Daniel Duret (`daniel-duret`)

### Agents municipaux sans photo (9)

Convention : `agent-<nom>.jpg`

- Liste nominative retirée de la version publique : la consulter dans l’admin Payload (collection des agents municipaux, filtre « sans photo »).

### Associations sans logo (9)

Convention : `logo-<slug-asso>.png` ou `.svg`

- Club de l'Âge d'Or (`club-age-dor`)
- ACCA des Clefs (`acca-des-clefs`)
- Comité de Belchamp (`comita-de-belchamp`)
- Association des moutonniers (`association-des-moutonniers`)
- Amicale des sapeurs-pompiers (`amicale-des-sapeurs-pompiers`)
- Tennis Club des Clefs (`tennis-club-des-clefs`)
- Anciens Combattants (`anciens-combattants`)
- L'For du Tosbrand (`four-de-montisbrand`)
- Le Four du Cropt (`four-du-cropt`)

## Priorité d'upload (par impact)

### Priorité 1 — complétion des portraits élus

Un trombinoscope partiel (5/15) est moins lisible que pas de trombinoscope du tout. Viser 100 % ou rien.

### Priorité 2 — logos d'associations

9 fiches affichent encore le fallback initiales. Les logos existent probablement côté bureau associatif.

### Priorité 3 — agents municipaux

Cosmétique. Le `StaffCard` reste propre sans photo.

## Procédure d'upload

1. Aller dans `/admin`.
2. Collection `media` → **Créer un nouveau Média**, renseigner `alt` (obligatoire pour l'accessibilité).
3. Aller sur le contenu cible (élu, association, agent…).
4. Champ image → sélectionner le média uploadé.
5. Sauvegarder.

Payload + `sharp` gèrent la variante (fill / object-cover) automatiquement côté front via `getMediaUrl`. Aucun code à toucher : `PersonCard`, `StaffCard`, `AssociationCard` basculent du fallback à la vraie image dès que le champ est rempli.

## Formats et poids conseillés

| Usage | Format | Dimension | Poids max |
|---|---|---|---|
| Hero | JPEG | 1600×1200 | 300 Ko |
| Portrait | JPEG | 600×600 | 120 Ko |
| Logo asso | SVG ou PNG | 512×512 | 100 Ko |
| Illustration actu | JPEG | 1600×900 | 250 Ko |

Viser « pas énorme à l'upload » ; `sharp` redimensionne à la volée.

## Règles

- ❌ Ne pas uploader d'images sous copyright non cédées à la commune.
- ❌ Ne pas oublier le champ `alt` (accessibilité + SEO).
- ❌ Ne pas supprimer un média utilisé ailleurs (orphelinage dans Payload).
- ✅ Relancer `npm run audit:media` après une campagne d'upload pour vérifier la couverture.
