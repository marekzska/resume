import shapesUrl from '@/assets/shapes.bin?url'
import {
  advance,
  coverRadius,
  ease,
  placeScene,
  SCENES,
  smoothstep,
  wipeOf,
  type ColorToken,
  type Journey,
} from '@/lib/scenes'
import { createShapeRenderer, type Rgb, type Rotation, type ShapeRenderer } from '@/lib/shapeRenderer'
import { decodeShapes, type Line } from '@/lib/shapes'

export type StageElements = {
  canvas: HTMLCanvasElement
  groundFrom: HTMLElement
  groundTo: HTMLElement
  headline: HTMLElement
  headlineFrom: HTMLElement
  headlineTo: HTMLElement
}

const SEGMENTS_WIDE = 20000
const SEGMENTS_NARROW = 14000
const NARROW_VIEWPORT = 768
const MAX_PIXEL_RATIO = 2
const MAX_FRAME_SECONDS = 0.05
const INTRO_SECONDS = 2.2
const POINTER_EASE = 8
const WEIGHT_EASE = 6
const POINTER_TILT = 0.22
const SWAY = 0.06
const SWAY_SPEED = 0.35
const PULSE_IDLE = 99
const WEIGHT_REST = 380
const WEIGHT_PEAK = 900
const WEIGHT_REACH = 0.16
const EXIT_START = 0.04
const EXIT_END = 0.32
const BYTE = 255

const colorVar = (token: ColorToken) => `var(--color-${token})`

function readColors(): Record<ColorToken, Rgb> {
  const probe = document.createElement('span')
  document.body.append(probe)
  const read = (token: ColorToken): Rgb => {
    probe.style.color = colorVar(token)
    const [r, g, b] = (getComputedStyle(probe).color.match(/[\d.]+/g) ?? []).map(Number)
    return [r / BYTE, g / BYTE, b / BYTE]
  }
  const colors = {
    canvas: read('canvas'),
    ember: read('ember'),
    parchment: read('parchment'),
    gold: read('gold'),
  }
  probe.remove()
  return colors
}

