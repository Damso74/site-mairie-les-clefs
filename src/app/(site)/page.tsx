import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, CalendarDays, FileText, MapPin, Megaphone, Stamp } from 'lucide-react'

import { ContentGrid } from '@/components/site/ContentGrid'
import { FeaturedNewsCard } from '@/components/site/FeaturedNewsCard'
import { HeroFallback } from '@/components/site/HeroFallback'
import { HubCard } from '@/components/site/HubCard'
import { LexicalRich } from '@/components/site/LexicalRich'
import { NewsCard } from '@/components/site/NewsCard'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Section, SectionHeader } from '@/components/ui/section'
import { formatDate } from '@/lib/dates'
import { getMediaUrl } from '@/lib/media'
import { getPayloadInstance } from '@/lib/payload'
import { buildSeoMetadata } from '@/lib/seo-metadata'
import type { Event as EventDoc, HomePage as HomePageGlobal, News } from '@/payload-types'

const QUICK_LINKS = [
  {
    title: 'Démarches',
    description: 'État civil, urbanisme, vie pratique.',
    href: '/demarches',
    Icon: Stamp,
  },
  {
    title: 'Actualités',
    description: 'L’actualité de la commune.',
    href: '/actualites',
    Icon: Megaphone,
  },
  {
    title: 'Documents',
    description: 'Arrêtés, délibérations, brochures.',
    href: '/documents',
    Icon: FileText,
  },
]

export async function generateMetadata(): Promise<Metadata> {
  try {
    const payload = await getPayloadInstance()
    const home = (await payload.findGlobal({ slug: 'home-page', depth: 1 })) as HomePageGlobal
    return buildSeoMetadata({
      doc: home,
      fallbackTitle: 'Les Clefs — Mairie et vie locale',
      fallbackDescription:
        home?.hero?.subheading ??
        'Entre Annecy et la vallée de Thônes, retrouvez vos démarches, l’actualité de la commune et la vie du village.',
      fallbackImage: home?.hero?.image,
      canonicalPath: '/',
      openGraphType: 'website',
    })
  } catch {
    return { title: 'Les Clefs — Mairie et vie locale' }
  }
}

