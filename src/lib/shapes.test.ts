import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SCENES } from './scenes'
import { buildSegments, decodeShapes, SEGMENT_SIZE } from './shapes'

const COUNT = 14000
const EXTENT = 1.05

const file = readFileSync('src/assets/shapes.bin')
const shapes = decodeShapes(new Uint8Array(file).buffer)

describe('shapes.bin', () => {
  it('holds one shape per scene', () => {
    expect(shapes).toHaveLength(SCENES.length)
  })

  it.each(shapes.map((lines, index) => [index, lines] as const))(
    'resamples shape %i to a fixed number of finite, in-bounds segments',
    (_, lines) => {
      const segments = buildSegments(lines, COUNT)
      expect(segments).toHaveLength(COUNT * SEGMENT_SIZE)
      expect(segments.every((value) => Math.abs(value) <= EXTENT)).toBe(true)
    },
  )
})

describe('buildSegments', () => {
  it('splits a line evenly and keeps its full length', () => {
    const segments = buildSegments([new Float32Array([-1, 0, 0, 1, 0, 0])], 4)
    const spans = Array.from({ length: 4 }, (_, index) => {
      const offset = index * SEGMENT_SIZE
      return [segments[offset], segments[offset + 3]]
    }).sort((a, b) => a[0] - b[0])
    expect(spans).toEqual([[-1, -0.5], [-0.5, 0], [0, 0.5], [0.5, 1]])
  })
})
