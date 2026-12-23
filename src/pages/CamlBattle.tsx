// Original pixel-art battle scene for the camlmon preview.
const CAMEL = [
  "..............ooo...",
  ".............obbbo..",
  ".............obebbo.",
  "..............obbbbo",
  "..ooo..ooo....oboooo",
  ".obbbooobbbo..obo...",
  "obbbbbbbbbbbo.obo...",
  "obbbbbbbbbbbbobbo...",
  "obbbbbbbbbbbbbbo....",
  "obllllllllllbbo.....",
  ".oobooobooobboo.....",
  "..obo.obo.obobo.....",
  "..obo.obo.obobo.....",
  "..obo.obo.obobo.....",
  "..oo..oo..oo.oo.....",
];

const DRAGON = [
  "...............f..",
  "..............fyf.",
  "..ooo.........fyf.",
  ".orrro...ww....f..",
  "orerrro.wwww..oo..",
  "orrrrrroowwo.oro..",
  ".oorrrrro...oro...",
  "...orrrrroooro....",
  "...oryyyrrrrro....",
  "...oryyyyrrro.....",
  "...oryyyyrrro.....",
  "....oryyrrro......",
  "....orrooorro.....",
  "....oro...oro.....",
  "....oo.....oo.....",
];

const PAL: Record<string, string> = {
  o: "#2a2622",
  b: "#d9a05b",
  l: "#f3d6a1",
  e: "#2a2622",
  r: "#e2553f",
  y: "#ffd36b",
  f: "#ff9b3d",
  w: "#8f7cff",
};

function Sprite({ map, x, y, px }: { map: string[]; x: number; y: number; px: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {map.flatMap((row, r) =>
        [...row].map((c, k) =>
          c === "." ? null : <rect key={`${r}-${k}`} x={k * px} y={r * px} width={px} height={px} fill={PAL[c]} />,
        ),
      )}
    </g>
  );
}

function HpBox({ x, y, name, lv, hp, color }: { x: number; y: number; name: string; lv: number; hp: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`} fontFamily="ui-monospace, Menlo, monospace" fontSize="9" fill="#2a2622">
      <text x="0" y="0" fontWeight="700">
        {name}
      </text>
      <text x="92" y="0" textAnchor="end">
        Lv{lv}
      </text>
      <text x="0" y="13" fontSize="7" fontWeight="700">
        HP
      </text>
      <rect x="14" y="7" width="78" height="6" rx="3" fill="#cfc8b4" />
      <rect x="14" y="7" width={78 * hp} height="6" rx="3" fill={color} />
      <path d="M-4 18 H96 V6" stroke="#2a2622" strokeWidth="1.5" fill="none" />
    </g>
  );
}

export function CamlBattle() {
  return (
    <svg className="term-scene" viewBox="0 0 320 180" shapeRendering="crispEdges" preserveAspectRatio="xMidYMid meet">
      <rect x="-200" width="720" height="180" fill="#f2efe3" />
      <ellipse cx="236" cy="78" rx="52" ry="9" fill="#d8d1b8" />
      <ellipse cx="78" cy="132" rx="62" ry="10" fill="#d8d1b8" />
      <Sprite map={DRAGON} x={200} y={18} px={4} />
      <Sprite map={CAMEL} x={30} y={68} px={4.4} />
      <HpBox x={22} y={22} name="LAMBDRA" lv={14} hp={0.42} color="#e2a93f" />
      <HpBox x={196} y={110} name="CAMLET" lv={12} hp={0.78} color="#4fb36d" />
      <rect x="4" y="144" width="312" height="32" rx="3" fill="#fbfaf5" stroke="#2a2622" strokeWidth="2" />
      <g fontFamily="ui-monospace, Menlo, monospace" fontSize="9" fill="#2a2622">
        <text x="14" y="164">What will CAMLET do?</text>
        <text x="200" y="158" fontWeight="700">
          ▸FIGHT
        </text>
        <text x="258" y="158">BAG</text>
        <text x="206" y="171">PARTY</text>
        <text x="258" y="171">RUN</text>
      </g>
    </svg>
  );
}
