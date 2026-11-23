import type { Diagram as DiagramData, DiagramNode, NodeKind } from '../data/diagrams'
import type { CSSProperties } from 'react'

// Box geometry (SVG units). The SVG scales to its container via viewBox.
const W = 184
const H = 64
const GAP_Y = 24
const PAD = 28

const MONO = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
const SANS = 'var(--font-inter), -apple-system, BlinkMacSystemFont, sans-serif'
const BG = '#141414'

const kindStyle: Record<NodeKind, { fill: string; stroke: string; dash?: string; rx: number; tag: string }> = {
  client: { fill: '#1E1E1E', stroke: 'rgba(255,255,255,0.45)', rx: 6, tag: 'client' },
  service: { fill: '#262626', stroke: 'rgba(255,255,255,0.75)', rx: 6, tag: 'service' },
  data: { fill: '#1A1A1A', stroke: 'rgba(255,255,255,0.4)', rx: 14, tag: 'data' },
  external: { fill: BG, stroke: 'rgba(255,255,255,0.4)', dash: '5 4', rx: 6, tag: 'external' },
  infra: { fill: '#1A1A1A', stroke: 'rgba(255,255,255,0.3)', dash: '2 3', rx: 6, tag: 'infra' },
  step: { fill: '#1E1E1E', stroke: 'rgba(255,255,255,0.45)', rx: 6, tag: 'step' },
}

const legendLabel: Partial<Record<NodeKind, string>> = {
  client: 'Client',
  service: 'Service',
  data: 'Data store',
  external: 'Third-party',
  infra: 'Infrastructure',
}

interface Placed extends DiagramNode {
  x: number
  y: number
  step: number
}

function layout(diagram: DiagramData) {
  const isFlow = diagram.layers.every((l) => l.every((n) => n.kind === 'step'))
  const hasLabels = diagram.edges.some((e) => e.label)
  const gapX = hasLabels ? 92 : isFlow ? 52 : 64
  const maxRows = Math.max(...diagram.layers.map((l) => l.length))
  const innerH = maxRows * H + (maxRows - 1) * GAP_Y

  const nodes = new Map<string, Placed>()
  let step = 0
  diagram.layers.forEach((layer, col) => {
    const colH = layer.length * H + (layer.length - 1) * GAP_Y
    const top = PAD + (innerH - colH) / 2
    layer.forEach((node, row) => {
      step += 1
      nodes.set(node.id, { ...node, x: PAD + col * (W + gapX), y: top + row * (H + GAP_Y), step })
    })
  })

  const cols = diagram.layers.length
  return {
    nodes,
    isFlow,
    width: PAD * 2 + cols * W + (cols - 1) * gapX,
    height: PAD * 2 + innerH,
  }
}

function Box({ node }: { node: Placed }) {
  const s = kindStyle[node.kind]
  const tag = node.kind === 'step' ? `step ${String(node.step).padStart(2, '0')}` : s.tag
  return (
    <g>
      <rect
        x={node.x}
        y={node.y}
        width={W}
        height={H}
        rx={s.rx}
        fill={s.fill}
        stroke={s.stroke}
        strokeWidth={1.2}
        strokeDasharray={s.dash}
      />
      <text x={node.x + 14} y={node.y + 20} fontFamily={MONO} fontSize={9.5} letterSpacing="0.08em" fill="rgba(255,255,255,0.45)">
        {tag.toUpperCase()}
      </text>
      <text x={node.x + 14} y={node.y + 39} fontFamily={SANS} fontSize={14} fontWeight={600} fill="#FFFFFF">
        {node.label}
      </text>
      {node.sub && (
        <text x={node.x + 14} y={node.y + 54} fontFamily={MONO} fontSize={10.5} fill="rgba(255,255,255,0.55)">
          {node.sub}
        </text>
      )}
    </g>
  )
}

