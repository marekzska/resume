export type ColorToken = 'canvas' | 'ember' | 'parchment' | 'gold'

export type Scene = {
  ground: ColorToken
  ink: ColorToken
  line: ColorToken
  x: number
  y: number
  size: number
  cover?: boolean
  tilt: [x: number, y: number, z: number]
  spin: [y: number, z: number]
}

export type Viewport = { width: number; height: number }
export type Placement = { x: number; y: number; radius: number }
export type Wipe = { from: number; to: number; amount: number; travel: number }
export type Leap = { from: number; to: number; travel: number }
export type Journey = { progress: number; leap: Leap | null }

export const SCENES: Scene[] = [
  { ground: 'canvas', ink: 'parchment', line: 'ember', x: 0.68, y: 0.46, size: 1.2, tilt: [-0.5, 0.35, 0], spin: [0, 0.07] },
  { ground: 'ember', ink: 'parchment', line: 'canvas', x: 0.5, y: 0.5, size: 1.25, cover: true, tilt: [0, 0, 0], spin: [0, 0] },
  { ground: 'parchment', ink: 'canvas', line: 'ember', x: 0.7, y: 0.42, size: 1.2, tilt: [0.1, 0, 0.3], spin: [0.22, 0] },
  { ground: 'gold', ink: 'canvas', line: 'parchment', x: 0.6, y: 0.42, size: 1.45, tilt: [0.2, 0, 0], spin: [0, -0.09] },
  { ground: 'canvas', ink: 'parchment', line: 'gold', x: 0.64, y: 0.42, size: 1.3, tilt: [0, 0, 0], spin: [0, 0] },
]

const WIPE_START = 0.1
const WIPE_END = 0.85
const SCROLL_EASE = 5
const MAX_SCENES_PER_SECOND = 0.9
const LEAP_DISTANCE = 1.1
const LEAP_SECONDS = 1.5
const PORTRAIT_SHIFT = 0.35
const PORTRAIT_Y = 0.36

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export const ease = (rate: number, seconds: number) => 1 - Math.exp(-rate * seconds)

export const smoothstep = (start: number, end: number, value: number) => {
  const ratio = clamp((value - start) / (end - start), 0, 1)
  return ratio * ratio * (3 - 2 * ratio)
}

export function wipeAt(progress: number): Wipe {
  const last = SCENES.length - 1
  const position = clamp(progress, 0, last)
  const from = Math.floor(position)
  const travel = position - from
  const amount = smoothstep(WIPE_START, WIPE_END, travel)
  if (amount >= 1) return { from: from + 1, to: from + 1, amount: 0, travel }
  return { from, to: Math.min(from + 1, last), amount, travel }
}

export function wipeOf({ progress, leap }: Journey): Wipe {
  return leap ? { ...leap, amount: smoothstep(0, 1, leap.travel) } : wipeAt(progress)
}

export function advance({ progress, leap }: Journey, target: number, seconds: number): Journey {
  if (leap) {
    const travel = leap.travel + seconds / LEAP_SECONDS
    return travel >= 1 ? { progress: leap.to, leap: null } : { progress, leap: { ...leap, travel } }
  }

  const distance = target - progress
  const { from, amount } = wipeAt(progress)
  const to = Math.round(target)
  if (amount === 0 && Math.abs(distance) > LEAP_DISTANCE && to !== from) {
    return { progress, leap: { from, to, travel: 0 } }
  }

  const limit = MAX_SCENES_PER_SECOND * seconds
  const step = clamp(distance * ease(SCROLL_EASE, seconds), -limit, limit)
  return { progress: progress + step, leap: null }
}

export function placeScene(scene: Scene, { width, height }: Viewport): Placement {
  const portrait = height > width && !scene.cover
  return {
    x: width * (portrait ? 0.5 + (scene.x - 0.5) * PORTRAIT_SHIFT : scene.x),
    y: height * (portrait ? PORTRAIT_Y : scene.y),
    radius: (scene.size * (scene.cover ? Math.max(width, height) : Math.sqrt(width * height))) / 2,
  }
}

export function coverRadius({ x, y }: { x: number; y: number }, { width, height }: Viewport): number {
  return Math.hypot(Math.max(x, width - x), Math.max(y, height - y))
}
