import { readFileSync } from 'fs'
import { join } from 'path'
import { ImageResponse } from 'next/og'
import { site } from '../data/site'

// Shared layout for every share-preview image (1200×630, rendered at build time).
export const ogSize = { width: 1200, height: 630 }
export const ogContentType = 'image/png'

let portrait: string | undefined
function portraitDataUrl() {
  if (!portrait) {
    const buf = readFileSync(join(process.cwd(), 'app/og/portrait.jpg'))
    portrait = `data:image/jpeg;base64,${buf.toString('base64')}`
  }
  return portrait
}

export function ogCard({
  label,
  title,
  subtitle,
  tags = [],
  showPortrait = false,
}: {
  label: string
  title: string
  subtitle: string
  tags?: string[]
  showPortrait?: boolean
}) {
  const host = new URL(site.url).host
  const titleSize = title.length > 28 ? 60 : 76

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: '#101010',
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          color: '#FFFFFF',
          padding: 64,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1 }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', fontSize: 24, color: 'rgba(255,255,255,0.5)' }}>{`// ${label}`}</div>
            <div
              style={{
                display: 'flex',
                fontSize: titleSize,
                fontWeight: 600,
                lineHeight: 1.05,
                letterSpacing: '-0.02em',
                marginTop: 22,
                maxWidth: showPortrait ? 680 : 1000,
              }}
            >
              {title}
            </div>
            <div
              style={{
                display: 'flex',
                fontSize: 28,
                lineHeight: 1.4,
                color: 'rgba(255,255,255,0.72)',
                marginTop: 24,
                maxWidth: showPortrait ? 640 : 960,
              }}
            >
              {subtitle}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {tags.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', marginBottom: 28 }}>
                {tags.slice(0, 5).map((t) => (
                  <div
                    key={t}
                    style={{
                      display: 'flex',
                      fontSize: 20,
                      padding: '6px 14px',
                      marginRight: 10,
                      border: '1px solid rgba(255,255,255,0.22)',
                      borderRadius: 6,
                      color: 'rgba(255,255,255,0.85)',
                    }}
                  >
                    {t}
                  </div>
                ))}
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', fontSize: 22, color: 'rgba(255,255,255,0.55)' }}>
              <div style={{ width: 12, height: 12, borderRadius: 6, background: '#1DB97A', marginRight: 12 }} />
              {`${site.name} · ${host}`}
            </div>
          </div>
        </div>

        {showPortrait && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={portraitDataUrl()}
            width={380}
            height={395}
            style={{ borderRadius: 12, objectFit: 'cover', alignSelf: 'center', marginLeft: 40 }}
            alt=""
          />
        )}
      </div>
    ),
    ogSize,
  )
}
