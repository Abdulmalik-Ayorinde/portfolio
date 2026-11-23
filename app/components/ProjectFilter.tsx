'use client'

import { useState, type ReactNode } from 'react'

/**
 * Filter buttons over a server-rendered list. Rows carry data-type; CSS in
 * globals.css hides the ones that don't match the active filter.
 */
export default function ProjectFilter({
  options,
  children,
}: {
  options: { value: string; label: string; count: number }[]
  children: ReactNode
}) {
  const [active, setActive] = useState('all')

  return (
    <>
      <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2 mb-8">
        {options.map((o) => {
          const on = active === o.value
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              onClick={() => setActive(o.value)}
              className={`font-mono text-[13px] px-3.5 py-1.5 rounded-[4px] border transition-colors duration-150 cursor-pointer ${
                on
                  ? 'bg-white text-black border-white'
                  : 'bg-transparent text-[rgba(255,255,255,0.7)] border-[rgba(255,255,255,0.15)] hover:border-[rgba(255,255,255,0.4)] hover:text-white'
              }`}
            >
              {o.label} <span className={on ? 'text-black/50' : 'text-[rgba(255,255,255,0.35)]'}>{o.count}</span>
            </button>
          )
        })}
      </div>
      <div className="project-list border-b border-[rgba(255,255,255,0.1)]" data-filter={active}>
        {children}
      </div>
    </>
  )
}
