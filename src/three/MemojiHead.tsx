import { useMemo, useRef, useState, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/*  Palette — sampled from memoji_smile.png                            */
/* ------------------------------------------------------------------ */
const C = {
  skin: "#f3c9a6",
  skinShade: "#eab48f",
  blush: "#f19a88",
  hair: "#1d1715",
  brow: "#3a2a22",
  beanie: "#4b4b4e",
  beanieCuff: "#444447",
  eyeWhite: "#fbf8f4",
  iris: "#1a1210",
  mouth: "#4e1a1d",
  teeth: "#f6f4f1",
  lip: "#d9877a",
};

/* ------------------------------------------------------------------ */
/*  Head shape: a unit sphere deformed into a memoji "egg" w/ soft chin */
/* ------------------------------------------------------------------ */
const SCALE = new THREE.Vector3(0.9, 1.08, 0.93);

function deform(v: THREE.Vector3) {
  if (v.y < 0) {
    const t = Math.pow(-v.y, 1.7);
    v.x *= 1 - 0.24 * t;
    v.z *= 1 - 0.1 * t;
  }
  return v.multiply(SCALE);
}

/** Point on the head surface for azimuth (0 = front, +right) and elevation. */
function surface(az: number, el: number) {
  return deform(new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)));
}

function surfaceNormal(az: number, el: number) {
  const e = 1e-3;
  const p = surface(az, el);
  const da = surface(az + e, el).sub(p);
  const de = surface(az, el + e).sub(p);
  return da.cross(de).normalize();
}

const Z = new THREE.Vector3(0, 0, 1);

/** Places children on the head surface, local +Z pointing out of the skin. */
function OnHead({ az, el, offset = 0, children }: { az: number; el: number; offset?: number; children: ReactNode }) {
  const { position, quaternion } = useMemo(() => {
    const n = surfaceNormal(az, el);
    return {
      position: surface(az, el).addScaledVector(n, offset),
      quaternion: new THREE.Quaternion().setFromUnitVectors(Z, n),
    };
  }, [az, el, offset]);
  return (
    <group position={position} quaternion={quaternion}>
      {children}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Geometry builders                                                  */
/* ------------------------------------------------------------------ */
function useHeadGeometry() {
  return useMemo(() => {
    const g = new THREE.SphereGeometry(1, 96, 64);
    const pos = g.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      deform(v.fromBufferAttribute(pos, i));
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  }, []);
}

/** Bend a flat (XY) geometry so it hugs a curved surface. */
function bend(g: THREE.BufferGeometry, k: number) {
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, pos.getZ(i) - k * (x * x + 0.35 * y * y));
  }
  g.computeVertexNormals();
  return g;
}

function useMouthGeometry() {
  return useMemo(() => {
    const w = 0.24;
    const extrude = { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 24 };

    const mouth = new THREE.Shape();
    mouth.moveTo(-w, 0.03);
    mouth.quadraticCurveTo(0, -0.03, w, 0.03);
    mouth.quadraticCurveTo(0.02, -0.3, -w, 0.03);

    const teeth = new THREE.Shape();
    teeth.moveTo(-w * 0.86, 0.01);
    teeth.quadraticCurveTo(0, -0.045, w * 0.86, 0.01);
    teeth.quadraticCurveTo(0, -0.12, -w * 0.86, 0.01);

    const lip = new THREE.Shape();
    lip.moveTo(-w * 0.7, -0.13);
    lip.quadraticCurveTo(0, -0.3, w * 0.7, -0.13);
    lip.quadraticCurveTo(0, -0.24, -w * 0.7, -0.13);

    return {
      mouth: bend(new THREE.ExtrudeGeometry(mouth, extrude).translate(0, 0, -0.045), 0.6),
      teeth: bend(new THREE.ExtrudeGeometry(teeth, { ...extrude, depth: 0.02 }).translate(0, 0, -0.005), 0.6),
      lip: bend(new THREE.ExtrudeGeometry(lip, { ...extrude, depth: 0.02 }).translate(0, 0, -0.02), 0.6),
    };
  }, []);
}

