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

/** Rows/cols of the largest of these numbers. Pass the result as `frame` to every character in one scene
 *  so they share one scale and stand on the same ground line (a 1 beside a 4 really is smaller). */
export type Frame = { rows: number; cols: number };
export function frameOf(...ns: number[]): Frame {
  let rows = 1, cols = 1;
  for (const n of ns) { const l = layout(n); rows = Math.max(rows, l.rows); cols = Math.max(cols, l.cols); }
  return { rows, cols };
}

const SPIN_SECONDS = 1.6;

function Character({
  n, happy, frameRows, spin, walk = false, phase = 0,
}: { n: number; happy: boolean; frameRows: number; spin: number; walk?: boolean; phase?: number }) {
  const spinSeen = useRef(0);
  const spinT0 = useRef(-1);
  const root = useRef<THREE.Group>(null);
  const wave = useRef<THREE.Group>(null);
  const { cols, rows, cubes } = layout(n);
  const color = cubeColor(n, 0);
  const limb = darker(color);
  const cx = (cols - 1) / 2;
  const top = rows - 1;
  const eyeDx = cols === 1 ? 0.27 : 0.42 + 0.14 * (cols - 1);

  // centred in its own frame, then lowered so feet sit on the frame's ground line
  const baseY = -(rows - 1) / 2 - 0.25 - (frameRows - rows) / 2;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (root.current) {
      // a new `spin` value starts one celebration spin: two full turns with a hop
      if (spin !== spinSeen.current) { spinSeen.current = spin; if (spin > 0) spinT0.current = t; }
      let spinAngle = 0;
      let hop = 0;
      if (spinT0.current >= 0) {
        const p = (t - spinT0.current) / SPIN_SECONDS;
        if (p >= 1) spinT0.current = -1;
        else {
          const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; // ease in-out
          spinAngle = eased * Math.PI * 4;
          hop = Math.sin(p * Math.PI) * 0.6;
        }
      }
      if (walk) {
        // marching: a quick step-hop with a side-to-side waddle, each number out of step with its neighbours
        const w = t * 7 + phase;
        root.current.position.y = baseY + Math.abs(Math.sin(w)) * 0.2;
        root.current.rotation.y = 0.35; // turned a little toward the way they are walking
        root.current.rotation.z = Math.sin(w) * 0.1;
      } else {
        // bounce ON TOP of the centred position (setting y alone used to wipe the centring, lifting tall stacks)
        root.current.position.y = baseY + hop + Math.abs(Math.sin(t * (happy ? 6 : 2))) * (happy ? 0.45 : 0.07);
        root.current.rotation.y = Math.sin(t * 0.9) * 0.18 + spinAngle;
        root.current.rotation.z = Math.sin(t * (happy ? 6 : 1.4)) * (happy ? 0.07 : 0.02);
      }
    }
    if (wave.current) wave.current.rotation.z = Math.sin(t * (walk ? 7 : happy ? 9 : 4) + phase) * 0.4;
  });

  return (
    <group ref={root} position={[-cx, baseY, 0]}>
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

const FOV = 45;

// ---- parade of all ten numbers, used by the loading screen ----
const PARADE = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]; // the 1 leads
const PARADE_ROWS = 5; // tallest is the 10 (five rows), so every number shares that frame and stands on one line
const SLOT_GAP = 0.35;
const slotWidth = (n: number) => layout(n).cols + 1.3; // body plus arms
const PARADE_X: number[] = (() => {
  const xs: number[] = [];
  let cursor = 0;
  for (const n of PARADE) { const w = slotWidth(n); xs.push(cursor + w / 2); cursor += w + SLOT_GAP; }
  return xs;
})();
const PARADE_W = PARADE.reduce((s, n) => s + slotWidth(n) + SLOT_GAP, 0);

const MARCH_SECONDS = 9; // one full crossing of the screen on narrow windows

function Parade({ visW, fitsAll }: { visW: number; fitsAll: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.getElapsedTime();
    if (fitsAll) {
      // wide screen: the whole line is visible, so just drift gently
      group.current.position.x = -visW / 2 + (visW - PARADE_W) / 2 + t * 0.3;
    } else {
      // narrow screen: keep the blocks big and march the whole line across, the 1 leading the way, then loop
      const span = PARADE_W + visW;
      group.current.position.x = -visW / 2 - PARADE_W + ((t / MARCH_SECONDS) * span) % span;
    }
  });
  return (
    <group ref={group}>
      {PARADE.map((n, i) => (
        <group key={n} position={[PARADE_X[i], 0, 0]}>
          <Character n={n} happy={false} frameRows={PARADE_ROWS} spin={0} walk phase={i * 0.9} />
        </group>
      ))}
    </group>
  );
}

/**
 * All ten real number characters marching side by side in ONE canvas (one WebGL context, not ten).
 * `width` x `height` is the canvas; `feetY` is where, measured from the top of the parent, their feet should stand.
 */
export function MarchingNumbers({ width, height, feetY }: { width: number; height: number; feetY: number }) {
  const aspect = width / height;
  // The 10 is about 7 units tall from feet to hat, and the feet sit 3 units under the canvas middle,
  // so the view must reach at least 4.5 units above the middle or its head is cut off.
  const baseView = PARADE_ROWS + 4.6;
  const fitW = PARADE_W * 1.12;
  const fitsAll = baseView * aspect >= fitW; // very wide screens can show every number at once
  const view = baseView; // blocks are always as big as the canvas height allows
  const visW = fitsAll ? fitW : view * aspect;
  const z = view / (2 * Math.tan((FOV * Math.PI) / 360));
  const feetWorld = PARADE_ROWS / 2 + 0.55;
  const top = feetY - (height / 2 + (feetWorld * height) / view);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top, width, height }}>
      <Canvas camera={{ position: [0, 0, z], fov: FOV }} resize={{ offsetSize: true, scroll: false }}>
        <ambientLight intensity={1.1} />
        <directionalLight position={[3, 5, 6]} intensity={1.7} />
        <directionalLight position={[-4, 2, 3]} intensity={0.6} color="#ffd9a0" />
        <Parade visW={visW} fitsAll={fitsAll} />
      </Canvas>
    </View>
  );
}

export function NumberCharacter({
  n, size = 220, happy = false, frame, spin = 0,
}: { n: number; size?: number; happy?: boolean; frame?: Frame; spin?: number }) {
  const own = layout(n);
  const R = Math.max(frame?.rows ?? 0, own.rows);
  const C = Math.max(frame?.cols ?? 0, own.cols);
  // world units that must fit in the square canvas: character height + hat + bounce, or its width with arms
  const view = Math.max(R + 2.0, C + 1.8) * 1.05;
  const z = view / (2 * Math.tan((FOV * Math.PI) / 360));
  return (
    <View style={{ width: size, height: size }}>
      {/* offsetSize: measure the real layout size, so a parent's pop/scale animation at mount time can't shrink the canvas */}
      <Canvas camera={{ position: [0, 0, z], fov: FOV }} resize={{ offsetSize: true, scroll: false }}>
        <ambientLight intensity={1.1} />
        <directionalLight position={[3, 5, 6]} intensity={1.7} />
        <directionalLight position={[-4, 2, 3]} intensity={0.6} color="#ffd9a0" />
        <Character n={n} happy={happy} frameRows={R} spin={spin} />
      </Canvas>
    </View>
  );
}
