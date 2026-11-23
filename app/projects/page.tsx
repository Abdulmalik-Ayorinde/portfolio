import type { Metadata } from 'next'
import Header from '../components/Header'
import { site, ogImage } from '../data/site'
import Footer from '../components/Footer'
import ScrollReveal from '../components/ScrollReveal'
import ProjectRow, { typeLabel } from '../components/ProjectRow'
import ProjectFilter from '../components/ProjectFilter'
import { projects, type Project } from '../data/projects'

const description =
  'Web, mobile and backend projects by Abdulmalik Ayorinde: payments, POS, rental, learning and AI systems, each with a write-up of the problem, the approach and the result.'

export const metadata: Metadata = {
  title: 'Projects',
  description,
  alternates: { canonical: '/projects' },
  openGraph: {
    type: 'website',
    url: '/projects',
    siteName: site.name,
    locale: site.locale,
    title: `Projects — ${site.name}`,
    description,
    images: [ogImage('projects', `Projects by ${site.name}`)],
  },
  twitter: {
    card: 'summary_large_image',
    title: `Projects — ${site.name}`,
    description,
    images: [ogImage('projects', `Projects by ${site.name}`)],
  },
}

export default function ProjectsPage() {
  const types = (Object.keys(typeLabel) as Project['type'][]).filter((t) => projects.some((p) => p.type === t))
  const options = [
    { value: 'all', label: 'All', count: projects.length },
    ...types.map((t) => ({ value: t, label: typeLabel[t], count: projects.filter((p) => p.type === t).length })),
  ]

  return (
    <>
      <Header />
      <ScrollReveal />

      <main className="bg-[#101010] pt-[150px] max-md:pt-[120px] pb-[120px]">
        <div className="container-v2">
          <div className="max-w-[760px] mb-12">
            <span className="font-mono text-[13px] text-[rgba(255,255,255,0.5)]">// projects</span>
            <h1 className="text-[clamp(36px,4.4vw,56px)] font-medium leading-[1.1] tracking-[-0.02em] text-white mt-3">
              Everything I&apos;ve built
            </h1>
            <p className="text-lg leading-[1.6] text-[rgba(255,255,255,0.65)] mt-4">
              Client work, products and side projects. Each one has a write-up covering the problem, how I
              approached it, and what it changed.
            </p>
          </div>

          <ProjectFilter options={options}>
            {projects.map((project, i) => (
              <ProjectRow key={project.slug} project={project} index={i} idPrefix="all" />
            ))}
          </ProjectFilter>
        </div>
      </main>

      <Footer />
    </>
  )
}
