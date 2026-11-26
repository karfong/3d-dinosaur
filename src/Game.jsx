import React, { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Dino, Obstacle, Tree, OBSTACLE_TYPES } from './models.jsx'

export const LEVELS = [
  { name: 'Jungle Morning', sky: '#a9e8a0', ground: '#2f9a3f', path: '#8a6a3a', light: 1.0 },
  { name: 'Deep Jungle', sky: '#6fc27a', ground: '#217a31', path: '#74552d', light: 0.9 },
  { name: 'Misty Swamp', sky: '#a5bfa3', ground: '#3f7440', path: '#5f5a35', light: 0.8 },
  { name: 'Jungle Sunset', sky: '#f2a766', ground: '#2d7a30', path: '#7a4f28', light: 0.8 },
  { name: 'Jungle Night', sky: '#0f2a1d', ground: '#14451f', path: '#4a3820', light: 0.4 },
]

const DX = -3 // dino x position
const GRAVITY = 42
const JUMP_V = 15.5
const POOL = 8
const TREES = 22
const DASHES = 18
const LEVEL_SCORE = 400

export const levelInfo = (level) => LEVELS[(level - 1) % LEVELS.length]
export const speedFor = (level) => Math.min(10 + (level - 1) * 2.2, 30)

export default function Game({ status, onStart, onScore, onLevel, onOver, palette }) {
  const dino = useRef({})
  const obstacleRefs = useRef([])
  const treeRefs = useRef([])
  const dashRefs = useRef([])
  const statusRef = useRef(status)
  const cb = useRef({})
  cb.current = { onStart, onScore, onLevel, onOver }

  const g = useRef({
    y: 0, vy: 0, duck: false, dist: 0, score: 0, level: 1,
    nextSpawn: 20, obstacles: Array.from({ length: POOL }, () => ({ active: false, x: 0, type: 'cactus' })),
  })

  const treeData = useMemo(
    () => Array.from({ length: TREES }, (_, i) => ({
      x: -20 + (i / TREES) * 70 + Math.random() * 2,
      z: -(4 + Math.random() * 12) - (i % 2) * 3,
      s: 0.8 + Math.random() * 0.8,
    })),
    []
  )

  // reset when a new run starts
  useEffect(() => {
    statusRef.current = status
    if (status === 'playing') {
      const s = g.current
      Object.assign(s, { y: 0, vy: 0, duck: false, dist: 0, score: 0, level: 1, nextSpawn: 22 })
      s.obstacles.forEach((o) => (o.active = false))
    }
  }, [status])

  // input
  useEffect(() => {
    const s = g.current
    const jump = () => {
      if (statusRef.current !== 'playing') return cb.current.onStart()
      if (s.y <= 0.001) s.vy = JUMP_V
    }
    const down = (e) => {
      if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) { e.preventDefault(); if (!e.repeat) jump() }
      if (['ArrowDown', 'KeyS'].includes(e.code)) { e.preventDefault(); s.duck = true }
    }
    const up = (e) => { if (['ArrowDown', 'KeyS'].includes(e.code)) s.duck = false }
    const pointer = (e) => { if (e.target.tagName === 'CANVAS') jump() }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    const duckEv = (e) => { s.duck = e.detail }
    window.addEventListener('dino-duck', duckEv)
    window.addEventListener('pointerdown', pointer)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('pointerdown', pointer)
      window.removeEventListener('dino-duck', duckEv)
    }
  }, [])

  const spawn = (s) => {
    const o = s.obstacles.find((x) => !x.active)
    if (!o) return
    const pool = ['cactus', 'cactus']
    if (s.level >= 3) pool.push('bird', 'bird')
    o.type = pool[Math.floor(Math.random() * pool.length)]
    o.x = 32
    o.active = true
  }

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const s = g.current
    const playing = statusRef.current === 'playing'
    const speed = playing ? speedFor(s.level) : 0
    const t = clock.elapsedTime

    if (playing) {
      s.dist += speed * dt
      const score = Math.floor(s.dist)
      if (score !== s.score) {
        s.score = score
        cb.current.onScore(score)
        const lvl = 1 + Math.floor(score / LEVEL_SCORE)
        if (lvl !== s.level) { s.level = lvl; cb.current.onLevel(lvl) }
      }

      // dino physics
      const fall = s.duck && s.y > 0 ? 2.2 : 1
      s.vy -= GRAVITY * fall * dt
      s.y = Math.max(0, s.y + s.vy * dt)
      if (s.y === 0 && s.vy < 0) s.vy = 0

      // spawn
      s.nextSpawn -= speed * dt
      if (s.nextSpawn <= 0) {
        spawn(s)
        s.nextSpawn = speed * 0.95 + 7 + Math.random() * 10
      }

      // move + collide
      const ducking = s.duck && s.y === 0
      const dTop = s.y + (ducking ? 1.1 : 1.9)
      for (const o of s.obstacles) {
        if (!o.active) continue
        o.x -= speed * dt
        if (o.x < -14) { o.active = false; continue }
        const d = OBSTACLE_TYPES[o.type]
        const hw = d.w / 2 - 0.15
        const hit =
          o.x + hw > DX - 0.5 && o.x - hw < DX + 0.9 &&
          s.y < d.y + d.h - 0.05 && dTop > d.y + 0.05
        if (hit) {
          statusRef.current = 'over'
          cb.current.onOver(s.score)
        }
      }
    }

    // --- visuals ---
    const api = dino.current
    if (api.root?.current) {
      api.root.current.position.set(DX, s.y, 0)
      const ducking = s.duck && s.y === 0 && playing
      api.inner.current.scale.y = ducking ? 0.55 : 1
      api.inner.current.rotation.z = ducking ? -0.15 : 0
      const swing = playing && s.y === 0 ? Math.sin(t * speed * 1.1) * 0.9 : 0
      api.legL.current.rotation.z = swing
      api.legR.current.rotation.z = -swing
      api.tail.current.rotation.z = Math.sin(t * 6) * (playing ? 0.05 : 0.15)
      api.root.current.rotation.z = statusRef.current === 'over' ? 0.2 : 0
      api.root.current.position.y += statusRef.current === 'ready' ? Math.sin(t * 2.5) * 0.05 : 0
    }

    obstacleRefs.current.forEach((ref, i) => {
      const o = s.obstacles[i]
      const r = ref?.refs.current
      if (!r) return
      r.root.visible = o.active
      if (!o.active) return
      r.root.position.x = o.x
      for (const k of ['cactus', 'bird']) r[k].visible = k === o.type
      if (o.type === 'bird') ref.wings.current.rotation.x = Math.sin(t * 14) * 0.5
    })

    treeRefs.current.forEach((m, i) => {
      if (!m) return
      const d = treeData[i]
      d.x -= speed * 0.85 * dt
      if (d.x < -22) d.x += 70
      m.position.set(d.x, 0, d.z)
    })

    dashRefs.current.forEach((m, i) => {
      if (!m) return
      m.position.x -= speed * dt
      if (m.position.x < -18) m.position.x += DASHES * 2.4
      void i
    })
  })

  return (
    <>
      <Dino api={dino} />
      {Array.from({ length: POOL }, (_, i) => (
        <Obstacle key={i} ref={(el) => (obstacleRefs.current[i] = el)} />
      ))}
      {treeData.map((d, i) => (
        <group key={i} ref={(el) => (treeRefs.current[i] = el)} position={[d.x, 0, d.z]}>
          <Tree scale={d.s} />
        </group>
      ))}

      {/* ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -4]} receiveShadow>
        <planeGeometry args={[140, 40]} />
        <meshStandardMaterial color={palette.ground} />
      </mesh>
      {/* running path */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[10, 0, 0]} receiveShadow>
        <planeGeometry args={[100, 4]} />
        <meshStandardMaterial color={palette.path} />
      </mesh>
      {Array.from({ length: DASHES }, (_, i) => (
        <mesh key={i} ref={(el) => (dashRefs.current[i] = el)} rotation={[-Math.PI / 2, 0, 0]} position={[-18 + i * 2.4, 0.01, 1.4]}>
          <planeGeometry args={[1, 0.12]} />
          <meshStandardMaterial color="#d9c58f" />
        </mesh>
      ))}
    </>
  )
}

