import { Metadata } from 'next'
import type { ReactNode } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import ScrollReveal from '../../components/ScrollReveal'
import { typeLabel } from '../../components/ProjectRow'
import { getProjectBySlug, getAllSlugs, projects } from '../../data/projects'
import { getDiagrams } from '../../data/diagrams'
import { DiagramFigure } from '../../components/Diagram'
import JsonLd from '../../components/JsonLd'
import { site, absoluteUrl, ogImage } from '../../data/site'

interface Props {
  params: { slug: string }
}

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }))
}

export function generateMetadata({ params }: Props): Metadata {
  const project = getProjectBySlug(params.slug)
  if (!project) {
    return { title: 'Project Not Found' }
  }
  const url = `/projects/${project.slug}`
  const title = `${project.title}: ${project.category} case study`
  const image = ogImage(project.slug, `${project.title} case study by ${site.name}`)
  return {
    title,
    description: project.description,
    keywords: [project.title, project.category, ...project.tech],
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      siteName: site.name,
      locale: site.locale,
      title: `${title} — ${site.name}`,
      description: project.description,
      authors: [site.name],
      tags: project.tech,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} — ${site.name}`,
      description: project.description,
      images: [image],
    },
  }
}

function ProseBlock({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="flex flex-col gap-5 text-[17px] font-normal leading-[29px] text-[rgba(255,255,255,0.68)] max-w-[760px]">
      {paragraphs.map((p, i) => (
        <p key={i} dangerouslySetInnerHTML={{ __html: p.replace(/\n/g, '<br/>') }} />
      ))}
    </div>
  )
}

function SectionImage({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="mt-8 w-full rounded-[5px] overflow-hidden bg-[#1A1A1A] border border-[rgba(255,255,255,0.06)]">
      <img src={src} alt={alt} className="w-full h-auto object-cover" loading="lazy" />
    </div>
  )
}

function Section({
  id,
  num,
  title,
  children,
}: {
  id: string
  num: number
  title: string
  children: ReactNode
}) {
  return (
    <section className="py-10 border-t border-[rgba(255,255,255,0.08)] first:border-t-0 first:pt-0 scroll-mt-28 reveal" id={id}>
      <span className="font-mono text-[13px] text-[rgba(255,255,255,0.4)]">{String(num).padStart(2, '0')}</span>
      <h2 className="text-[28px] max-md:text-[24px] font-medium leading-9 text-white mt-1 mb-4 tracking-[-0.01em]">
        {title}
      </h2>
      {children}
    </section>
  )
}

function ExternalIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M12 8.66667V12.6667C12 13.0203 11.8595 13.3594 11.6095 13.6095C11.3594 13.8595 11.0203 14 10.6667 14H3.33333C2.97971 14 2.64057 13.8595 2.39052 13.6095C2.14048 13.3594 2 13.0203 2 12.6667V5.33333C2 4.97971 2.14048 4.64057 2.39052 4.39052C2.64057 4.14048 2.97971 4 3.33333 4H7.33333" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 2H14V6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6.66669 9.33333L14 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function ProjectPage({ params }: Props) {
  const project = getProjectBySlug(params.slug)
  if (!project) {
    notFound()
  }

  const cs = project.caseStudy
  const diagrams = getDiagrams(project.slug)
  // Screenshots for the prose sections, never repeating the hero image.
  const gallery = (project.images || []).filter((src) => src !== project.heroImage)

  const architecture = diagrams && (
    <DiagramFigure diagram={diagrams.architecture} id={`${project.slug}-arch`} title="system architecture" />
  )
  const dataFlow = diagrams && (
    <DiagramFigure diagram={diagrams.dataFlow} id={`${project.slug}-flow`} title="data flow" />
  )

  // Diagrams sit where they explain the most; screenshots fill the other sections in order.
  const fixedVisuals: Record<string, ReactNode> = {
    approach: project.heroImage ? architecture : null,
    solution: dataFlow,
  }
  let next = 0
  const visualFor = (sectionId: string) => {
    if (sectionId in fixedVisuals) return fixedVisuals[sectionId]
    const src = gallery[next++]
    return src ? <SectionImage src={src} alt={`${project.title} — ${src.split('/').pop()}`} /> : null
  }

  const sections = [
    { id: 'overview', title: 'Overview', content: cs.overview },
    { id: 'problem', title: 'The Problem', content: cs.problem },
    { id: 'challenge', title: 'The Challenge', content: cs.challenge },
    { id: 'approach', title: 'The Approach', content: cs.approach },
    { id: 'solution', title: 'The Solution', content: cs.solution },
    { id: 'impact', title: 'The Impact', content: cs.impactSection },
    { id: 'learned', title: 'What I Learned', content: cs.learned },
  ]
  const toc = [{ id: 'outcomes', title: 'Key Outcomes' }, ...sections]

  const idx = projects.findIndex((p) => p.slug === project.slug)
  const nextProject = projects[(idx + 1) % projects.length]

  const facts: [string, string][] = [
    ['role', cs.role],
    ['client', cs.client],
    ['year', cs.year],
    ['type', typeLabel[project.type]],
  ]

  const pageUrl = absoluteUrl(`/projects/${project.slug}`)
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork',
        '@id': `${pageUrl}#work`,
        name: project.title,
        headline: `${project.title}: ${project.category} case study`,
        description: project.description,
        url: pageUrl,
        image: absoluteUrl(`/og/${project.slug}.png`),
        genre: project.category,
        keywords: project.tech.join(', '),
        dateCreated: cs.year.split('-')[0],
        author: { '@type': 'Person', name: site.name, url: site.url },
        ...(project.link ? { sameAs: project.link } : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
          { '@type': 'ListItem', position: 2, name: 'Projects', item: absoluteUrl('/projects') },
          { '@type': 'ListItem', position: 3, name: project.title, item: pageUrl },
        ],
      },
    ],
  }

  return (
    <>
      <JsonLd data={ld} />
      <Header />
      <ScrollReveal />

      <main className="bg-[#101010] pt-[140px] max-md:pt-[115px] pb-10">
        <div className="container-v2">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="font-mono text-[13px] text-[rgba(255,255,255,0.45)] mb-8">
            <Link href="/projects" className="text-[rgba(255,255,255,0.6)] hover:text-white transition-colors no-underline">
              ← projects
            </Link>
            <span className="mx-2">/</span>
            <span>{project.slug}</span>
          </nav>

          {/* Header */}
          <header className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-10 lg:gap-16 items-start mb-12">
            <div className="max-w-[760px]">
              <h1 className="text-[clamp(34px,4.2vw,54px)] font-medium leading-[1.1] tracking-[-0.02em] text-white">
                {project.title}
              </h1>
              <p className="text-lg leading-[28px] text-[rgba(255,255,255,0.75)] mt-4">{project.description}</p>
              <div className="flex flex-wrap gap-1.5 mt-6">
                {project.tech.map((t) => (
                  <span
                    key={t}
                    className="font-mono text-[12px] px-2.5 py-1 rounded-[3px] border border-[rgba(255,255,255,0.14)] text-[rgba(255,255,255,0.75)]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="w-full">
              <dl className="rounded-[5px] border border-[rgba(255,255,255,0.1)] bg-[#141414] font-mono text-[13px]">
                {facts.map(([k, v], i) => (
                  <div
                    key={k}
                    className={`flex justify-between gap-4 px-5 py-3 ${i > 0 ? 'border-t border-[rgba(255,255,255,0.07)]' : ''}`}
                  >
                    <dt className="text-[rgba(255,255,255,0.45)]">{k}</dt>
                    <dd className="text-[rgba(255,255,255,0.85)] text-right">{v}</dd>
                  </div>
                ))}
              </dl>
              {project.link && (
                <a href={project.link} target="_blank" rel="noopener noreferrer" className="btn-primary w-full mt-3">
                  View live project
                  <ExternalIcon />
                </a>
              )}
            </div>
          </header>

          {/* Hero visual */}
          {project.heroImage ? (
            <div className="w-full rounded-[5px] overflow-hidden bg-[#1A1A1A] border border-[rgba(255,255,255,0.06)] mb-16 reveal">
              <img src={project.heroImage} alt={`${project.title} preview`} className="w-full h-auto object-cover" loading="eager" />
            </div>
          ) : (
            architecture && <div className="mb-16 -mt-8 reveal">{architecture}</div>
          )}

          {/* Body: sticky contents + write-up */}
          <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-10 lg:gap-16 items-start">
            <aside className="hidden lg:block sticky top-[120px]">
              <span className="font-mono text-[12px] text-[rgba(255,255,255,0.4)]">// contents</span>
              <ol className="mt-4 flex flex-col gap-2.5 list-none p-0">
                {toc.map((t, i) => (
                  <li key={t.id}>
                    <a
                      href={`#${t.id}`}
                      className="flex gap-3 text-[14px] text-[rgba(255,255,255,0.55)] hover:text-white transition-colors no-underline"
                    >
                      <span className="font-mono text-[12px] text-[rgba(255,255,255,0.3)] pt-px">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {t.title}
                    </a>
                  </li>
                ))}
              </ol>
            </aside>

            <div className="min-w-0">
              <Section id="outcomes" num={1} title="Key Outcomes">
                <ul className="flex flex-col gap-4 list-none p-0 max-w-[760px]">
                  {cs.highlights.map((h, i) => (
                    <li key={i} className="flex gap-4 text-[17px] leading-[28px] text-[rgba(255,255,255,0.85)]">
                      <span className="font-mono text-[rgba(255,255,255,0.35)] select-none">→</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </Section>

              {sections.map((section, i) => (
                <Section key={section.id} id={section.id} num={i + 2} title={section.title}>
                  <ProseBlock paragraphs={section.content} />
                  {section.id !== 'learned' && visualFor(section.id)}
                </Section>
              ))}
            </div>
          </div>

          {/* Next project */}
          {nextProject && nextProject.slug !== project.slug && (
            <Link
              href={`/projects/${nextProject.slug}`}
              className="group mt-16 flex items-center justify-between gap-6 py-8 border-t border-b border-[rgba(255,255,255,0.1)] no-underline"
            >
              <div>
                <span className="font-mono text-[13px] text-[rgba(255,255,255,0.45)]">next project</span>
                <p className="text-[26px] max-md:text-[22px] font-medium text-white mt-1">{nextProject.title}</p>
              </div>
              <span className="text-[26px] text-[rgba(255,255,255,0.4)] transition-all duration-200 group-hover:text-white group-hover:translate-x-1">
                →
              </span>
            </Link>
          )}
        </div>
      </main>

      <Footer />
    </>
  )
}
