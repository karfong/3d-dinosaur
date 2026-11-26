import React, { useCallback, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import Game, { levelInfo } from './Game.jsx'

function CameraRig() {
  const { camera, size } = useThree()
  React.useLayoutEffect(() => {
    const aspect = size.width / size.height
    const z = aspect < 1.5 ? Math.min(11 * (1.5 / aspect) ** 0.9, 32) : 11
    camera.position.set(-1, 4.5 + (z - 11) * 0.15, z)
    camera.lookAt(0, 1.4, 0)
  }, [camera, size])
  return null
}

const setDuck = (v) => window.dispatchEvent(new CustomEvent('dino-duck', { detail: v }))

export default function App() {
  const [status, setStatus] = useState('ready')
  const [score, setScore] = useState(0)
  const [level, setLevel] = useState(1)
  const [best, setBest] = useState(() => Number(localStorage.getItem('dino3d-best') || 0))

  const palette = levelInfo(level)

  const start = useCallback(() => {
    setScore(0)
    setLevel(1)
    setStatus('playing')
  }, [])

  const over = useCallback((final) => {
    setStatus('over')
    setBest((b) => {
      const nb = Math.max(b, final)
      localStorage.setItem('dino3d-best', String(nb))
      return nb
    })
  }, [])

  return (
    <>
      <Canvas
        shadows
        camera={{ position: [-1, 4.5, 11], fov: 50 }}
        onCreated={({ camera }) => camera.lookAt(0, 1.4, 0)}
      >
        <CameraRig />
        <color attach="background" args={[palette.sky]} />
        <fog attach="fog" args={[palette.sky, 20, 70]} />
        <ambientLight intensity={0.6 * palette.light + 0.2} />
        <directionalLight
          position={[6, 12, 8]}
          intensity={1.4 * palette.light}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-20}
          shadow-camera-right={20}
          shadow-camera-top={15}
          shadow-camera-bottom={-15}
        />
        <Game
          status={status}
          palette={palette}
          onStart={start}
          onScore={setScore}
          onLevel={setLevel}
          onOver={over}
        />
      </Canvas>

      {status === 'playing' && (
        <button
          className="duck-btn"
          onPointerDown={(e) => { e.preventDefault(); setDuck(true) }}
          onPointerUp={() => setDuck(false)}
          onPointerLeave={() => setDuck(false)}
          onPointerCancel={() => setDuck(false)}
          onContextMenu={(e) => e.preventDefault()}
        >
          DUCK
        </button>
      )}

      <div className="hud">
        <div className="top">
          <span>Level {level} · {palette.name}</span>
          <span>HI {String(best).padStart(5, '0')} &nbsp; {String(score).padStart(5, '0')}</span>
        </div>
        {status === 'playing' && level > 1 && score % 400 < 60 && (
          <div className="banner" key={level}>Level {level}</div>
        )}
        {status === 'ready' && (
          <div className="center">
            <h1>Jungle Dino 3D</h1>
            <p>Press SPACE / ↑ to jump, ↓ to duck. Click or tap also jumps.</p>
            <p>Press SPACE or tap to start</p>
          </div>
        )}
        {status === 'over' && (
          <div className="center">
            <h1>Game Over</h1>
            <p>Score {score} · Level {level}</p>
            <p>Press SPACE or tap to restart</p>
          </div>
        )}
      </div>
    </>
  )
}

