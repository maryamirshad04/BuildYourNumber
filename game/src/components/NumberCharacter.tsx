import React, { useRef } from 'react';
import { View } from 'react-native';
import { Canvas, useFrame } from '@react-three/fiber';
import { RoundedBox, Edges } from '@react-three/drei';
import * as THREE from 'three';
import { NUMBER_COLORS } from '../theme';

const RAINBOW = ['#FF5C7A', '#FF9A3C', '#FFC93C', '#2FC9A0', '#3DB9F2', '#8E6BFF'];

/** 4 is a square, 6 and 10 are rectangles, 9 is 3x3, 7 is a rainbow stair (2 wide, so its face and limbs stay big enough to see). */
const COLS: Record<number, number> = { 1: 1, 2: 1, 3: 1, 4: 2, 5: 1, 6: 2, 7: 2, 8: 2, 9: 3, 10: 2 };

function layout(n: number) {
  const cols = COLS[n] ?? 1;
  const rows = Math.ceil(n / cols);
  const gap = rows * cols - n; // an odd number leaves the gap in the BOTTOM row, so the face row is always full
  const cubes: [number, number][] = [];
  for (let i = 0; i < n; i++) cubes.push([(i + gap) % cols, Math.floor((i + gap) / cols)]);
  return { cols, rows, cubes };
}

/** Colour of the i-th cube (bottom to top). Only the 7 is a rainbow. */
const cubeColor = (n: number, i: number) => (n === 7 ? RAINBOW[Math.min(i, RAINBOW.length - 1)] : NUMBER_COLORS[n] ?? '#999');
const bodyColor = (n: number) => (n === 7 ? RAINBOW[RAINBOW.length - 1] : NUMBER_COLORS[n] ?? '#999');
const darker = (c: string, k = 0.68) => new THREE.Color(c).multiplyScalar(k).getStyle();

// ---- face: everything sits flat INTO the front of the block, like a painted-on face, not stuck on top of it ----
const FACE_Z = 0.482; // the front of a cube is at 0.48

/** Where the eyes go (x in cube-centre coordinates). The 1 has one big eye; wide blocks put one eye in each outer cube. */
function eyeSpots(n: number): { x: number; r: number }[] {
  const cols = COLS[n] ?? 1;
  if (n === 1) return [{ x: 0, r: 0.27 }];
  if (cols === 1) return [{ x: -0.2, r: 0.17 }, { x: 0.2, r: 0.17 }];
  return [{ x: 0, r: 0.27 }, { x: cols - 1, r: 0.27 }];
}

/** A flat round disc facing the viewer. */
function Disc({ r, z, color, y = 0, x = 0, opacity = 1, sy = 1 }: { r: number; z: number; color: string; x?: number; y?: number; opacity?: number; sy?: number }) {
  return (
    <mesh position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, sy]}>
      <cylinderGeometry args={[r, r, 0.03, 28]} />
      <meshStandardMaterial color={color} roughness={0.35} transparent={opacity < 1} opacity={opacity} />
    </mesh>
  );
}

function Eye({ x, y, r, look, rim }: { x: number; y: number; r: number; look: number; rim: string }) {
  return (
    <group position={[x, y, 0]}>
      <Disc r={r + 0.045} z={FACE_Z + 0.004} color={rim} />
      <Disc r={r} z={FACE_Z + 0.02} color="#ffffff" />
      <Disc r={r * 0.62} x={look * r * 0.18} y={-r * 0.06} z={FACE_Z + 0.04} color="#241f4a" />
      <Disc r={r * 0.2} x={look * r * 0.18 + r * 0.2} y={r * 0.14} z={FACE_Z + 0.062} color="#ffffff" />
      <Disc r={r * 0.09} x={look * r * 0.18 - r * 0.2} y={-r * 0.26} z={FACE_Z + 0.062} color="#ffffff" opacity={0.8} />
    </group>
  );
}

