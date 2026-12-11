type Props = {
  url?: string | null
  label?: string
  className?: string
}

// Affichage public volontairement désactivé : la mention "Source d'origine"
// ne doit plus apparaître côté site. La valeur `legacyUrl` reste conservée
// en base (cf. AGENTS.md) et lisible par les scripts d'import.
// Le composant est laissé en place pour préserver la signature et les usages
// existants sans casser le build.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function LegacySourceNote(_props: Props) {
  return null
}