export default async function HomePage() {
  const payload = await getPayloadInstance()
  let home: HomePageGlobal | null = null
  let latestNews: News[] = []
  let nextEvents: EventDoc[] = []
  try {
    home = (await payload.findGlobal({ slug: 'home-page', depth: 1 })) as HomePageGlobal

    const featuredNews = await payload.find({
      collection: 'news',
      where: {
        and: [
          { _status: { equals: 'published' } },
          { isCanonical: { equals: true } },
          { featured: { equals: true } },
        ],
      },
      sort: '-publishedAt',
      limit: 4,
      depth: 1,
    })

    let combined = featuredNews.docs as News[]
    if (combined.length < 4) {
      const excludedIds = combined.map((n) => n.id)
      const filler = await payload.find({
        collection: 'news',
        where: {
          and: [
            { _status: { equals: 'published' } },
            { isCanonical: { equals: true } },
            ...(excludedIds.length > 0
              ? [{ id: { not_in: excludedIds } }]
              : []),
          ],
        },
        sort: '-publishedAt',
        limit: 4 - combined.length,
        depth: 1,
      })
      combined = [...combined, ...(filler.docs as News[])]
    }
    latestNews = combined
    const now = new Date().toISOString()
    const events = await payload.find({
      collection: 'events',
      where: {
        and: [
          { _status: { equals: 'published' } },
          { sourceKind: { not_equals: 'legacy_hub' } },
          { start: { greater_than_equal: now } },
        ],
      },
      sort: 'start',
      limit: 3,
    })
    nextEvents = events.docs as EventDoc[]
  } catch {
    /* fallback silencieux : on affiche ce qu'on peut */
  }

  const hero = home?.hero
  const heading =
    (hero?.heading?.trim() ? hero.heading : null) ??
    (home?.title?.trim() ? home.title : null) ??
    'Les Clefs, village des Aravis'
  const subheading =
    hero?.subheading ??
    'Entre Annecy et la vallée de Thônes, retrouvez ici vos démarches, l’actualité de la commune et la vie du village.'
  const heroImg = getMediaUrl(hero?.image)

  return (
    <>
      <section className="relative overflow-hidden border-b border-(--color-border) bg-gradient-to-b from-primary-50 to-(--color-card)">
        <div className="container-page grid gap-10 py-12 md:grid-cols-[1.3fr_1fr] md:items-center md:gap-12 md:py-20">
          <div className="max-w-2xl">
            <p className="mb-3 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-(--color-primary)">
              <span
                aria-hidden
                className="inline-block h-px w-6 bg-(--color-primary)"
              />
              Commune des Clefs — Haute-Savoie
            </p>
            <h1 className="text-balance text-4xl font-semibold leading-[1.1] tracking-tight text-neutral-900 md:text-5xl lg:text-6xl">
              {heading}
            </h1>
            <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-(--color-muted-foreground) md:text-lg">
              {subheading}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/demarches">
                  Démarches en ligne
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link href="/contact">Nous contacter</Link>
              </Button>
            </div>
          </div>
          {heroImg ? (
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl shadow-lg ring-1 ring-black/5">
              <Image
                src={heroImg}
                alt=""
                fill
                priority
                sizes="(min-width: 768px) 42vw, 100vw"
                className="object-cover"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/10 via-transparent to-transparent"
              />
            </div>
          ) : (
            <HeroFallback className="hidden md:block" />
          )}
        </div>
      </section>

      <Section>
        <SectionHeader
          eyebrow="Accès rapide"
          title="L’essentiel en quelques clics"
          description="Les services les plus demandés par les habitants."
        />
        <ContentGrid cols={3}>
          {QUICK_LINKS.map((q) => (
            <li key={q.href}>
              <HubCard
                href={q.href}
                title={q.title}
                description={q.description}
                Icon={q.Icon}
                cta="Explorer"
              />
            </li>
          ))}
        </ContentGrid>
      </Section>

      {home?.intro ? (
        <Section width="narrow">
          <LexicalRich data={home.intro} />
        </Section>
      ) : null}

      {home?.highlightBlocks?.length ? (
        <Section>
          <SectionHeader title="À retenir" />
          <ContentGrid cols={3}>
            {home.highlightBlocks.map((b, i) => (
              <li key={i}>
                <Card className="h-full">
                  <CardContent className="flex h-full flex-col gap-3 p-5">
                    {b.title ? (
                      <h3 className="text-base font-semibold text-neutral-900">
                        {b.title}
                      </h3>
                    ) : null}
                    {b.body ? <LexicalRich data={b.body} className="text-sm" /> : null}
                    {b.linkLabel && b.linkHref ? (
                      <Link
                        href={b.linkHref}
                        className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-(--color-primary) hover:underline"
                      >
                        {b.linkLabel}
                        <ArrowRight className="size-4" aria-hidden />
                      </Link>
                    ) : null}
                  </CardContent>
                </Card>
              </li>
            ))}
          </ContentGrid>
        </Section>
      ) : null}

      {latestNews.length > 0 ? (
        <Section>
          <SectionHeader
            title="Actualités récentes"
            description="Suivre la vie de la commune."
            actions={
              <Button asChild variant="secondary">
                <Link href="/actualites">Toutes les actualités</Link>
              </Button>
            }
          />
          <div className="mb-6">
            <FeaturedNewsCard
              title={latestNews[0].title}
              slug={latestNews[0].slug}
              publishedAt={latestNews[0].publishedAt}
              excerpt={latestNews[0].excerpt}
              heroImage={latestNews[0].heroImage}
            />
          </div>
          {latestNews.length > 1 ? (
            <ContentGrid cols={3}>
              {latestNews.slice(1, 4).map((n) => (
                <li key={n.id}>
                  <NewsCard
                    title={n.title}
                    slug={n.slug}
                    publishedAt={n.publishedAt}
                    excerpt={n.excerpt}
                    heroImage={n.heroImage}
                  />
                </li>
              ))}
            </ContentGrid>
          ) : null}
        </Section>
      ) : null}

      {nextEvents.length > 0 ? (
        <Section>
          <SectionHeader
            eyebrow="Agenda"
            title="Prochains rendez-vous"
            description="Les événements organisés sur la commune."
            actions={
              <Button asChild variant="secondary">
                <Link href="/agenda">Tout l’agenda</Link>
              </Button>
            }
          />
          <ContentGrid cols={3}>
            {nextEvents.map((e) => (
              <li key={e.id}>
                <Card className="h-full">
                  <CardContent className="flex h-full flex-col gap-3 p-5">
                    <div className="inline-flex w-fit items-center gap-1.5 rounded-md bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-800">
                      <CalendarDays className="size-3.5" aria-hidden />
                      {formatDate(e.start) ?? 'À venir'}
                    </div>
                    <h3 className="text-base font-semibold text-neutral-900">
                      <Link
                        href={`/agenda/${e.slug}`}
                        className="hover:text-(--color-primary) hover:underline"
                      >
                        {e.title}
                      </Link>
                    </h3>
                    {e.location ? (
                      <p className="flex items-start gap-1.5 text-sm text-(--color-muted-foreground)">
                        <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                        <span>{e.location}</span>
                      </p>
                    ) : null}
                    <Link
                      href={`/agenda/${e.slug}`}
                      className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-(--color-primary) hover:underline"
                    >
                      En savoir plus
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ContentGrid>
        </Section>
      ) : null}
    </>
  )
}
