import { buildSegments, POINT_SIZE, SEGMENT_SIZE, type Line } from '@/lib/shapes'
import type { Placement } from '@/lib/scenes'

export type Rgb = [number, number, number]
export type Rotation = [x: number, y: number, z: number]

export type Frame = {
  width: number
  height: number
  ratio: number
  time: number
  from: { shape: number; place: Placement; rotation: Rotation; color: Rgb }
  to: { shape: number; place: Placement; rotation: Rotation; color: Rgb }
  morph: number
  wipeRadius: number
  intro: number
  pointer: { x: number; y: number; force: number }
  pulse: { x: number; y: number; age: number }
}

const LINE_WIDTH = 1.4
const QUAD_VERTICES = 4
const FLOAT_BYTES = 4

const VERTEX = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aFromStart;
layout(location = 1) in vec3 aFromEnd;
layout(location = 2) in vec3 aToStart;
layout(location = 3) in vec3 aToEnd;

uniform vec2 uViewport;
uniform float uTime;
uniform float uMorph;
uniform float uIntro;
uniform float uHalfWidth;
uniform float uFeather;
uniform mat3 uFromRotation;
uniform mat3 uToRotation;
uniform vec3 uFromPlace;
uniform vec3 uToPlace;
uniform vec3 uPointer;
uniform vec3 uPulse;

out float vEdge;
out float vDepth;

const float PI = 3.14159265;
const float STAGGER = 0.6;
const float PERSPECTIVE = 0.3;
const float SWIRL = 0.12;
const float FLOW_SCALE = 3.2;
const float BREATH = 0.012;
const float POINTER_REACH = 0.17;
const float POINTER_PUSH = 0.085;
const float PULSE_SPEED = 1.15;
const float PULSE_BAND = 0.09;
const float PULSE_PUSH = 0.11;
const float PULSE_FADE = 1.5;

float hash(float n) {
  return fract(sin(n * 12.9898) * 43758.5453);
}

vec3 placed(vec3 point, mat3 rotation, vec3 place) {
  vec3 turned = rotation * point;
  float scale = place.z / (1.0 - turned.z * PERSPECTIVE);
  return vec3(place.xy + turned.xy * scale, turned.z);
}

vec3 project(vec3 fromPoint, vec3 toPoint, float delay) {
  float span = min(uViewport.x, uViewport.y);
  float morph = smoothstep(0.0, 1.0, uMorph * (1.0 + STAGGER) - delay * STAGGER);
  vec3 position = mix(
    placed(fromPoint, uFromRotation, uFromPlace),
    placed(toPoint, uToRotation, uToPlace),
    morph
  );

  float flight = sin(PI * morph);
  vec2 field = position.xy / span * FLOW_SCALE;
  float phase = uTime * 0.3;
  position.xy += vec2(
    sin(field.y + phase) + 0.5 * sin(field.y * 2.1 - phase),
    cos(field.x - phase) + 0.5 * cos(field.x * 1.7 + phase)
  ) * flight * SWIRL * span;

  position.xy += vec2(
    sin(position.y / span * 7.0 + uTime * 0.7),
    cos(position.x / span * 6.0 + uTime * 0.6)
  ) * BREATH * span;

  float id = float(gl_InstanceID);
  float arrival = 1.0 - smoothstep(0.0, 1.0, uIntro * (1.0 + STAGGER) - hash(id) * STAGGER);
  float angle = hash(id + 7.0) * PI * 2.0;
  position.xy += vec2(cos(angle), sin(angle)) * arrival * (0.3 + hash(id + 3.0)) * uViewport.x;

  vec2 away = position.xy - uPointer.xy;
  float distance = length(away) + 0.001;
  float reach = POINTER_REACH * span;
  position.xy += away / distance * exp(-distance * distance / (reach * reach)) * uPointer.z * POINTER_PUSH * span;

  vec2 blast = position.xy - uPulse.xy;
  float blastDistance = length(blast) + 0.001;
  float ring = (blastDistance - uPulse.z * PULSE_SPEED * span) / (PULSE_BAND * span);
  float fade = max(0.0, 1.0 - uPulse.z / PULSE_FADE);
  position.xy += blast / blastDistance * exp(-ring * ring) * fade * PULSE_PUSH * span;

  return position;
}

void main() {
  vec2 origin = placed(aFromStart, uFromRotation, uFromPlace).xy;
  float delay = min(1.0, distance(origin, uToPlace.xy) / length(uViewport));
  vec3 start = project(aFromStart, aToStart, delay);
  vec3 end = project(aFromEnd, aToEnd, delay);

  vec2 along = end.xy - start.xy;
  vec2 normal = normalize(vec2(-along.y, along.x) + vec2(0.00001));
  float side = float(gl_VertexID & 1) * 2.0 - 1.0;
  vec3 point = gl_VertexID < 2 ? start : end;

  vEdge = side * (uHalfWidth + uFeather);
  vDepth = point.z;

  vec2 pixel = point.xy + normal * vEdge;
  gl_Position = vec4(pixel.x / uViewport.x * 2.0 - 1.0, 1.0 - pixel.y / uViewport.y * 2.0, 0.0, 1.0);
}
`

const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 uViewport;
uniform float uRatio;
uniform float uHalfWidth;
uniform float uFeather;
uniform vec3 uFromColor;
uniform vec3 uToColor;
uniform vec3 uWipe;

in float vEdge;
in float vDepth;
out vec4 outColor;

const float FAR_ALPHA = 0.4;

void main() {
  vec2 pixel = vec2(gl_FragCoord.x, uViewport.y * uRatio - gl_FragCoord.y) / uRatio;
  vec3 color = distance(pixel, uWipe.xy) < uWipe.z ? uToColor : uFromColor;
  float edge = 1.0 - smoothstep(uHalfWidth - uFeather, uHalfWidth + uFeather, abs(vEdge));
  float alpha = edge * mix(FAR_ALPHA, 1.0, smoothstep(-0.9, 0.5, vDepth));
  outColor = vec4(color * alpha, alpha);
}
`