function DiagramSvg({
  diagram,
  id,
  className,
  style,
  ariaLabel,
}: {
  diagram: DiagramData
  id: string
  className?: string
  style?: CSSProperties
  ariaLabel: string
}) {
  const { nodes, width, height } = layout(diagram)
  const arrowId = `arrow-${id}`
  const gridId = `grid-${id}`

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      style={style}
      role="img"
      aria-label={ariaLabel}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <marker id={arrowId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="rgba(255,255,255,0.6)" />
        </marker>
        <pattern id={gridId} width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="rgba(255,255,255,0.06)" />
        </pattern>
      </defs>
      <rect width={width} height={height} fill={`url(#${gridId})`} />

      {diagram.edges.map((edge) => {
        const a = nodes.get(edge.from)
        const b = nodes.get(edge.to)
        if (!a || !b) return null
        const x1 = a.x + W
        const y1 = a.y + H / 2
        const x2 = b.x
        const y2 = b.y + H / 2
        const mx = (x1 + x2) / 2
        const my = (y1 + y2) / 2
        return (
          <g key={`${edge.from}-${edge.to}`}>
            <path
              d={`M${x1 + (edge.bi ? 2 : 0)} ${y1} C${mx} ${y1}, ${mx} ${y2}, ${x2 - 2} ${y2}`}
              fill="none"
              stroke="rgba(255,255,255,0.35)"
              strokeWidth={1.3}
              markerEnd={`url(#${arrowId})`}
              markerStart={edge.bi ? `url(#${arrowId})` : undefined}
            />
            {edge.label && (
              <text
                x={mx}
                y={my - 6}
                textAnchor="middle"
                fontFamily={MONO}
                fontSize={10}
                fill="rgba(255,255,255,0.6)"
                stroke={BG}
                strokeWidth={4}
                paintOrder="stroke"
              >
                {edge.label}
              </text>
            )}
          </g>
        )
      })}

      {Array.from(nodes.values()).map((node) => (
        <Box key={node.id} node={node} />
      ))}
    </svg>
  )
}

/**
 * Full-width diagram for case-study pages. On narrow screens it scrolls
 * sideways inside its own box instead of shrinking text to nothing.
 */
export function DiagramFigure({
  diagram,
  id,
  title,
  caption,
}: {
  diagram: DiagramData
  id: string
  title: string
  caption?: string
}) {
  const { width, isFlow } = layout(diagram)
  const kinds = Array.from(new Set(diagram.layers.flat().map((n) => n.kind))).filter((k) => legendLabel[k])

  return (
    <figure className="mt-8 w-full rounded-[5px] overflow-hidden bg-[#141414] border border-[rgba(255,255,255,0.08)]">
      <div className="flex items-center justify-between gap-4 px-5 py-3 border-b border-[rgba(255,255,255,0.08)]">
        <span className="font-mono text-[13px] text-[rgba(255,255,255,0.6)]">// {title}</span>
        <span className="font-mono text-[12px] text-[rgba(255,255,255,0.35)] md:hidden">scroll →</span>
      </div>
      <div className="overflow-x-auto px-2 py-4">
        <DiagramSvg
          diagram={diagram}
          id={id}
          className="block w-full h-auto"
          style={{ minWidth: Math.round(width * 0.75) }}
          ariaLabel={`${title} diagram`}
        />
      </div>
      {(!isFlow && kinds.length > 0) || caption ? (
        <figcaption className="flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3 border-t border-[rgba(255,255,255,0.08)] text-[12px] text-[rgba(255,255,255,0.5)]">
          {!isFlow &&
            kinds.map((k) => {
              const s = kindStyle[k]
              return (
                <span key={k} className="inline-flex items-center gap-2">
                  <span
                    className="inline-block w-3.5 h-2.5"
                    style={{
                      background: s.fill,
                      border: `1px ${s.dash ? 'dashed' : 'solid'} ${s.stroke}`,
                      borderRadius: s.rx > 6 ? 4 : 2,
                    }}
                  />
                  {legendLabel[k]}
                </span>
              )
            })}
          {caption && <span className="ml-auto">{caption}</span>}
        </figcaption>
      ) : null}
    </figure>
  )
}

/** Fills its parent box. Used where a project has no screenshot (cards, reel, hero). */
export function DiagramThumb({ diagram, id, title }: { diagram: DiagramData; id: string; title: string }) {
  return (
    <div className="relative w-full h-full bg-[#141414] flex items-center justify-center p-[5%] pt-[9%]">
      <span className="absolute top-3 left-4 font-mono text-[12px] text-[rgba(255,255,255,0.45)]">// architecture</span>
      <DiagramSvg diagram={diagram} id={id} className="w-full h-full" ariaLabel={`${title} system architecture`} />
    </div>
  )
}
