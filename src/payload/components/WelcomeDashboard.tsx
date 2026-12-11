import React from 'react'

/**
 * Composant serveur affiché en tête du tableau de bord admin (route `/admin`).
 *
 * Objectif : offrir à un utilisateur non technique des raccourcis rapides pour
 * les tâches les plus fréquentes (publier une actualité, mettre à jour le
 * bandeau d'alerte, programmer un conseil municipal) et un rappel visuel
 * sobre de l'identité du site.
 *
 * Styles : on ne charge aucun CSS externe, on utilise les variables CSS déjà
 * définies par Payload (`--theme-elevation-*`) pour rester cohérent avec le
 * reste de l'admin, clair ou sombre.
 */

type Shortcut = {
  href: string
  title: string
  description: string
}

const SHORTCUTS: Shortcut[] = [
  {
    href: '/admin/collections/news/create',
    title: 'Publier une actualité',
    description: 'Article à paraître sur la page d’accueil et dans /actualites.',
  },
  {
    href: '/admin/collections/events/create',
    title: 'Programmer un événement',
    description: 'Conseil municipal, fête de village, réunion d’association…',
  },
  {
    href: '/admin/globals/alert-banner',
    title: 'Bandeau d’alerte',
    description: 'Message urgent affiché en haut de toutes les pages.',
  },
  {
    href: '/admin/collections/documents/create',
    title: 'Déposer un document',
    description: 'Délibération, arrêté, plan d’urbanisme, brochure.',
  },
  {
    href: '/admin/globals/site-settings',
    title: 'Paramètres du site',
    description: 'Adresse, téléphone, horaires, réseaux sociaux.',
  },
  {
    href: '/admin/globals/home-page',
    title: 'Page d’accueil',
    description: 'Titre, bandeau hero, blocs de raccourcis.',
  },
]

const linkStyle: React.CSSProperties = {
  display: 'block',
  padding: '1rem 1.1rem',
  borderRadius: 'var(--style-radius-s, 6px)',
  border: '1px solid var(--theme-elevation-100)',
  background: 'var(--theme-elevation-0)',
  color: 'inherit',
  textDecoration: 'none',
  transition: 'background 0.15s ease, border-color 0.15s ease',
}

export default function WelcomeDashboard() {
  return (
    <section
      aria-labelledby="welcome-dashboard-heading"
      style={{
        margin: '0 0 2.5rem',
        padding: '1.5rem 1.75rem',
        borderRadius: 'var(--style-radius-m, 8px)',
        background: 'var(--theme-elevation-50)',
        border: '1px solid var(--theme-elevation-100)',
      }}
    >
      <header style={{ marginBottom: '1rem' }}>
        <h2
          id="welcome-dashboard-heading"
          style={{ margin: 0, fontSize: '1.2rem', lineHeight: 1.3 }}
        >
          Bienvenue dans l’espace de rédaction
        </h2>
        <p
          style={{
            margin: '0.35rem 0 0',
            color: 'var(--theme-elevation-500)',
            fontSize: '0.92rem',
          }}
        >
          Commencez par un des raccourcis ci-dessous, ou utilisez le menu de gauche pour accéder
          à toutes les rubriques.
        </p>
      </header>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '0.75rem',
        }}
      >
        {SHORTCUTS.map((shortcut) => (
          <a key={shortcut.href} href={shortcut.href} style={linkStyle}>
            <strong style={{ display: 'block', marginBottom: '0.25rem' }}>{shortcut.title}</strong>
            <span style={{ fontSize: '0.88rem', color: 'var(--theme-elevation-500)' }}>
              {shortcut.description}
            </span>
          </a>
        ))}
      </div>
      <footer
        style={{
          marginTop: '1.25rem',
          paddingTop: '1rem',
          borderTop: '1px solid var(--theme-elevation-100)',
          fontSize: '0.82rem',
          color: 'var(--theme-elevation-500)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.75rem 1.5rem',
        }}
      >
        <span>
          <strong style={{ color: 'var(--theme-elevation-700)' }}>Besoin d’aide ?</strong> Les
          brouillons sont enregistrés automatiquement ; publiez avec le bouton vert en haut à
          droite.
        </span>
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          style={{ color: 'var(--theme-success-600)', textDecoration: 'none', fontWeight: 500 }}
        >
          Ouvrir le site public ↗
        </a>
      </footer>
    </section>
  )
}
