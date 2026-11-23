import Link from 'next/link'
import type { Project } from '../data/projects'
import { getDiagrams } from '../data/diagrams'
import { DiagramThumb } from './Diagram'

export const typeLabel: Record<Project['type'], string> = {
  web: 'Web',
  mobile: 'Mobile',
  other: 'Systems & AI',
}

function Thumb({ project, idPrefix }: { project: Project; idPrefix: string }) {
  if (project.heroImage) {
    return (
      <img
        src={project.heroImage}
        alt=""
        className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        loading="lazy"
      />
    )
  }
  const d = getDiagrams(project.slug)
  if (!d) return <div className="w-full h-full bg-[#141414]" />
  return <DiagramThumb diagram={d.architecture} id={`${idPrefix}-${project.slug}`} title={project.title} />
}

/** One scannable line per project: number, name, what it is, stack, and a small preview. */
export default function ProjectRow({
  project,
  index,
  idPrefix,
}: {
  project: Project
  index: number
  idPrefix: string
}) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      data-type={project.type}
      className="group grid grid-cols-[36px_1fr] md:grid-cols-[32px_1fr_260px_32px] gap-x-4 md:gap-x-6 gap-y-5 items-start md:items-center py-8 border-t border-[rgba(255,255,255,0.1)] no-underline transition-colors duration-200 hover:bg-[rgba(255,255,255,0.02)]"
    >
      <span className="font-mono text-[13px] text-[rgba(255,255,255,0.4)] pt-1 md:pt-0 md:self-start md:mt-1">
        {String(index + 1).padStart(2, '0')}
      </span>

      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className="text-[22px] max-md:text-[19px] font-medium leading-tight text-white">{project.title}</h3>
          <span className="font-mono text-[12px] text-[rgba(255,255,255,0.45)]">
            {project.category} · {project.year}
          </span>
        </div>
        <p className="text-base leading-[24px] text-[rgba(255,255,255,0.65)] mt-2 max-w-[620px]">{project.description}</p>
        <div className="flex flex-wrap gap-1.5 mt-4">
          {project.tech.slice(0, 5).map((t) => (
            <span
              key={t}
              className="font-mono text-[11.5px] px-2 py-0.5 rounded-[3px] border border-[rgba(255,255,255,0.12)] text-[rgba(255,255,255,0.7)]"
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      <div className="col-start-2 md:col-start-auto w-full aspect-[16/10] rounded-[4px] overflow-hidden bg-[#141414] border border-[rgba(255,255,255,0.06)]">
        <Thumb project={project} idPrefix={idPrefix} />
      </div>

      <span
        aria-hidden
        className="hidden md:block text-[22px] text-[rgba(255,255,255,0.35)] transition-all duration-200 group-hover:text-white group-hover:translate-x-1"
      >
        →
      </span>
    </Link>
  )
}