/** Rounded folded cuff of the beanie, via a lathe profile. */
function useCuffGeometry() {
  return useMemo(() => {
    const rIn = 0.86;
    const rOut = 0.99;
    const h = 0.38;
    const c = 0.075;
    const pts: THREE.Vector2[] = [];
    const arc = (cx: number, cy: number, a0: number, a1: number) => {
      for (let i = 0; i <= 8; i++) {
        const a = a0 + ((a1 - a0) * i) / 8;
        pts.push(new THREE.Vector2(cx + c * Math.cos(a), cy + c * Math.sin(a)));
      }
    };
    arc(rIn + c, c, Math.PI, Math.PI * 1.5);
    arc(rOut - c, c, -Math.PI / 2, 0);
    arc(rOut - c, h - c, 0, Math.PI / 2);
    arc(rIn + c, h - c, Math.PI / 2, Math.PI);
    pts.push(pts[0].clone());
    return new THREE.LatheGeometry(pts, 96);
  }, []);
}

/** Vertical knit ribbing as a tiny canvas bump map. */
function useRibTexture(repeat: number) {
  return useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 64;
    cv.height = 4;
    const ctx = cv.getContext("2d")!;
    const grd = ctx.createLinearGradient(0, 0, 64, 0);
    grd.addColorStop(0, "#000");
    grd.addColorStop(0.5, "#fff");
    grd.addColorStop(1, "#000");
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 64, 4);
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, 1);
    return tex;
  }, [repeat]);
}

/* ------------------------------------------------------------------ */
/*  Parts                                                              */
/* ------------------------------------------------------------------ */
function Eye({ side, lid }: { side: 1 | -1; lid: React.RefObject<THREE.Group | null> }) {
  return (
    <OnHead az={0.35 * side} el={0.03} offset={-0.04}>
      <group ref={lid} rotation={[0, 0, 0.1 * side]}>
        {/* sclera (almond) */}
        <mesh scale={[0.135, 0.082, 0.06]}>
          <sphereGeometry args={[1, 32, 24]} />
          <meshPhysicalMaterial color={C.eyeWhite} roughness={0.15} clearcoat={1} />
        </mesh>
        {/* iris */}
        <mesh position={[0, -0.006, 0.035]} scale={[0.076, 0.074, 0.035]}>
          <sphereGeometry args={[1, 32, 24]} />
          <meshPhysicalMaterial color={C.iris} roughness={0.05} clearcoat={1} />
        </mesh>
        {/* catch light */}
        <mesh position={[0.025, 0.02, 0.07]} scale={0.015}>
          <sphereGeometry args={[1, 12, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        {/* lash line */}
        <mesh position={[0.004 * side, 0.055, 0.045]} rotation={[0, 0, Math.PI / 2 - 0.06 * side]} scale={[1, 1, 0.5]}>
          <capsuleGeometry args={[0.011, 0.23, 4, 12]} />
          <meshStandardMaterial color={C.hair} roughness={0.5} />
        </mesh>
      </group>
    </OnHead>
  );
}

function Brow({ side }: { side: 1 | -1 }) {
  return (
    <OnHead az={0.37 * side} el={0.215} offset={0.005}>
      <mesh rotation={[0, 0, Math.PI / 2 + 0.06 * side]} scale={[1, 1, 0.5]}>
        <capsuleGeometry args={[0.036, 0.21, 6, 16]} />
        <meshStandardMaterial color={C.brow} roughness={0.85} />
      </mesh>
    </OnHead>
  );
}

/** Soft teardrop "clump" — rounded top, tapered tip pointing down (-Y). */
function useTuftGeometry() {
  return useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24; // 0 = tip, 1 = top
      const r = Math.sin(t * Math.PI) ** 0.9 * (0.35 + 0.65 * t) * 0.5;
      pts.push(new THREE.Vector2(Math.max(r, 0.001), t - 0.5));
    }
    return new THREE.LatheGeometry(pts, 20);
  }, []);
}

/**
 * Hair shell that hugs the skull. The hairline sits just above the brows in
 * front and sweeps smoothly down to the nape at the back.
 */
