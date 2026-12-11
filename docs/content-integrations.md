# Intégration PDFs, contacts et URLs dans les contenus

Objectif : rendre **visibles et cliquables** les éléments critiques des contenus
(pièces jointes, coordonnées, liens externes) sans imposer au rédacteur de
gérer ça à la main dans le rich text.

## 1. Pièces jointes (PDFs) — `attachments`

### Schéma

Champ `array` réutilisable dans `src/payload/fields/attachments.ts` :

```ts
{
  name: 'attachments',
  type: 'array',
  fields: [
    { name: 'file', type: 'upload', relationTo: 'media', required: true },
    { name: 'label', type: 'text' },
    { name: 'description', type: 'textarea' },
  ],
}
```

Appliqué sur :

- `procedures` → règlements, formulaires, plans, barèmes
- `news` → arrêtés, affiches, dossiers complets

### Rendu front

Composant `AttachmentList` (`src/components/site/AttachmentList.tsx`) :

- Carte encadrée avec titre **« Pièces jointes »**
- Une ligne par fichier : icône `FileText`/`Image`, libellé, taille, extension, bouton `Download`
- Le libellé tombe sur le nom du fichier si vide
- Liens ouverts en nouvel onglet avec `download`

### Admin

1. Ouvrir une démarche ou une actualité
2. Dérouler la section « Pièces jointes »
3. « Ajouter une pièce jointe » → uploader le PDF dans `media`
4. Optionnel : renseigner un libellé lisible (« Règlement intérieur 2026 »)

## 2. Contact structuré — `contact`

### Schéma

Champ `group` réutilisable dans `src/payload/fields/contact.ts` :

```ts
{
  name: 'contact',
  type: 'group',
  fields: [
    { name: 'phone', type: 'text' },
    { name: 'email', type: 'email' },
    { name: 'address', type: 'textarea' },
    { name: 'websiteUrl', type: 'text' },
    { name: 'websiteLabel', type: 'text' },
    { name: 'note', type: 'textarea' },
  ],
}
```

Appliqué sur :

- `procedures` (remplace `contactHint`, gardé en secours)
- `elected-officials`
- `municipal-staff`
- `associations`

### Migration automatique

Script : `npm run migrate:contact-hints`

Parse le `contactHint` texte des 19 procédures existantes pour remplir
`contact.phone`, `contact.email`, `contact.address`, `contact.websiteLabel`.
Non destructif : si `contact` est déjà rempli manuellement, rien n'est écrasé.

### Rendu front

Composant `ContactBlock` (`src/components/site/ContactBlock.tsx`) :

- Téléphone → cliquable (`tel:`), icône `Phone`
- Mail → cliquable (`mailto:`), icône `Mail`
- Adresse → multilignes, icône `MapPin`
- Note → italique gris clair
- Site web → bouton `Accéder au service` avec icône `ArrowUpRight`

## 3. Liens dans le rich text Lexical

Traitement **100% CSS** dans `src/styles/globals.css` sur `.prose-cms a` :

### Liens externes (`href^="http"`)

Icône `↗` discrète inline à la fin du lien, via `mask` SVG.
Ne nécessite aucun travail du rédacteur.

### Liens vers un PDF (`.pdf`, `.pdf?...`, `.pdf#...`)

Transformés automatiquement en **bouton discret** :

- fond `--color-primary-50`
- bordure `--color-primary-200`
- texte `--color-primary-800`
- icône `Download` en préfixe
- pas d'icône `↗` (on désactive le `::after`)

Avantages :
- aucune modification de la donnée Lexical
- fonctionne pour les imports legacy
- cohérent avec `AttachmentList` visuellement

## Ordre d'affichage type (fiche démarche)

1. Hero (titre, chapô, fil d'Ariane)
2. `LexicalRich` (contenu long)
3. `AttachmentList` (pièces jointes structurées)
4. `UsefulLinks` (liens externes officiels)
5. `PricingTable` (tarifs)
6. `ContactBlock` (coordonnées du service)
7. Bloc « Besoin d'aide » (CTA mairie)
8. Retour liste + source legacy

## Vérification

```bash
npm run lint              # TypeScript
npm run recette:smoke     # 31 checks HTTP
```

À valider visuellement :
- `/demarches/passeport` → téléphone cliquable, adresse multilignes, bouton Synbird
- `/demarches/carte-nationale-identite` → idem
- `/demarches/ordures-menageres` → tous les champs contact visibles
- n'importe quelle actu avec un PDF en pièce jointe

## Prochains gains possibles (non faits)

- Peupler `attachments` via script pour les actus qui pointent vers un PDF
  déjà dans `media` (matching par nom de fichier)
- Étendre `contact` aux globals (`site-settings`) pour factoriser l'adresse de
  la mairie
- Ajouter un champ `socialLinks` pour assos / élus
