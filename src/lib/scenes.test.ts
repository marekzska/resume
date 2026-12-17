import { describe, expect, it } from 'vitest'
import { advance, coverRadius, placeScene, SCENES, wipeAt, wipeOf, type Journey } from './scenes'

const LAST = SCENES.length - 1

describe('wipeAt', () => {
  it('rests on a scene at every whole step', () => {
    SCENES.forEach((_, index) => {
      expect(wipeAt(index)).toMatchObject({ from: index, amount: 0 })
    })
  })

  it('wipes towards the next scene in between', () => {
    const wipe = wipeAt(1.5)
    expect(wipe).toMatchObject({ from: 1, to: 2 })
    expect(wipe.amount).toBeGreaterThan(0)
    expect(wipe.amount).toBeLessThan(1)
  })

  it('never runs past the last scene', () => {
    expect(wipeAt(LAST + 1)).toMatchObject({ from: LAST, to: LAST, amount: 0 })
  })
})

describe('advance', () => {
  const FRAME = 1 / 60

  const run = (start: number, target: number, seconds: number) => {
    let journey: Journey = { progress: start, leap: null }
    const visited = new Set<number>()
    for (let time = 0; time < seconds; time += FRAME) {
      journey = advance(journey, target, FRAME)
      const wipe = wipeOf(journey)
      visited.add(wipe.from)
      if (wipe.amount > 0) visited.add(wipe.to)
    }
    return { journey, visited: [...visited].sort() }
  }

  it('leaps over the scenes in between on a long jump, both ways', () => {
    expect(run(0, LAST, 4)).toEqual({ journey: { progress: LAST, leap: null }, visited: [0, LAST] })
    expect(run(LAST, 0, 4)).toEqual({ journey: { progress: 0, leap: null }, visited: [0, LAST] })
  })

  it('limits the speed of a single wipe', () => {
    expect(run(0, 1, 0.5).journey.progress).toBeLessThan(0.5)
    expect(run(0, 1, 4).journey.progress).toBeCloseTo(1)
  })
})

describe('placement', () => {
  it('reaches the farthest corner of the viewport', () => {
    expect(coverRadius({ x: 0, y: 0 }, { width: 300, height: 400 })).toBe(500)
  })

  it('pulls shapes towards the centre in portrait', () => {
    const portrait = placeScene(SCENES[0], { width: 400, height: 800 })
    expect(Math.abs(portrait.x / 400 - 0.5)).toBeLessThan(Math.abs(SCENES[0].x - 0.5))
  })
})
