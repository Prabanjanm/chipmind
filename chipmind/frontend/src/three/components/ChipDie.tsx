import { Line, Text } from "@react-three/drei";
import type { PhysicalModule } from "@/types/physical";

interface ChipDieProps {
  width: number;
  height: number;
  scale: number;
  modules: PhysicalModule[];
}

export function ChipDie({ width, height, scale, modules }: ChipDieProps) {
  const w = width * scale;
  const h = height * scale;

  return (
    <group>
      <mesh position={[w / 2, 0, h / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial color="#0b0d12" roughness={0.95} />
      </mesh>

      <gridHelper
        args={[Math.max(w, h), 20, "#1e2330", "#161a22"]}
        position={[w / 2, 0.01, h / 2]}
      />

      {modules.map((m) => {
        const x0 = m.x * scale;
        const z0 = m.y * scale;
        const x1 = (m.x + m.width) * scale;
        const z1 = (m.y + m.height) * scale;
        const points: [number, number, number][] = [
          [x0, 0.05, z0],
          [x1, 0.05, z0],
          [x1, 0.05, z1],
          [x0, 0.05, z1],
          [x0, 0.05, z0],
        ];
        return (
          <group key={m.name}>
            <Line points={points} color="#22d3ee" lineWidth={1.2} />
            <Text
              position={[(x0 + x1) / 2, 0.4, (z0 + z1) / 2]}
              fontSize={Math.min(w, h) * 0.02 + 0.3}
              color="#22d3ee"
              anchorX="center"
              anchorY="middle"
            >
              {m.name}
            </Text>
          </group>
        );
      })}
    </group>
  );
}
