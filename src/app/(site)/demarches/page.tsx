import { ContentGrid } from '@/components/site/ContentGrid'
import { PageHero } from '@/components/site/PageHero'
import { ProcedureCard } from '@/components/site/ProcedureCard'
import { EmptyState } from '@/components/ui/empty-state'
import { Section } from '@/components/ui/section'
import { getPayloadInstance } from '@/lib/payload'
import { groupProceduresByCategory } from '@/lib/procedures'
import type { Procedure } from '@/payload-types'

export default async function DemarchesListPage() {
  const payload = await getPayloadInstance()
  const res = await payload.find({
    collection: 'procedures',
    where: { _status: { equals: 'published' } },
    sort: 'title',
    limit: 500,
    pagination: false,
  })

  const docs = res.docs as Procedure[]
  const groups = groupProceduresByCategory(docs)

  return (
    <>
      <PageHero
        eyebrow="Vos démarches"
        title="Démarches"
        subtitle="Toutes les démarches administratives de la commune, regroupées par thématique."
        breadcrumbs={[{ label: 'Accueil', href: '/' }, { label: 'Démarches' }]}
      />
      <Section>
        {docs.length === 0 ? (
          <EmptyState
            title="Aucune démarche publiée"
            description="Importez la matrice de migration ou créez des fiches dans l’admin."
          />
        ) : (
          <>
            <p className="mb-8 text-sm text-(--color-muted-foreground)">
              {docs.length} démarche{docs.length > 1 ? 's' : ''} disponible
              {docs.length > 1 ? 's' : ''}, classée{docs.length > 1 ? 's' : ''} par thématique.
            </p>

            <div className="space-y-12">
              {groups.map(({ category, items }) => {
                const Icon = category.Icon
                return (
                  <section key={category.key} aria-labelledby={`cat-${category.key}`}>
                    <header className="mb-5 flex items-start gap-3">
                      <span
                        aria-hidden
                        className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-700"
                      >
                        <Icon className="size-5" />
                      </span>
                      <div>
                        <h2
                          id={`cat-${category.key}`}
                          className="inline-flex items-center gap-2 text-xl font-semibold text-neutral-900"
                        >
                          {category.label}
                          <span className="rounded-full bg-(--color-muted) px-2 py-0.5 text-xs font-medium text-(--color-muted-foreground)">
                            {items.length}
                          </span>
                        </h2>
                        <p className="mt-0.5 text-sm text-(--color-muted-foreground)">
                          {category.description}
                        </p>
                      </div>
                    </header>
                    <ContentGrid cols={3}>
                      {items.map((doc) => (
                        <li key={doc.id}>
                          <ProcedureCard
                            title={doc.title}
                            slug={doc.slug}
                            summary={doc.summary}
                            migrationStub={doc.migrationStub}
                            showCategory={false}
                          />
                        </li>
                      ))}
                    </ContentGrid>
                  </section>
                )
              })}
            </div>
          </>
        )}
      </Section>
    </>
  )
}