/** Chubby tapered limb: thin at the body, round and plump at the hand or foot. */
function Limb({ from, to, r0, r1, color, endColor }: { from: [number, number]; to: [number, number]; r0: number; r1: number; color: string; endColor?: string }) {
  const [x1, y1] = from, [x2, y2] = to;
  const len = Math.hypot(x2 - x1, y2 - y1);
  const mat = <meshStandardMaterial color={color} roughness={0.4} />;
  const endMat = endColor ? <meshStandardMaterial color={endColor} roughness={0.4} /> : mat;
  return (
    <group>
      <mesh position={[(x1 + x2) / 2, (y1 + y2) / 2, 0]} rotation={[0, 0, Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2]}>
        <cylinderGeometry args={[r1, r0, len, 20]} />
        {mat}
      </mesh>
      <mesh position={[x2, y2, 0]}><sphereGeometry args={[r1, 20, 20]} />{endMat}</mesh>
      <mesh position={[x1, y1, 0]}><sphereGeometry args={[r0, 14, 14]} />{mat}</mesh>
    </group>
  );
}

/** A flat tie lying on the front of the block: knot, long blade, two light stripes. `y` is the top of the knot. */
function Tie({ x, y }: { x: number; y: number }) {
  const { knot, blade } = React.useMemo(() => {
    const k = new THREE.Shape();
    k.moveTo(-0.1, 0); k.lineTo(0.1, 0); k.lineTo(0.075, -0.15); k.lineTo(-0.075, -0.15); k.closePath();
    const b = new THREE.Shape();
    b.moveTo(-0.075, 0); b.lineTo(0.075, 0); b.lineTo(0.17, -0.58); b.lineTo(0, -0.72); b.lineTo(-0.17, -0.58); b.closePath();
    return { knot: k, blade: b };
  }, []);
  const z = FACE_Z + 0.012;
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, -0.13, 0.003]}><shapeGeometry args={[blade]} /><meshStandardMaterial color="#FF4F8B" roughness={0.4} side={THREE.DoubleSide} /></mesh>
      {[-0.26, -0.42].map((sy) => (
        <mesh key={sy} position={[0, sy, 0.008]}><planeGeometry args={[0.2 + (-0.26 - sy) * 0.4, 0.045]} /><meshStandardMaterial color="#FFE3EE" /></mesh>
      ))}
      <mesh position={[0, 0, 0.012]}><shapeGeometry args={[knot]} /><meshStandardMaterial color="#D92C6D" roughness={0.4} side={THREE.DoubleSide} /></mesh>
    </group>
  );
}

const glass = (c: string) => <meshStandardMaterial color={c} metalness={0.2} roughness={0.3} />;