const UNIFORMS = [
  'uViewport',
  'uTime',
  'uMorph',
  'uIntro',
  'uRatio',
  'uHalfWidth',
  'uFeather',
  'uFromRotation',
  'uToRotation',
  'uFromPlace',
  'uToPlace',
  'uFromColor',
  'uToColor',
  'uPointer',
  'uPulse',
  'uWipe',
] as const

type UniformName = (typeof UNIFORMS)[number]

function rotationMatrix([x, y, z]: Rotation): Float32Array {
  const [cx, sx, cy, sy, cz, sz] = [x, y, z].flatMap((angle) => [Math.cos(angle), Math.sin(angle)])
  return new Float32Array([
    cy * cz,
    sx * sy * cz + cx * sz,
    -cx * sy * cz + sx * sz,
    -cy * sz,
    -sx * sy * sz + cx * cz,
    cx * sy * sz + sx * cz,
    sy,
    -sx * cy,
    cx * cy,
  ])
}

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type)
  if (!shader) throw new Error('shader allocation failed')
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return shader
}

function link(gl: WebGL2RenderingContext): WebGLProgram {
  const program = gl.createProgram()
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  gl.deleteShader(vertex)
  gl.deleteShader(fragment)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? 'program link failed')
  }
  return program
}

export function createShapeRenderer(canvas: HTMLCanvasElement, shapes: Line[][], count: number) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true })
  if (!gl) return null

  const program = link(gl)
  const array = gl.createVertexArray()
  const buffers = shapes.map((lines) => {
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, buildSegments(lines, count), gl.STATIC_DRAW)
    return buffer
  })
  const uniforms = Object.fromEntries(
    UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)]),
  ) as Record<UniformName, WebGLUniformLocation | null>

  const bindShape = (shape: number, location: number) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[shape])
    for (let end = 0; end < 2; end++) {
      gl.enableVertexAttribArray(location + end)
      gl.vertexAttribPointer(
        location + end,
        POINT_SIZE,
        gl.FLOAT,
        false,
        SEGMENT_SIZE * FLOAT_BYTES,
        end * POINT_SIZE * FLOAT_BYTES,
      )
      gl.vertexAttribDivisor(location + end, 1)
    }
  }

  const draw = (frame: Frame) => {
    const { width, height, ratio, from, to, pointer, pulse } = frame
    const pixelWidth = Math.round(width * ratio)
    const pixelHeight = Math.round(height * ratio)
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth
      canvas.height = pixelHeight
    }

    gl.viewport(0, 0, pixelWidth, pixelHeight)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.useProgram(program)
    gl.bindVertexArray(array)
    bindShape(from.shape, 0)
    bindShape(to.shape, 2)

    gl.uniform2f(uniforms.uViewport, width, height)
    gl.uniform1f(uniforms.uTime, frame.time)
    gl.uniform1f(uniforms.uMorph, frame.morph)
    gl.uniform1f(uniforms.uIntro, frame.intro)
    gl.uniform1f(uniforms.uRatio, ratio)
    gl.uniform1f(uniforms.uHalfWidth, LINE_WIDTH / 2)
    gl.uniform1f(uniforms.uFeather, 0.5 / ratio)
    gl.uniformMatrix3fv(uniforms.uFromRotation, false, rotationMatrix(from.rotation))
    gl.uniformMatrix3fv(uniforms.uToRotation, false, rotationMatrix(to.rotation))
    gl.uniform3f(uniforms.uFromPlace, from.place.x, from.place.y, from.place.radius)
    gl.uniform3f(uniforms.uToPlace, to.place.x, to.place.y, to.place.radius)
    gl.uniform3fv(uniforms.uFromColor, from.color)
    gl.uniform3fv(uniforms.uToColor, to.color)
    gl.uniform3f(uniforms.uPointer, pointer.x, pointer.y, pointer.force)
    gl.uniform3f(uniforms.uPulse, pulse.x, pulse.y, pulse.age)
    gl.uniform3f(uniforms.uWipe, to.place.x, to.place.y, frame.wipeRadius)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, QUAD_VERTICES, count)
  }

  const destroy = () => {
    buffers.forEach((buffer) => gl.deleteBuffer(buffer))
    gl.deleteVertexArray(array)
    gl.deleteProgram(program)
  }

  return { draw, destroy }
}

export type ShapeRenderer = NonNullable<ReturnType<typeof createShapeRenderer>>
