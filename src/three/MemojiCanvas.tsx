import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import MemojiHead from "./MemojiHead";

/**
 * Canvas + lighting rig for the 3D memoji. Everything is procedural and local
 * (no HDR / model downloads), so it loads instantly and works offline.
 */
export default function MemojiCanvas() {
  return (
    <Canvas
      className="stage-canvas"
      dpr={[1, 2]}
      camera={{ position: [0, 0.1, 6.4], fov: 32 }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 4, 5]} intensity={2.1} color="#fff4ea" />
      <directionalLight position={[-4, 1, -3]} intensity={0.9} color="#9fb4ff" />

      <MemojiHead />

      <ContactShadows position={[0, -1.55, 0]} opacity={0.45} scale={6} blur={2.6} far={3} />

      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.2} position={[2, 3, 4]} scale={[4, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-4, 1, 2]} scale={[2, 4, 1]} color="#ffd9c2" />
        <Lightformer form="ring" intensity={1.5} position={[0, 2, -5]} scale={3} color="#bcc8ff" />
      </Environment>

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.8}
        minPolarAngle={Math.PI / 2 - 0.7}
        maxPolarAngle={Math.PI / 2 + 0.45}
      />
    </Canvas>
  );
}
