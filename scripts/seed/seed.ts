/**
 * Seed initial : admin, globals (site-settings, navigation, footer, home, alerte).
 */
import 'dotenv/config'

import { getScriptPayload } from '../lib/payloadScript'

async function main() {
  const payload = await getScriptPayload()
  // Aucun identifiant par défaut : les deux variables sont obligatoires.
  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD
  if (!email || !password) {
    throw new Error(
      'SEED_ADMIN_EMAIL et SEED_ADMIN_PASSWORD sont obligatoires (aucune valeur par défaut). Les définir avant de lancer le seed.',
    )
  }

  const existing = await payload.find({
    collection: 'users',
    limit: 1,
    overrideAccess: true,
  })

  if (existing.totalDocs === 0) {
    await payload.create({
      collection: 'users',
      data: {
        email,
        password,
        fullName: 'Administrateur',
      },
      overrideAccess: true,
    })
    console.log(`[seed] Utilisateur admin créé : ${email}`)
  } else {
    console.log('[seed] Utilisateur déjà présent — skip création admin.')
  }

  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      communeName: 'Les Clefs',
      address: 'Mairie — 74230 Les Clefs',
      // Téléphone laissé vide volontairement : sera saisi depuis l'admin pour
      // respecter la validation de format (04 50 02 95 01, +33 4 50 02 95 01…).
      email: 'contact@mairie.example',
      primaryLinks: [
        { label: 'Démarches', url: '/demarches' },
        { label: 'Actualités', url: '/actualites' },
        { label: 'Contact', url: '/contact' },
      ],
    },
    overrideAccess: true,
  })
  console.log('[seed] Global site-settings mis à jour.')

  await payload.updateGlobal({
    slug: 'header-navigation',
    data: {
      items: [
        { label: 'Accueil', linkType: 'internal', internalPath: '/', order: 0 },
        {
          label: 'Le village',
          linkType: 'internal',
          internalPath: '/village',
          order: 1,
          children: [
            { label: 'Histoire des Clefs', linkType: 'internal', internalPath: '/village/histoire' },
            { label: 'Le blason', linkType: 'internal', internalPath: '/village/blason' },
            { label: 'Le pont romain', linkType: 'internal', internalPath: '/village/pont-romain' },
            { label: 'Les Clefs en images', linkType: 'internal', internalPath: '/village/en-images' },
          ],
        },
        {
          label: 'Mairie',
          linkType: 'internal',
          internalPath: '/mairie',
          order: 2,
          children: [
            { label: 'Élus', linkType: 'internal', internalPath: '/mairie/elus' },
            { label: 'Commissions', linkType: 'internal', internalPath: '/mairie/commissions' },
            { label: 'Agents municipaux', linkType: 'internal', internalPath: '/mairie/agents' },
            {
              label: 'Conseils municipaux',
              linkType: 'internal',
              internalPath: '/mairie/conseils-municipaux',
            },
            { label: 'Arrêtés du maire', linkType: 'internal', internalPath: '/mairie/arretes' },
            { label: 'Urbanisme', linkType: 'internal', internalPath: '/mairie/urbanisme' },
          ],
        },
        {
          label: 'Démarches',
          linkType: 'internal',
          internalPath: '/demarches',
          order: 3,
          children: [
            { label: 'Toutes les démarches', linkType: 'internal', internalPath: '/demarches' },
            {
              label: 'Démarches administratives',
              linkType: 'internal',
              internalPath: '/p/demarches-administratives',
            },
            {
              label: 'Enfance & scolarité',
              linkType: 'internal',
              internalPath: '/demarches/enfance-scolarite',
            },
            { label: 'Urbanisme', linkType: 'internal', internalPath: '/mairie/urbanisme' },
          ],
        },
        {
          label: 'Vie locale',
          linkType: 'internal',
          internalPath: '/associations',
          order: 4,
          children: [
            { label: 'Associations', linkType: 'internal', internalPath: '/associations' },
            { label: 'Loisirs', linkType: 'internal', internalPath: '/p/loisirs' },
            {
              label: 'Liens & numéros utiles',
              linkType: 'internal',
              internalPath: '/p/liens-numeros-utiles',
            },
          ],
        },
        {
          label: 'Actualités',
          linkType: 'internal',
          internalPath: '/actualites',
          order: 5,
          children: [
            { label: 'Toutes les actualités', linkType: 'internal', internalPath: '/actualites' },
            { label: 'Agenda', linkType: 'internal', internalPath: '/agenda' },
          ],
        },
        { label: 'Documents', linkType: 'internal', internalPath: '/documents', order: 6 },
        { label: 'Contact', linkType: 'internal', internalPath: '/contact', order: 7 },
      ],
    },
    overrideAccess: true,
  })
  console.log('[seed] Global header-navigation mis à jour.')

  await payload.updateGlobal({
    slug: 'footer',
    data: {
      columns: [
        {
          title: 'Mairie',
          links: [
            { label: 'Élus', href: '/mairie/elus' },
            { label: 'Démarches', href: '/demarches' },
          ],
        },
        {
          title: 'Infos',
          links: [
            { label: 'Actualités', href: '/actualites' },
            { label: 'Documents', href: '/documents' },
          ],
        },
      ],
      legalLinks: [{ label: 'Mentions légales', href: '/mentions-legales' }],
      copyright: `© ${new Date().getFullYear()} Mairie des Clefs`,
    },
    overrideAccess: true,
  })
  console.log('[seed] Global footer mis à jour.')

  await payload.updateGlobal({
    slug: 'home-page',
    data: {
      title: 'Accueil',
      hero: {
        heading: 'Bienvenue aux Clefs',
        subheading: 'Site en cours de migration — contenu éditable ici.',
      },
    },
    draft: false,
    overrideAccess: true,
  })
  console.log('[seed] Global home-page mis à jour (publié).')

  await payload.updateGlobal({
    slug: 'alert-banner',
    data: {
      enabled: false,
      severity: 'info',
    },
    overrideAccess: true,
  })
  console.log('[seed] Global alert-banner (désactivé).')

  console.log('[seed] Terminé.')
  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
