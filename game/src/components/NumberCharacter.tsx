import React, { useRef } from 'react';
import { View } from 'react-native';
import { Canvas, useFrame } from '@react-three/fiber';
import { RoundedBox, Edges } from '@react-three/drei';
import * as THREE from 'three';
import { NUMBER_COLORS } from '../theme';

const RAINBOW = ['#E53935', '#FB8C00', '#FDD835', '#43A047', '#29B6F6', '#3949AB', '#8E24AA'];

/** 4 is a square, 6 and 10 are rectangles, 9 is 3x3, 7 is a rainbow column. */
const COLS: Record<number, number> = { 1: 1, 2: 1, 3: 1, 4: 2, 5: 1, 6: 2, 7: 1, 8: 2, 9: 3, 10: 2 };

function layout(n: number) {
  const cols = COLS[n] ?? 1;
  const rows = Math.ceil(n / cols);
  const cubes: [number, number][] = [];
  for (let i = 0; i < n; i++) cubes.push([i % cols, Math.floor(i / cols)]);
  return { cols, rows, cubes };
}

const cubeColor = (n: number, y: number) => (n === 7 ? RAINBOW[y % 7] : NUMBER_COLORS[n] ?? '#999');
const darker = (c: string) => new THREE.Color(c).multiplyScalar(0.68).getStyle();

