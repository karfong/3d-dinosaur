import React from 'react'

const BROWN = '#8b5a2b'
const DARK_BROWN = '#5e3b1a'
const BELLY = '#c9a06a'

const Box = ({ pos = [0, 0, 0], size, color, rot = [0, 0, 0] }) => (
  <mesh position={pos} rotation={rot} castShadow>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} flatShading />
  </mesh>
)

// Dinosaur faces +x. `api.current` receives refs used for animation.
export function Dino({ api }) {
  const root = React.useRef()
  const inner = React.useRef()
  const legL = React.useRef()
  const legR = React.useRef()
  const tail = React.useRef()
  React.useEffect(() => {
    api.current = { root, inner, legL, legR, tail }
  }, [api])

  return (
    <group ref={root}>
      <group ref={inner}>
        {/* body */}
        <Box pos={[0, 1.15, 0]} size={[1.3, 0.95, 0.8]} color={BROWN} />
        <Box pos={[0.12, 1.0, 0]} size={[1.0, 0.55, 0.82]} color={BELLY} />
        {/* neck + head */}
        <Box pos={[0.65, 1.7, 0]} size={[0.5, 0.8, 0.6]} color={BROWN} />
        <Box pos={[0.95, 2.05, 0]} size={[0.95, 0.65, 0.7]} color={BROWN} />
        <Box pos={[1.45, 1.95, 0]} size={[0.3, 0.4, 0.6]} color={DARK_BROWN} />
        {/* eyes */}
        <Box pos={[1.05, 2.2, 0.36]} size={[0.2, 0.2, 0.05]} color="#ffffff" />
        <Box pos={[1.1, 2.2, 0.39]} size={[0.1, 0.1, 0.03]} color="#111111" />
        <Box pos={[1.05, 2.2, -0.36]} size={[0.2, 0.2, 0.05]} color="#ffffff" />
        <Box pos={[1.1, 2.2, -0.39]} size={[0.1, 0.1, 0.03]} color="#111111" />
        {/* back spikes */}
        {[-0.45, -0.1, 0.25].map((x) => (
          <Box key={x} pos={[x, 1.72, 0]} size={[0.22, 0.25, 0.2]} color={DARK_BROWN} rot={[0, 0, Math.PI / 4]} />
        ))}
        {/* arms */}
        <Box pos={[0.55, 1.0, 0.45]} size={[0.3, 0.14, 0.14]} color={DARK_BROWN} />
        <Box pos={[0.55, 1.0, -0.45]} size={[0.3, 0.14, 0.14]} color={DARK_BROWN} />
        {/* tail */}
        <group ref={tail} position={[-0.65, 1.25, 0]}>
          <Box pos={[-0.4, -0.05, 0]} size={[0.9, 0.5, 0.5]} color={BROWN} />
          <Box pos={[-1.1, -0.1, 0]} size={[0.6, 0.3, 0.3]} color={DARK_BROWN} />
        </group>
        {/* legs (pivot at hip) */}
        <group ref={legL} position={[0.1, 0.75, 0.25]}>
          <Box pos={[0, -0.35, 0]} size={[0.35, 0.7, 0.3]} color={DARK_BROWN} />
          <Box pos={[0.15, -0.7, 0]} size={[0.55, 0.12, 0.34]} color="#3f2610" />
        </group>
        <group ref={legR} position={[-0.2, 0.75, -0.25]}>
          <Box pos={[0, -0.35, 0]} size={[0.35, 0.7, 0.3]} color={DARK_BROWN} />
          <Box pos={[0.15, -0.7, 0]} size={[0.55, 0.12, 0.34]} color="#3f2610" />
        </group>
      </group>
    </group>
  )
}

const CACTUS = '#1e7a2f'
const CACTUS_LIGHT = '#2fa043'

function CactusPlant({ x = 0, h = 1.6, s = 1 }) {
  return (
    <group position={[x, 0, 0]} scale={s}>
      <Box pos={[0, h / 2, 0]} size={[0.45, h, 0.45]} color={CACTUS} />
      <Box pos={[0.4, h * 0.55, 0]} size={[0.4, 0.2, 0.25]} color={CACTUS_LIGHT} />
      <Box pos={[0.55, h * 0.55 + 0.3, 0]} size={[0.2, 0.55, 0.25]} color={CACTUS_LIGHT} />
      <Box pos={[-0.4, h * 0.4, 0]} size={[0.4, 0.2, 0.25]} color={CACTUS_LIGHT} />
      <Box pos={[-0.55, h * 0.4 + 0.25, 0]} size={[0.2, 0.45, 0.25]} color={CACTUS_LIGHT} />
    </group>
  )
}

// The three cactus shapes; the game toggles visibility.
export const OBSTACLE_TYPES = {
  cactus: { w: 1.1, h: 1.7, y: 0 },
  bird: { w: 1.3, h: 0.5, y: 1.45 },
}

export const Obstacle = React.forwardRef(function Obstacle(_, ref) {
  const refs = React.useRef({})
  const wings = React.useRef()
  const set = (k) => (el) => (refs.current[k] = el)
  React.useImperativeHandle(ref, () => ({ refs, wings }))
  return (
    <group visible={false} ref={set('root')}>
      <group ref={set('cactus')}><CactusPlant /></group>
      <group ref={set('bird')} position={[0, 1.7, 0]}>
        <Box pos={[0, 0, 0]} size={[0.9, 0.3, 0.4]} color="#4a3b6b" />
        <Box pos={[-0.55, 0.05, 0]} size={[0.4, 0.15, 0.2]} color="#4a3b6b" />
        <Box pos={[0.6, 0.1, 0]} size={[0.4, 0.28, 0.3]} color="#4a3b6b" />
        <Box pos={[0.9, 0.08, 0]} size={[0.35, 0.1, 0.12]} color="#f2a516" />
        <group ref={wings}>
          <Box pos={[0, 0.1, 0.55]} size={[0.7, 0.05, 0.7]} color="#6b5a94" />
          <Box pos={[0, 0.1, -0.55]} size={[0.7, 0.05, 0.7]} color="#6b5a94" />
        </group>
      </group>
    </group>
  )
})

export function Tree({ scale = 1 }) {
  return (
    <group scale={scale}>
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.45, 3, 6]} />
        <meshStandardMaterial color="#5b3a1e" flatShading />
      </mesh>
      <mesh position={[0, 3.8, 0]} castShadow>
        <icosahedronGeometry args={[1.8, 0]} />
        <meshStandardMaterial color="#1f6b2c" flatShading />
      </mesh>
      <mesh position={[0.9, 3.2, 0.5]} castShadow>
        <icosahedronGeometry args={[1.2, 0]} />
        <meshStandardMaterial color="#2a8a38" flatShading />
      </mesh>
      <mesh position={[-0.9, 3.0, -0.3]} castShadow>
        <icosahedronGeometry args={[1.3, 0]} />
        <meshStandardMaterial color="#238233" flatShading />
      </mesh>
    </group>
  )
}