/** Fun props: every number gets its own hat, glasses or accessory. */
function Props({ n, cx, top }: { n: number; cx: number; top: number }) {
  const hatY = top + 0.5;
  const cols = COLS[n] ?? 1;
  switch (n) {
    case 1: // looped antenna on top
      return (
        <mesh position={[cx, hatY + 0.2, 0]}>
          <torusGeometry args={[0.2, 0.05, 10, 24]} />
          <meshStandardMaterial color="#B71C1C" />
        </mesh>
      );
    case 2: // round purple glasses, framing the eyes
      return (
        <group position={[0, top + 0.1, FACE_Z + 0.1]}>
          {[-0.2, 0.2].map((x) => (
            <mesh key={x} position={[x, 0, 0]}>
              <torusGeometry args={[0.245, 0.04, 10, 32]} />
              {glass('#6A3DB8')}
            </mesh>
          ))}
          <mesh><boxGeometry args={[0.1, 0.04, 0.04]} />{glass('#6A3DB8')}</mesh>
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
    case 9: // a stripy tie hanging below the face
      return <Tie x={cx} y={top - 0.56} />;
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
/** How far the body's centre-line sits above the ground line; with the legs this puts the feet on the ground. */
const GROUND_GAP = 0.05;

function Character({
  n, happy, frameRows, spin, walk = false, phase = 0,
}: { n: number; happy: boolean; frameRows: number; spin: number; walk?: boolean; phase?: number }) {
  const spinSeen = useRef(0);
  const spinT0 = useRef(-1);
  const root = useRef<THREE.Group>(null);
  const wave = useRef<THREE.Group>(null);
  const { cols, rows, cubes } = layout(n);
  const color = bodyColor(n);
  const limb = darker(color, 0.8);
  const rim = darker(color, 0.62); // eye rims and lips: a deeper shade of the body, not black
  const brow = darker(color, 0.42);
  const cx = (cols - 1) / 2;
  const top = rows - 1;
  const spots = eyeSpots(n);
  const eyes = useRef<THREE.Group>(null);

  // centred in its own frame, then lowered so feet sit on the frame's ground line
  const baseY = -(rows - 1) / 2 - GROUND_GAP - (frameRows - rows) / 2;
  // legs stand under the cubes of the bottom row (the 7's bottom row has one cube, so both legs go under it)
  const bottom = cubes.filter(([, y]) => y === 0).map(([x]) => x);
  const legXs = bottom.length === 1 ? [bottom[0] - 0.22, bottom[0] + 0.22] : [0.22, cols - 1.22];
  const shoe = darker(color, 0.55);

  useFrame(() => {
    // one shared clock for every canvas: each canvas has its own r3f clock, so two characters side by side
    // would bounce out of step and their feet would never share a line
    const t = performance.now() / 1000;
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
    // a quick blink every few seconds, each number on its own beat
    if (eyes.current) {
      const b = ((t + phase * 0.7 + n * 0.9) % 3.4) / 3.4;
      eyes.current.scale.y = b > 0.965 ? 0.12 : 1;
    }
  });

  return (
    <group ref={root} position={[-cx, baseY, 0]}>
      {cubes.map(([x, y], i) => (
        <RoundedBox key={i} args={[0.96, 0.96, 0.96]} radius={0.12} smoothness={4} position={[x, y, 0]}>
          <meshPhysicalMaterial color={cubeColor(n, i)} roughness={0.38} clearcoat={0.45} clearcoatRoughness={0.3} />
          <Edges threshold={20} color="#ffffff" />
        </RoundedBox>
      ))}

      {/* face, set into the front of the top row: eyes with rims and highlights, brows, a smile with tongue, rosy cheeks */}
      <group position={[0, top, 0]}>
        <group ref={eyes}>
          {spots.map((s, i) => (
            <Eye key={i} x={s.x} y={0.1} r={s.r} look={n % 2 ? 1 : -1} rim={rim} />
          ))}
        </group>
        {spots.map((s, i) => (
          <mesh key={`b${i}`} position={[s.x, 0.1 + s.r + 0.13, FACE_Z + 0.03]} rotation={[0, 0, (s.x <= cx ? 1 : -1) * 0.18 * (spots.length > 1 ? 1 : 0)]}>
            <capsuleGeometry args={[0.032, s.r * 1.1, 4, 8]} />
            <meshStandardMaterial color={brow} roughness={0.5} />
          </mesh>
        ))}
        {/* mouth: dark rose half-disc, a pink tongue, a soft lip line in the body colour */}
        <group position={[cx, -0.2, FACE_Z]} scale={[cols > 1 ? 1.35 : 1, 1, 1]}>
          <mesh position={[0, 0, 0.012]} rotation={[0, 0, Math.PI]}>
            <circleGeometry args={[0.22, 28, 0, Math.PI]} />
            <meshStandardMaterial color="#6E1D3A" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -0.1, 0.02]} scale={[1.3, 0.75, 1]}>
            <circleGeometry args={[0.09, 20]} />
            <meshStandardMaterial color="#FF8FB0" />
          </mesh>
          <mesh position={[0, 0, 0.016]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.22, 0.026, 8, 28, Math.PI]} />
            <meshStandardMaterial color={rim} roughness={0.4} />
          </mesh>
        </group>
        {spots.map((s, i) => (
          <Disc key={`c${i}`} r={0.085} sy={0.75} x={s.x + (s.x <= cx ? -1 : 1) * (cols === 1 ? 0.2 : 0.33)} y={-0.1} z={FACE_Z + 0.006} color="#FF7FA0" opacity={0.55} />
        ))}
      </group>

      <Props n={n} cx={cx} top={top} />

      {/* chubby arms: one hangs, one waves */}
      <Limb from={[-0.44, top - 0.12]} to={[-0.7, top - 0.66]} r0={0.075} r1={0.16} color={limb} />
      <group ref={wave} position={[cols - 0.56, top - 0.12, 0]}>
        <Limb from={[0, 0]} to={[0.28, 0.52]} r0={0.075} r1={0.16} color={limb} />
      </group>
      {/* two separate plump legs, set apart under the body */}
      {legXs.map((lx, i) => (
        <Limb key={i} from={[lx, -0.38]} to={[lx + (i ? 0.05 : -0.05), -1.0]} r0={0.09} r1={0.15} color={limb} endColor={shoe} />
      ))}
    </group>
  );
}

