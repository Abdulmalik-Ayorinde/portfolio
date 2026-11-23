import type { ReactNode } from 'react'
import Link from 'next/link'
import Header from './components/Header'
import Footer from './components/Footer'
import ScrollReveal from './components/ScrollReveal'
import ProjectRow from './components/ProjectRow'
import JsonLd from './components/JsonLd'
import { site, absoluteUrl } from './data/site'
import { getFeaturedProjects, getProjectBySlug, projects } from './data/projects'

function Label({ children }: { children: ReactNode }) {
  return <span className="font-mono text-[13px] text-[rgba(255,255,255,0.5)]">// {children}</span>
}

function MailIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path d="M17 14.5C17 15.3284 16.3284 16 15.5 16H4.5C3.67157 16 3 15.3284 3 14.5V5.5C3 4.67157 3.67157 4 4.5 4H15.5C16.3284 4 17 4.67157 17 5.5V14.5Z" stroke="#1B1B1B" strokeWidth="1.5" />
      <path d="M3.5 5L10 10.5L16.5 5" stroke="#1B1B1B" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

export default function Home() {
  const featured = getFeaturedProjects()
  const now = getProjectBySlug('tony')

  const facts: [string, ReactNode][] = [
    ['experience', '5+ years'],
    ['focus', 'React · Node.js · React Native'],
    ['lately', 'LLM agents & model routing'],
    ['shipped', `${projects.length} projects`],
    [
      'status',
      <span key="s" className="inline-flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-[#1DB97A]" />
        open to remote work
      </span>,
    ],
  ]

  const personLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': absoluteUrl('/#person'),
        name: site.name,
        url: site.url,
        jobTitle: site.jobTitle,
        description: site.description,
        email: `mailto:${site.email}`,
        image: absoluteUrl('/me/Serious%20Portrait%20on%20Yellow%20Background.png'),
        sameAs: site.sameAs,
        knowsAbout: site.knowsAbout,
      },
      {
        '@type': 'WebSite',
        '@id': absoluteUrl('/#website'),
        url: site.url,
        name: site.name,
        description: site.description,
        author: { '@id': absoluteUrl('/#person') },
        inLanguage: 'en',
      },
    ],
  }

  return (
    <>
      <JsonLd data={personLd} />
      <Header />
      <ScrollReveal />

      {/* Intro */}
      <section className="bg-[#101010] pt-[150px] max-md:pt-[120px] pb-16">
        <div className="container-v2">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-12 lg:gap-16 items-end">
            <div className="max-w-[760px]">
              <Label>hello, i&apos;m</Label>
              <h1 className="text-[clamp(40px,5.4vw,72px)] font-medium leading-[1.05] tracking-[-0.025em] text-white mt-4">
                Abdulmalik Ayorinde
              </h1>
              <p className="text-[clamp(20px,2vw,26px)] leading-[1.4] text-[rgba(255,255,255,0.85)] mt-5 max-w-[680px]">
                Full stack engineer. I build web and mobile products that handle real money and real users, and
                lately, AI agents.
              </p>
              <p className="text-base leading-[27px] text-[rgba(255,255,255,0.6)] mt-5 max-w-[640px]">
                5+ years in the React/Node.js ecosystem, from restaurant POS systems processing over NGN100M to
                rental platforms and learning systems. Recently deep into LLM integration: multi-agent systems,
                model routing and AI-assisted development.
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-8">
                <a href="mailto:ayorindeabdulmalik@gmail.com" className="btn-primary">
                  <MailIcon />
                  Let&apos;s Talk
                </a>
                <a href="/Ayorinde_Abdulmalik_CV-2026.pdf" download className="btn-secondary">
                  Download Resume
                </a>
              </div>
            </div>

            <dl className="w-full rounded-[5px] border border-[rgba(255,255,255,0.1)] bg-[#141414] font-mono text-[13px]">
              {facts.map(([k, v], i) => (
                <div
                  key={k}
                  className={`flex justify-between gap-4 px-5 py-3.5 ${i > 0 ? 'border-t border-[rgba(255,255,255,0.07)]' : ''}`}
                >
                  <dt className="text-[rgba(255,255,255,0.45)]">{k}</dt>
                  <dd className="text-[rgba(255,255,255,0.85)] text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Now: what I'm currently building */}
          {now && (
            <Link
              href={`/projects/${now.slug}`}
              className="group reveal mt-16 flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-8 rounded-[5px] border border-[rgba(255,255,255,0.1)] px-6 py-5 no-underline transition-colors duration-200 hover:border-[rgba(255,255,255,0.25)]"
            >
              <div className="flex items-start md:items-center gap-4">
                <span className="relative flex w-2.5 h-2.5 mt-2 md:mt-0 shrink-0">
                  <span className="absolute inline-flex w-full h-full rounded-full bg-[#1DB97A] opacity-60 animate-ping motion-reduce:animate-none" />
                  <span className="relative inline-flex w-2.5 h-2.5 rounded-full bg-[#1DB97A]" />
                </span>
                <p className="text-base leading-[24px] text-[rgba(255,255,255,0.7)]">
                  <span className="font-mono text-[13px] text-[rgba(255,255,255,0.5)] mr-2">now building</span>
                  <span className="text-white font-medium">{now.title}</span>, a personal AI agent I run from
                  Telegram that routes each task to the cheapest model that can handle it.
                </p>
              </div>
              <span className="font-mono text-[13px] text-[rgba(255,255,255,0.6)] whitespace-nowrap transition-colors group-hover:text-white">
                read more →
              </span>
            </Link>
          )}
        </div>
      </section>

      {/* Selected Work */}
      <section className="bg-[#101010] pt-10 pb-[100px]">
        <div className="container-v2">
          <div className="flex items-end justify-between gap-6 mb-6 reveal">
            <div>
              <Label>selected work</Label>
              <h2 className="text-[30px] max-md:text-[26px] font-medium leading-tight text-white mt-2">
                Things I&apos;ve built
              </h2>
            </div>
            <Link
              href="/projects"
              className="font-mono text-[13px] text-[rgba(255,255,255,0.6)] hover:text-white transition-colors no-underline whitespace-nowrap"
            >
              all {projects.length} projects →
            </Link>
          </div>

          <div className="border-b border-[rgba(255,255,255,0.1)]">
            {featured.map((project, i) => (
              <div key={project.slug} className="reveal">
                <ProjectRow project={project} index={i} idPrefix="home" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="bg-[#141414] py-[110px] max-md:py-20">
        <div className="container-v2">
          <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-12 lg:gap-20 items-start">
            <div className="reveal">
              <Label>about</Label>
              <div className="mt-6 w-full max-w-[360px] aspect-[4/5] rounded-[5px] overflow-hidden bg-[#1A1A1A]">
                <img
                  src="/me/Serious%20Portrait%20on%20Yellow%20Background.png"
                  alt="Abdulmalik Ayorinde"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>

            <div className="flex flex-col gap-6 reveal lg:pt-11">
              <h2 className="text-[30px] max-md:text-[24px] font-medium leading-[1.3] text-white max-w-[690px]">
                I like building systems that scale, and helping the next generation of developers get there too.
              </h2>

              <div className="text-[17px] leading-[29px] text-[rgba(255,255,255,0.65)] flex flex-col gap-5 max-w-[720px]">
                <p>
                  I&apos;m a full stack engineer who loves turning complex problems into software that makes life
                  easier. Curiosity about how systems work turned into 5+ years of building production applications
                  across real estate, fintech, education and agriculture.
                </p>
                <p>
                  Today I work mostly in the React/Node.js ecosystem, with React Native for mobile. I&apos;ve
                  architected everything from restaurant POS systems processing NGN100M+ in transactions to real
                  estate platforms connecting thousands of users. Recently I&apos;ve been building LLM tooling into
                  my workflow, from multi-agent systems with CrewAI to routing between models for cost-efficient
                  task execution.
                </p>
                <p>
                  Beyond code, I care about education. As Lead Bootcamp Instructor at Panthera Tech School I designed
                  the curriculum and trained 300+ students, with 50+ job placements across Nigerian tech companies.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 mt-2">
                <a href="mailto:ayorindeabdulmalik@gmail.com" className="btn-primary">
                  <MailIcon />
                  Let&apos;s Talk
                </a>
                <a href="/Ayorinde_Abdulmalik_CV-2026.pdf" download className="btn-secondary">
                  Download Resume
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  )
}