function Eye({ x, y, look }: { x: number; y: number; look: number }) {
  return (
    <group position={[x, y, 0.5]}>
      <mesh scale={[1, 1.1, 0.45]}>
        <sphereGeometry args={[0.27, 28, 28]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[look * 0.07, -0.01, 0.1]}>
        <sphereGeometry args={[0.135, 20, 20]} />
        <meshStandardMaterial color="#1b1b2f" />
      </mesh>
      <mesh position={[look * 0.07 + 0.05, 0.05, 0.22]}>
        <sphereGeometry args={[0.04, 10, 10]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

/** Thin noodle limb with a little hand/foot ball. */
function Noodle({ points, color, ball }: { points: [number, number][]; color: string; ball: string }) {
  const segs = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i], [x2, y2] = points[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    segs.push(
      <mesh key={i} position={[(x1 + x2) / 2, (y1 + y2) / 2, 0]} rotation={[0, 0, Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2]}>
        <capsuleGeometry args={[0.065, len, 6, 10]} />
        <meshStandardMaterial color={color} />
      </mesh>,
    );
  }
  const end = points[points.length - 1];
  return (
    <group>
      {segs}
      <mesh position={[end[0], end[1], 0]}>
        <sphereGeometry args={[0.14, 14, 14]} />
        <meshStandardMaterial color={ball} />
      </mesh>
    </group>
  );
}

const glass = (c: string) => <meshStandardMaterial color={c} metalness={0.2} roughness={0.3} />;

/** Fun props: every number gets its own hat, glasses or accessory. */
function Props({ n, cx, top }: { n: number; cx: number; top: number }) {
  const hatY = top + 0.5;
  switch (n) {
    case 1: // looped antenna on top
      return (
        <mesh position={[cx, hatY + 0.28, 0]}>
          <torusGeometry args={[0.2, 0.05, 10, 24]} />
          <meshStandardMaterial color="#B71C1C" />
        </mesh>
      );
    case 2: // round purple glasses
      return (
        <group position={[cx, top + 0.1, 0.62]}>
          {[-0.27, 0.27].map((x) => (
            <mesh key={x} position={[x, 0, 0]}>
              <torusGeometry args={[0.3, 0.05, 10, 28]} />
              {glass('#7B1FA2')}
            </mesh>
          ))}
          <mesh><boxGeometry args={[0.12, 0.04, 0.04]} />{glass('#7B1FA2')}</mesh>
        </group>
      );
    case 3: // party hat with pompom
      return (
        <group position={[cx, hatY + 0.28, 0]} rotation={[0, 0, -0.12]}>
          <mesh><coneGeometry args={[0.32, 0.6, 20]} /><meshStandardMaterial color="#FF4081" /></mesh>
          <mesh position={[0, 0.34, 0]}><sphereGeometry args={[0.1, 12, 12]} /><meshStandardMaterial color="#fff" /></mesh>
        </group>
      );
    case 4: // top hat + bow tie
      return (
        <group>
          <mesh position={[cx, hatY + 0.02, 0]}><cylinderGeometry args={[0.6, 0.6, 0.06, 24]} /><meshStandardMaterial color="#222" /></mesh>
          <mesh position={[cx, hatY + 0.34, 0]}><cylinderGeometry args={[0.38, 0.4, 0.62, 24]} /><meshStandardMaterial color="#222" /></mesh>
          <mesh position={[cx, hatY + 0.12, 0]}><cylinderGeometry args={[0.4, 0.4, 0.12, 24]} /><meshStandardMaterial color="#E53935" /></mesh>
        </group>
      );
    case 5: // baseball cap
      return (
        <group position={[cx, hatY, 0.05]}>
          <mesh scale={[1, 0.8, 1]}><sphereGeometry args={[0.46, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#1565C0" /></mesh>
          <mesh position={[0, 0.02, 0.42]} rotation={[0.15, 0, 0]}><boxGeometry args={[0.6, 0.05, 0.42]} /><meshStandardMaterial color="#0D47A1" /></mesh>
        </group>
      );
    case 6: // two bows
      return (
        <group>
          {[-1, 1].map((s) => (
            <group key={s} position={[cx + s * 0.62, hatY - 0.1, 0.1]}>
              <mesh rotation={[0, 0, s * 0.6]}><coneGeometry args={[0.16, 0.3, 3]} /><meshStandardMaterial color="#FFEB3B" /></mesh>
              <mesh rotation={[0, 0, -s * 0.6 + Math.PI]}><coneGeometry args={[0.16, 0.3, 3]} /><meshStandardMaterial color="#FFEB3B" /></mesh>
            </group>
          ))}
        </group>
      );
    case 7: // glowing star
      return (
        <mesh position={[cx, hatY + 0.4, 0]} rotation={[0, 0, 0.3]}>
          <octahedronGeometry args={[0.28, 0]} />
          <meshStandardMaterial color="#FFD54F" emissive="#FFB300" emissiveIntensity={0.6} />
        </mesh>
      );
    case 8: // chef hat
      return (
        <group position={[cx, hatY, 0]}>
          <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.42, 0.38, 0.24, 20]} /><meshStandardMaterial color="#fff" /></mesh>
          {[-0.28, 0, 0.28].map((x) => (
            <mesh key={x} position={[x, 0.4, 0]}><sphereGeometry args={[0.28, 16, 16]} /><meshStandardMaterial color="#fff" /></mesh>
          ))}
        </group>
      );
    case 9: // sunglasses
      return (
        <group position={[cx, top + 0.15, 0.7]}>
          {[-0.4, 0.4].map((x) => (
            <mesh key={x} position={[x, 0, 0]} scale={[1, 0.8, 0.2]}><sphereGeometry args={[0.32, 18, 18]} />{glass('#111')}</mesh>
          ))}
          <mesh><boxGeometry args={[0.2, 0.05, 0.05]} />{glass('#111')}</mesh>
        </group>
      );
    case 10: // gold crown
      return (
        <group position={[cx, hatY + 0.02, 0]}>
          <mesh><cylinderGeometry args={[0.5, 0.5, 0.2, 20]} /><meshStandardMaterial color="#FFC107" metalness={0.5} roughness={0.3} /></mesh>
          {[-0.36, -0.12, 0.12, 0.36].map((x) => (
            <mesh key={x} position={[x, 0.22, 0]}><coneGeometry args={[0.09, 0.26, 4]} /><meshStandardMaterial color="#FFC107" metalness={0.5} roughness={0.3} /></mesh>
          ))}
        </group>
      );
    default:
      return null;
  }
}

function Character({ n, happy }: { n: number; happy: boolean }) {
  const root = useRef<THREE.Group>(null);
  const wave = useRef<THREE.Group>(null);
  const { cols, rows, cubes } = layout(n);
  const color = cubeColor(n, 0);
  const limb = darker(color);
  const cx = (cols - 1) / 2;
  const top = rows - 1;
  const eyeDx = cols === 1 ? 0.27 : 0.42 + 0.14 * (cols - 1);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (root.current) {
      root.current.position.y = Math.abs(Math.sin(t * (happy ? 6 : 2))) * (happy ? 0.45 : 0.07);
      root.current.rotation.y = Math.sin(t * 0.9) * 0.18;
      root.current.rotation.z = Math.sin(t * (happy ? 6 : 1.4)) * (happy ? 0.07 : 0.02);
    }
    if (wave.current) wave.current.rotation.z = Math.sin(t * (happy ? 9 : 4)) * 0.4;
  });

  return (
    <group ref={root} position={[-cx, -(rows - 1) / 2 - 0.25, 0]}>
      {cubes.map(([x, y], i) => (
        <RoundedBox key={i} args={[0.96, 0.96, 0.96]} radius={0.12} smoothness={4} position={[x, y, 0]}>
          <meshStandardMaterial color={cubeColor(n, y)} roughness={0.45} />
          <Edges threshold={20} color="#ffffff" />
        </RoundedBox>
      ))}

      {/* face: big eyes, brows, open smile with tongue, cheeks */}
      <group position={[cx, top - (rows > 1 ? 0.02 : 0), 0]}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * eyeDx, 0.34, 0.54]} rotation={[0, 0, s * -0.22]}>
            <boxGeometry args={[0.3, 0.06, 0.05]} />
            <meshStandardMaterial color="#3a2a6a" />
          </mesh>
        ))}
        <Eye x={-eyeDx} y={0.1} look={n % 2 ? 1 : -1} />
        <Eye x={eyeDx} y={0.1} look={n % 2 ? 1 : -1} />
        <mesh position={[0, -0.22, 0.5]} rotation={[0, 0, Math.PI]} scale={[1.5, 1.15, 0.4]}>
          <circleGeometry args={[0.2, 24, 0, Math.PI]} />
          <meshStandardMaterial color="#6b1030" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.33, 0.54]} scale={[1.5, 0.8, 0.3]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color="#ff6f91" />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * (eyeDx + 0.3), -0.12, 0.5]} scale={[1, 0.7, 0.3]}>
            <sphereGeometry args={[0.1, 12, 12]} />
            <meshStandardMaterial color="#ff8a9b" transparent opacity={0.75} />
          </mesh>
        ))}
      </group>

      <Props n={n} cx={cx} top={top} />

      {/* noodle arms: left hangs, right waves */}
      <Noodle points={[[-0.5, top - 0.1], [-0.72, top - 0.55], [-0.62, top - 0.95]]} color={limb} ball={limb} />
      <group ref={wave} position={[cols - 0.5, top - 0.1, 0]}>
        <Noodle points={[[0, 0], [0.28, 0.1], [0.5, 0.5]]} color={limb} ball={limb} />
      </group>
      {/* legs */}
      {[0, cols - 1].map((lx, i) => (
        <Noodle key={i} points={[[lx, -0.5], [lx + (i ? 0.1 : -0.1), -0.8]]} color={limb} ball={limb} />
      ))}
    </group>
  );
}

export function NumberCharacter({
  n, size = 220, happy = false,
}: { n: number; size?: number; happy?: boolean }) {
  const { rows, cols } = layout(n);
  const z = Math.max(rows * 1.3, cols * 1.9) + 5.2;
  return (
    <View style={{ width: size, height: size }}>
      <Canvas camera={{ position: [0, 0.2, z], fov: 45 }}>
        <ambientLight intensity={1.1} />
        <directionalLight position={[3, 5, 6]} intensity={1.7} />
        <directionalLight position={[-4, 2, 3]} intensity={0.6} color="#ffd9a0" />
        <Character n={n} happy={happy} />
      </Canvas>
    </View>
  );
}