export function createStage(elements: StageElements, reducedMotion: boolean): () => void {
  const { canvas, groundFrom, groundTo, headline, headlineFrom, headlineTo } = elements
  const colors = readColors()
  const contact = document.getElementById('contact')
  const inked = [...document.querySelectorAll<HTMLElement>('[data-ink]')]
  const lettersFrom = [...headlineFrom.querySelectorAll<HTMLElement>('[data-letter]')]
  const lettersTo = [...headlineTo.querySelectorAll<HTMLElement>('[data-letter]')]
  const weights = lettersFrom.map(() => WEIGHT_REST)
  const abort = new AbortController()
  const { signal } = abort

  let renderer: ShapeRenderer | null = null
  let shapes: Line[][] | null = null
  let letterCenters: { x: number; y: number }[] = []
  let frameRequest = 0
  let lastTime = 0
  let time = 0
  let intro = reducedMotion ? 1 : 0
  let journey: Journey = { progress: 0, leap: null }
  const viewport = { width: 0, height: 0 }
  const pointer = { x: 0, y: 0, force: 0 }
  const pointerTarget = { x: 0, y: 0, force: 0 }
  const pulse = { x: 0, y: 0, age: PULSE_IDLE }

  const scrollProgress = () => {
    const travel = contact?.offsetTop || 1
    const ratio = Math.min(1, Math.max(0, window.scrollY / travel))
    return ratio * (SCENES.length - 1)
  }

  const measure = () => {
    viewport.width = document.documentElement.clientWidth
    viewport.height = canvas.clientHeight
    const origin = headline.getBoundingClientRect()
    letterCenters = lettersFrom.map((letter) => {
      const box = letter.getBoundingClientRect()
      return { x: box.left - origin.left + box.width / 2, y: box.top - origin.top + box.height / 2 }
    })
  }

  const startRenderer = () => {
    if (!shapes) return
    const count = viewport.width < NARROW_VIEWPORT ? SEGMENTS_NARROW : SEGMENTS_WIDE
    renderer = createShapeRenderer(canvas, shapes, count)
  }

  const rotationOf = (index: number): Rotation => {
    const { tilt, spin } = SCENES[index]
    const lookX = (pointer.x / viewport.width - 0.5) * 2 * pointer.force
    const lookY = (pointer.y / viewport.height - 0.5) * 2 * pointer.force
    return [
      tilt[0] + Math.sin(time * SWAY_SPEED) * SWAY - lookY * POINTER_TILT,
      tilt[1] + Math.cos(time * SWAY_SPEED) * SWAY + lookX * POINTER_TILT + spin[0] * time,
      tilt[2] + spin[1] * time,
    ]
  }

  const updateWeights = (seconds: number, headlineTop: number, travel: number) => {
    const reach = WEIGHT_REACH * viewport.width
    const waveStrength = Math.sin(Math.PI * travel)
    const introStrength = Math.sin(Math.PI * intro)
    const near = (dx: number, dy = 0) => Math.exp(-(dx * dx + dy * dy) / (reach * reach))

    lettersFrom.forEach((letter, index) => {
      const center = letterCenters[index]
      const pull = Math.max(
        near(center.x - pointer.x, center.y + headlineTop - pointer.y) * pointer.force,
        near(center.x - travel * viewport.width) * waveStrength,
        near(center.x - intro * viewport.width) * introStrength,
      )
      const target = WEIGHT_REST + (WEIGHT_PEAK - WEIGHT_REST) * pull
      const before = Math.round(weights[index])
      weights[index] += (target - weights[index]) * ease(WEIGHT_EASE, seconds)
      const after = Math.round(weights[index])
      if (after === before) return
      letter.style.fontWeight = String(after)
      lettersTo[index].style.fontWeight = String(after)
    })
  }

  const paint = (seconds: number) => {
    const wipe = wipeOf(journey)
    const from = SCENES[wipe.from]
    const to = SCENES[wipe.to]
    const fromPlace = placeScene(from, viewport)
    const toPlace = placeScene(to, viewport)
    const wipeRadius = wipe.amount * coverRadius(toPlace, viewport)
    const headlineTop = headline.getBoundingClientRect().top
    const inkBoxes = inked.map((element) => element.getBoundingClientRect())

    headline.style.opacity = String(1 - smoothstep(EXIT_START, EXIT_END, -headlineTop / viewport.height))
    groundFrom.style.backgroundColor = colorVar(from.ground)
    groundTo.style.backgroundColor = colorVar(to.ground)
    groundTo.style.clipPath = `circle(${wipeRadius}px at ${toPlace.x}px ${toPlace.y}px)`
    headlineFrom.style.color = colorVar(from.ink)
    headlineTo.style.color = colorVar(to.ink)
    headlineTo.style.clipPath = `circle(${wipeRadius}px at ${toPlace.x}px ${toPlace.y - headlineTop}px)`
    inked.forEach((element, index) => {
      const box = inkBoxes[index]
      const distance = Math.hypot(
        box.left + box.width / 2 - toPlace.x,
        box.top + box.height / 2 - toPlace.y,
      )
      element.style.color = colorVar(distance < wipeRadius ? to.ink : from.ink)
    })

    if (!reducedMotion) updateWeights(seconds, headlineTop, wipe.travel)

    renderer?.draw({
      ...viewport,
      ratio: Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO),
      time,
      from: { shape: wipe.from, place: fromPlace, rotation: rotationOf(wipe.from), color: colors[from.line] },
      to: { shape: wipe.to, place: toPlace, rotation: rotationOf(wipe.to), color: colors[to.line] },
      morph: wipe.amount,
      wipeRadius,
      intro: smoothstep(0, 1, intro),
      pointer,
      pulse,
    })
  }

  const tick = (now: number) => {
    const seconds = Math.min((now - lastTime) / 1000, MAX_FRAME_SECONDS)
    lastTime = now
    time += seconds
    pulse.age += seconds
    if (renderer) intro = Math.min(1, intro + seconds / INTRO_SECONDS)
    journey = advance(journey, scrollProgress(), seconds)
    const follow = ease(POINTER_EASE, seconds)
    pointer.x += (pointerTarget.x - pointer.x) * follow
    pointer.y += (pointerTarget.y - pointer.y) * follow
    pointer.force += (pointerTarget.force - pointer.force) * follow
    paint(seconds)
    frameRequest = requestAnimationFrame(tick)
  }

  const paintStill = () => {
    journey = { progress: Math.round(scrollProgress()), leap: null }
    paint(0)
  }

  const refresh = () => {
    measure()
    if (reducedMotion) paintStill()
  }

  measure()
  journey = { progress: scrollProgress(), leap: null }
  window.addEventListener('resize', refresh, { signal })
  document.fonts?.ready.then(() => !signal.aborted && refresh())

  if (reducedMotion) {
    window.addEventListener('scroll', paintStill, { passive: true, signal })
    paintStill()
  } else {
    window.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType === 'touch') return
        if (pointerTarget.force === 0) {
          pointer.x = event.clientX
          pointer.y = event.clientY
        }
        Object.assign(pointerTarget, { x: event.clientX, y: event.clientY, force: 1 })
      },
      { passive: true, signal },
    )
    document.documentElement.addEventListener('pointerleave', () => (pointerTarget.force = 0), { signal })
    window.addEventListener(
      'pointerdown',
      (event) => Object.assign(pulse, { x: event.clientX, y: event.clientY, age: 0 }),
      { passive: true, signal },
    )
    lastTime = performance.now()
    frameRequest = requestAnimationFrame(tick)
  }

  canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault()
      renderer = null
    },
    { signal },
  )
  canvas.addEventListener(
    'webglcontextrestored',
    () => {
      startRenderer()
      if (reducedMotion) paintStill()
    },
    { signal },
  )

  fetch(shapesUrl, { signal })
    .then((response) => response.arrayBuffer())
    .then((buffer) => {
      if (signal.aborted) return
      shapes = decodeShapes(buffer)
      startRenderer()
      if (reducedMotion) paintStill()
    })
    .catch((error: unknown) => {
      if (!signal.aborted) console.error(error)
    })

  return () => {
    abort.abort()
    cancelAnimationFrame(frameRequest)
    renderer?.destroy()
  }
}
