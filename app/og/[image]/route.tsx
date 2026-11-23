import { ogCard } from '../card'
import { site } from '../../data/site'
import { projects, getProjectBySlug } from '../../data/projects'

// Exported at build time as real .png files (/og/home.png, /og/projects.png, /og/<slug>.png)
// so static hosting serves them with an image/png content type.
export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return ['home', 'projects', ...projects.map((p) => p.slug)].map((name) => ({ image: `${name}.png` }))
}

export function GET(_req: Request, { params }: { params: { image: string } }) {
  const name = params.image.replace(/\.png$/, '')

  if (name === 'home') {
    return ogCard({
      label: 'full-stack engineer',
      title: site.name,
      subtitle: 'I build web and mobile products that handle real money and real users, and lately, AI agents.',
      tags: ['React', 'Node.js', 'React Native', 'TypeScript', 'LLM agents'],
      showPortrait: true,
    })
  }

  if (name === 'projects') {
    return ogCard({
      label: 'projects',
      title: 'Everything I’ve built',
      subtitle: `${projects.length} projects across web, mobile, payments, data and AI, each with a write-up of the problem and how I solved it.`,
      tags: ['Web', 'Mobile', 'Systems & AI'],
    })
  }

  const project = getProjectBySlug(name)
  if (!project) return new Response('Not found', { status: 404 })
  return ogCard({
    label: `case study · ${project.category.toLowerCase()} · ${project.year}`,
    title: project.title,
    subtitle: project.description,
    tags: project.tech,
  })
}