function useHairCapGeometry() {
  return useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1, 128, 32);
    const pos = g.attributes.position;
    const smooth = (a: number, b: number, x: number) => {
      const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    };
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) + 0.5; // 0..1 around
      const v = 0.5 - pos.getY(i); // 0 top .. 1 hairline
      const az = u * Math.PI * 2 - Math.PI;
      const edge = 0.36 - 0.72 * smooth(1.2, 2.1, Math.abs(az));
      const el = Math.PI / 2 - v * (Math.PI / 2 - edge);
      const p = surface(az, el).multiplyScalar(1.014);
      pos.setXYZ(i, p.x, p.y, p.z);
    }
    g.computeVertexNormals();
    return g;
  }, []);
}

function Hair() {
  const tuft = useTuftGeometry();
  // [az, el, length, width, sweep] — fringe swoops toward the face's right like the memoji
  const tufts: [number, number, number, number, number][] = [
    [-0.66, 0.36, 0.24, 0.2, -0.5],
    [-0.46, 0.37, 0.26, 0.22, -0.35],
    [-0.24, 0.37, 0.25, 0.22, -0.25],
    [-0.02, 0.37, 0.27, 0.23, -0.3],
    [0.2, 0.37, 0.25, 0.22, -0.4],
    [0.42, 0.37, 0.24, 0.21, -0.5],
    [0.62, 0.36, 0.22, 0.2, -0.6],
    [-0.86, 0.3, 0.26, 0.2, -0.3],
    [0.84, 0.3, 0.24, 0.2, 0.3],
    // sideburns
    [-1.18, 0.14, 0.36, 0.18, -0.12],
    [1.18, 0.14, 0.36, 0.18, 0.12],
  ];
  const cap = useHairCapGeometry();
  return (
    <>
      <mesh geometry={cap}>
        <meshStandardMaterial color={C.hair} roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
      {tufts.map(([az, el, len, w, sweep], i) => (
        <OnHead key={i} az={az} el={el} offset={-0.01}>
          <mesh geometry={tuft} rotation={[0, 0, sweep]} position={[0, -len * 0.18, 0]} scale={[w * 1.25, len * 0.85, w * 0.5]}>
            <meshStandardMaterial color={C.hair} roughness={0.85} />
          </mesh>
        </OnHead>
      ))}
    </>
  );
}

