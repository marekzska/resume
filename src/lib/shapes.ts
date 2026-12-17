export type Line = Float32Array

export const POINT_SIZE = 3
export const SEGMENT_SIZE = POINT_SIZE * 2

const GRID = 2047
const VARINT_BITS = 7
const VARINT_MASK = 0x7f
const VARINT_MORE = 0x80
const SECTORS = 120

export function decodeShapes(buffer: ArrayBuffer): Line[][] {
  const bytes = new Uint8Array(buffer)
  let cursor = 1

  const readVarint = () => {
    let value = 0
    let shift = 0
    let byte: number
    do {
      byte = bytes[cursor++]
      value |= (byte & VARINT_MASK) << shift
      shift += VARINT_BITS
    } while (byte & VARINT_MORE)
    return value
  }

  const readDelta = () => {
    const value = readVarint()
    return value & 1 ? -(value + 1) / 2 : value / 2
  }

  const readLine = (): Line => {
    const line = new Float32Array(readVarint() * POINT_SIZE)
    const point = [0, 0, 0]
    for (let offset = 0; offset < line.length; offset += POINT_SIZE) {
      for (let axis = 0; axis < POINT_SIZE; axis++) {
        point[axis] += readDelta()
        line[offset + axis] = point[axis] / GRID
      }
    }
    return line
  }

  return Array.from({ length: bytes[0] }, () => Array.from({ length: readVarint() }, readLine))
}

function cumulativeLengths(line: Line): number[] {
  const lengths = [0]
  for (let i = POINT_SIZE; i < line.length; i += POINT_SIZE) {
    const step = Math.hypot(
      line[i] - line[i - 3],
      line[i + 1] - line[i - 2],
      line[i + 2] - line[i - 1],
    )
    lengths.push(lengths[lengths.length - 1] + step)
  }
  return lengths
}

export function buildSegments(lines: Line[], count: number): Float32Array {
  const lengths = lines.map(cumulativeLengths)
  const total = lengths.reduce((sum, line) => sum + line[line.length - 1], 0)
  const spare = count - lines.length
  const segments = new Float32Array(count * SEGMENT_SIZE)

  let drawn = 0
  let written = 0

  lines.forEach((line, index) => {
    const along = lengths[index]
    const length = along[along.length - 1]
    drawn += length
    const end = Math.round((drawn / total) * spare) + index + 1
    const pieces = end - written
    let knot = 0

    const writePoint = (step: number, offset: number) => {
      const distance = (step / pieces) * length
      while (knot < along.length - 2 && along[knot + 1] < distance) knot++
      const span = along[knot + 1] - along[knot]
      const ratio = span > 0 ? (distance - along[knot]) / span : 0
      for (let axis = 0; axis < POINT_SIZE; axis++) {
        const from = line[knot * POINT_SIZE + axis]
        const to = line[(knot + 1) * POINT_SIZE + axis]
        segments[offset + axis] = from + (to - from) * ratio
      }
    }

    for (let piece = 0; piece < pieces; piece++) {
      const offset = (written + piece) * SEGMENT_SIZE
      writePoint(piece, offset)
      writePoint(piece + 1, offset + POINT_SIZE)
    }
    written = end
  })

  return arrangeByPosition(segments)
}

function arrangeByPosition(segments: Float32Array): Float32Array {
  const count = segments.length / SEGMENT_SIZE
  const sectorSize = Math.ceil(count / SECTORS)
  const middles = Array.from({ length: count }, (_, index) => {
    const offset = index * SEGMENT_SIZE
    const x = segments[offset] + segments[offset + POINT_SIZE]
    const y = segments[offset + 1] + segments[offset + POINT_SIZE + 1]
    return { offset, angle: Math.atan2(y, x), radius: Math.hypot(x, y) }
  }).sort((a, b) => a.angle - b.angle)

  const arranged = new Float32Array(segments.length)
  for (let sector = 0; sector < count; sector += sectorSize) {
    middles
      .slice(sector, sector + sectorSize)
      .sort((a, b) => a.radius - b.radius)
      .forEach(({ offset }, index) => {
        const start = segments.subarray(offset, offset + POINT_SIZE)
        const end = segments.subarray(offset + POINT_SIZE, offset + SEGMENT_SIZE)
        const target = (sector + index) * SEGMENT_SIZE
        const forward = start[0] <= end[0]
        arranged.set(forward ? start : end, target)
        arranged.set(forward ? end : start, target + POINT_SIZE)
      })
  }
  return arranged
}
