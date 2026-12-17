import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Headline } from '@/components/Headline'
import { SCENES } from '@/lib/scenes'
import { createStage } from '@/lib/stage'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const PINNED_SCENES = SCENES.length - 1

export function Stage() {
  const { t, i18n } = useTranslation()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const groundFromRef = useRef<HTMLDivElement>(null)
  const groundToRef = useRef<HTMLDivElement>(null)
  const headlineRef = useRef<HTMLDivElement>(null)
  const headlineFromRef = useRef<HTMLDivElement>(null)
  const headlineToRef = useRef<HTMLDivElement>(null)
  const language = i18n.resolvedLanguage

  useEffect(() => {
    const elements = {
      canvas: canvasRef.current!,
      groundFrom: groundFromRef.current!,
      groundTo: groundToRef.current!,
      headline: headlineRef.current!,
      headlineFrom: headlineFromRef.current!,
      headlineTo: headlineToRef.current!,
    }
    const media = window.matchMedia(REDUCED_MOTION)
    let destroy = createStage(elements, media.matches)
    const restart = () => {
      destroy()
      destroy = createStage(elements, media.matches)
    }
    media.addEventListener('change', restart)
    return () => {
      media.removeEventListener('change', restart)
      destroy()
    }
  }, [language])

  const lines = [t('hero.line1'), t('hero.line2')]

  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <div ref={groundFromRef} className="absolute inset-0 bg-canvas" />
        <div ref={groundToRef} className="absolute inset-0 [clip-path:circle(0)]" />
        <canvas ref={canvasRef} className="absolute inset-0 size-full" />
      </div>
      <section id="hero" style={{ height: `${PINNED_SCENES * 100}lvh` }}>
        <div ref={headlineRef} className="sticky top-0 h-svh overflow-hidden">
          <Headline ref={headlineFromRef} as="h1" lines={lines} />
          <Headline ref={headlineToRef} lines={lines} className="[clip-path:circle(0)]" />
        </div>
      </section>
    </>
  )
}