function Beanie() {
  const cuff = useCuffGeometry();
  const ribs = useRibTexture(48);
  return (
    <group position={[0, 0.02, -0.04]} rotation={[-0.14, 0, 0]}>
      {/* dome */}
      <mesh position={[0, 0.66, 0]} scale={[0.91, 0.74, 0.97]}>
        <sphereGeometry args={[1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color={C.beanie} roughness={0.95} sheen={1} sheenColor="#8a8a90" sheenRoughness={0.6} />
      </mesh>
      {/* folded cuff */}
      <mesh geometry={cuff} position={[0, 0.34, 0]} scale={[1, 1, 1.05]}>
        <meshPhysicalMaterial
          color={C.beanieCuff}
          roughness={0.95}
          sheen={1}
          sheenColor="#8a8a90"
          bumpMap={ribs}
          bumpScale={2.5}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Assembled head + motion                                            */
/* ------------------------------------------------------------------ */
export default function MemojiHead() {
  const head = useHeadGeometry();
  const mouth = useMouthGeometry();
  const root = useRef<THREE.Group>(null);
  const leftLid = useRef<THREE.Group>(null);
  const rightLid = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const anim = useRef({ nextBlink: 2.5, blinkUntil: 0, winkUntil: 0, hop: 0, tapped: false });
  const reduced = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  const skin = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: C.skin,
        roughness: 0.55,
        sheen: 0.6,
        sheenColor: new THREE.Color("#ffb8a0"),
        sheenRoughness: 0.5,
        clearcoat: 0.08,
      }),
    [],
  );

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const a = anim.current;
    const g = root.current;
    if (!g) return;

    // idle bob + gentle look toward the pointer
    const bob = reduced ? 0 : Math.sin(t * 1.3) * 0.045;
    a.hop = Math.max(0, a.hop - dt * 2.2);
    const hop = Math.sin(a.hop * Math.PI) * 0.18;
    g.position.y = bob + hop;
    const lookY = state.pointer.x * 0.45;
    const lookX = -state.pointer.y * 0.25 + (reduced ? 0 : Math.sin(t * 0.7) * 0.03);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, lookY, 4, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, lookX, 4, dt);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, reduced ? 0 : Math.sin(t * 0.9) * 0.04, 4, dt);

    // tap → hop + wink
    if (a.tapped) {
      a.tapped = false;
      a.hop = 1;
      a.winkUntil = t + 0.7;
    }

    // blinking + wink
    if (t > a.nextBlink) {
      a.blinkUntil = t + 0.13;
      a.nextBlink = t + 2.5 + Math.random() * 3;
    }
    const blink = t < a.blinkUntil;
    const wink = t < a.winkUntil;
    const setLid = (ref: React.RefObject<THREE.Group | null>, closed: boolean) => {
      if (ref.current) ref.current.scale.y = THREE.MathUtils.damp(ref.current.scale.y, closed ? 0.08 : 1, 30, dt);
    };
    setLid(leftLid, blink);
    setLid(rightLid, blink || wink);
  });

  return (
    <group
      ref={root}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        anim.current.tapped = true;
      }}
      scale={hovered ? 1.03 : 1}
    >
      {/* skull + face */}
      <mesh geometry={head} material={skin} />
      {/* neck */}
      <mesh position={[0, -1.05, -0.12]} material={skin}>
        <cylinderGeometry args={[0.34, 0.4, 0.5, 32]} />
      </mesh>
      {/* ears */}
      {([-1, 1] as const).map((s) => (
        <OnHead key={s} az={1.5 * s} el={-0.02} offset={-0.03}>
          <mesh scale={[0.13, 0.19, 0.08]} material={skin}>
            <sphereGeometry args={[1, 24, 16]} />
          </mesh>
          <mesh position={[0, 0, 0.04]} scale={[0.07, 0.12, 0.04]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color={C.skinShade} roughness={0.7} />
          </mesh>
        </OnHead>
      ))}
      {/* nose */}
      <OnHead az={0} el={-0.16} offset={-0.045}>
        <mesh scale={[0.125, 0.1, 0.1]} material={skin}>
          <sphereGeometry args={[1, 32, 24]} />
        </mesh>
        {([-1, 1] as const).map((s) => (
          <mesh key={s} position={[0.09 * s, -0.03, -0.02]} scale={[0.065, 0.058, 0.055]} material={skin}>
            <sphereGeometry args={[1, 16, 12]} />
          </mesh>
        ))}
      </OnHead>
      {/* cheeks */}
      {([-1, 1] as const).map((s) => (
        <OnHead key={s} az={0.55 * s} el={-0.2} offset={-0.02}>
          <mesh scale={[0.14, 0.09, 0.03]}>
            <sphereGeometry args={[1, 24, 16]} />
            <meshStandardMaterial color={C.blush} transparent opacity={0.22} roughness={0.8} depthWrite={false} />
          </mesh>
        </OnHead>
      ))}
      {/* smile */}
      <OnHead az={0.03} el={-0.4} offset={0}>
        <group rotation={[0, 0, -0.05]}>
          <mesh geometry={mouth.mouth}>
            <meshStandardMaterial color={C.mouth} roughness={0.5} />
          </mesh>
          <mesh geometry={mouth.teeth}>
            <meshPhysicalMaterial color={C.teeth} roughness={0.25} clearcoat={0.6} />
          </mesh>
          <mesh geometry={mouth.lip}>
            <meshStandardMaterial color={C.lip} roughness={0.5} transparent opacity={0.55} />
          </mesh>
        </group>
      </OnHead>

      <Eye side={-1} lid={leftLid} />
      <Eye side={1} lid={rightLid} />
      <Brow side={-1} />
      <Brow side={1} />
      <Hair />
      <Beanie />
    </group>
  );
}