const FOV = 45;

/** World units that must fit in a character's square canvas: its height + hat + bounce, or its width with arms. */
const viewFor = (rows: number, cols: number, aspect = 1) => Math.max(rows + 2.2, (cols + 1.35) / aspect) * 1.05;

/**
 * Fraction of a character's canvas height that lies BELOW its feet (for a frame of this size and canvas aspect = width / height).
 * The play screen uses it to sit the dashed "drop here" boxes on the same ground line as the characters.
 */
export function groundFraction(frame: Frame, aspect = 1): number {
  const view = viewFor(frame.rows, frame.cols, aspect);
  const feet = (frame.rows - 1) / 2 + GROUND_GAP + 1.15; // bottom of the shoes, below the canvas middle
  return Math.max(0, (view / 2 - feet) / view);
}

/** Pixels from the bottom of a character's canvas up to the ground, and pixels per world unit (one cube is about one unit). */
export function standMetrics(frame: Frame, w: number, h: number) {
  const view = viewFor(frame.rows, frame.cols, w / h);
  return { groundPx: h * groundFraction(frame, w / h), unit: h / view };
}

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
  const baseView = PARADE_ROWS + 4.8;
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
  n, size = 220, boxH, happy = false, frame, spin = 0,
}: { n: number; size?: number; boxH?: number; happy?: boolean; frame?: Frame; spin?: number }) {
  // size = canvas width; boxH = canvas height when it is taller than wide, so a tall number fills a tall screen
  const height = boxH ?? size;
  const own = layout(n);
  const R = Math.max(frame?.rows ?? 0, own.rows);
  const C = Math.max(frame?.cols ?? 0, own.cols);
  // world units that must fit in the square canvas: character height + hat + bounce, or its width with arms
  const view = viewFor(R, C, size / height);
  const z = view / (2 * Math.tan((FOV * Math.PI) / 360));
  return (
    <View style={{ width: size, height }}>
      {/* offsetSize: measure the real layout size, so a parent's pop/scale animation at mount time can't shrink the canvas.
          key: a canvas that is resized after it was created can keep a stale camera and draw the character zoomed in, cutting off head and legs, so a new size starts a fresh canvas. */}
      <Canvas key={`${Math.round(size)}x${Math.round(height)}-${view}`} camera={{ position: [0, 0, z], fov: FOV }} resize={{ offsetSize: true, scroll: false }}>
        <ambientLight intensity={1.1} />
        <directionalLight position={[3, 5, 6]} intensity={1.7} />
        <directionalLight position={[-4, 2, 3]} intensity={0.6} color="#ffd9a0" />
        <Character n={n} happy={happy} frameRows={R} spin={spin} />
      </Canvas>
    </View>
  );
}
