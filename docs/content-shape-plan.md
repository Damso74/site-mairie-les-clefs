# Plan de retouche éditoriale — structure et liens manquants

Ce plan cible **uniquement les pages détectées comme faibles** par les audits automatiques. Les 23 autres pages sont déjà structurées correctement et n'ont rien à retoucher.

## Méthode

1. Lancer les audits pour vérifier l'état :

```bash
npm run audit:content-shape  # détecte murs de texte et absence de CTA
npm run audit:pricing        # détecte tarifs en prose non structurés
```

2. Retoucher **uniquement** dans `/admin` (pas de script — le risque de corrompre la structure Lexical est trop élevé sur ce volume faible).

3. Relancer les audits pour valider.

## Règle d'or

**Aucune refonte visuelle globale.** Ce sont des retouches éditoriales **chirurgicales** : ajouter une URL dans une phrase existante, découper un long paragraphe en 2-3 H2. Le design system reste intact.

---

## Prio 1 — Liens manquants critiques (bloquant service)

Ces pages parlent d'un service externe essentiel mais ne renvoient nulle part. Le visiteur finit sur une impasse.

### `procedures/ret` — Régie d'Électricité de Thônes

- **Action** : dans le paragraphe qui cite la RET, sélectionner « Régie d'Électricité de Thônes » → ajouter le lien `https://www.ret.fr/`
- **Bonus** : ajouter aussi le numéro de téléphone cliquable : `tel:+33450321717` sur « 04 50 32 17 17 »

### `procedures/listes-electorales` — Inscription sur les listes électorales

- **Action** : sur la mention « service-public.gouv.fr » (si absente, l'ajouter), lier vers `https://www.service-public.gouv.fr/particuliers/vosdroits/R16396` (téléservice d'inscription)
- **Bonus** : ajouter « Vérifier mon inscription » → `https://www.service-public.gouv.fr/particuliers/vosdroits/R51788`

---

## Prio 2 — Liens manquants (confort)

### `procedures/location-salle-fetes`

- Texte long (1001 car.) sans aucun lien.
- **Action** : si un règlement / contrat type existe en PDF, l'uploader dans Payload (collection `documents`) et l'insérer via le champ **pièces jointes** (le template rend déjà l'`AttachmentList`).
- Si pas de règlement formalisé pour l'instant : **laisser en l'état** (un simple contact mairie suffit).

### `procedures/location-salle-polyvalente` (Le Château)

- Même cas que ci-dessus.
- **Action** : idem — règlement PDF en pièce jointe si disponible.

### `page/subventions`

- Texte long (1439 car.) avec listes mais aucun lien.
- **Action** : si les subventions citées renvoient à des arrêtés ou délibérations déjà en base (collection `documents`, type `arrete_maire` ou `conseil_municipal`), les rattacher en pièces jointes.
- Sinon : **laisser en l'état**, c'est un bilan historique, pas un guide de démarche.

### `page/histoire`

- 4383 caractères, bien structuré (1 H2, 4 H3, 3 listes), mais 0 lien.
- **C'est un récit**, un lien n'est pas indispensable. **Ne rien faire** sauf si tu veux ajouter une source (ex. lien vers l'AD74 ou la société d'histoire locale).

---

## Prio 3 — Restructuration

### `page/blason-des-clefs` — **✅ FAIT**

- **Avant** : 2757 caractères, 0 titre, 0 liste, 0 lien (mur de texte).
- **Après** : 2859 caractères, **4 H2, 1 H3, 1 liste à puces**, citation héraldique en italique.
- **Comment** : via le seed idempotent `npm run seed:blason`. Le script ne réécrit que si la page est encore le mur de texte legacy (détection par longueur + absence totale de structure) ; `--force` permet de redéployer le patron même si un rédacteur a retouché manuellement.
- **Sections** :
  1. `## Origine et devise héraldique` (+ citation en italique)
  2. `## De « les Clets » aux « Clefs »`
  3. `## Une famille noble du comté de Genève`
  4. `## Symbolique des cinq étoiles d'azur` (+ liste des 3 hypothèses)
  5. `### Rédaction` (signature Evelyne POYET-MOREUL)

Si tu veux modifier le texte, va dans `/admin` → Pages → **Le blason des Clefs** → Contenu. Ne relance **pas** `seed:blason` sans `--force`, sinon tu perdras tes retouches (la garde-fou détecte bien les mains humaines et conserve le travail, mais autant ne pas tester sur de la prod).

---

## Tableaux de prix (`PricingTable`)

### État actuel

3 tableaux en place, cohérents avec le périmètre tarifaire de la commune :

| Page | Lignes | État |
|---|---|---|
| Location salle des fêtes | 14 | OK |
| Location salle polyvalente Le Château | 7 | OK |
| Périscolaire | 2 | OK |

### Faut-il en créer d'autres ?

**Non.** L'audit `npm run audit:pricing` liste 16 pages dont le texte mentionne « tarif » ou « € ». Analyse manuelle :

- **11 sont des faux positifs** (historique du blason, numéros de secours, texte héraldique, renvois génériques, etc.).
- **5 sont des renvois vers un service extérieur** (CCVT transport, APE restaurant scolaire, RET électricité…). Ces tarifs ne doivent **pas** être dupliqués ici : ils ne sont pas de la compétence communale et risqueraient d'être obsolètes. Un **lien vers la source** (couvert par Prio 1 & 2) suffit.

Conclusion : **ne pas créer de nouveau `PricingTable`**. La règle reste : « un tableau de tarifs ne se justifie que si la commune fixe elle-même les montants ».

---

## Budget temps estimé

| Action | Temps |
|---|---|
| Prio 1 (RET + service-public.fr) | 5 min |
| Prio 2 (si règlements PDF existent) | 10-30 min selon dispo |
| Prio 3 (restructuration blason) | 15-20 min |

**Total : ~30 min à 1 h** de travail en admin pour couvrir toutes les retouches utiles.

---

## Validation finale

Après toutes les retouches, relancer :

```bash
npm run audit:content-shape
```

État actuel (après seed du blason) : **7 pages flaggées, toutes en `long-no-cta`, 0 en `wall-of-text`**. Objectif final : passer à **≤ 4** après les actions Prio 1 & 2 manuelles (Histoire et Subventions peuvent légitimement rester sans lien — ce sont des pages de bilan / récit, pas des démarches).
