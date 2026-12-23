// Original pixel-art scenes for the zing and pupil previews (same style as CamlBattle).
const INK = "#2a2622";
const FONT = "ui-monospace, Menlo, monospace";

function Sprite({ map, x, y, px, pal }: { map: string[]; x: number; y: number; px: number; pal: Record<string, string> }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {map.flatMap((row, r) =>
        [...row].map((c, k) =>
          c === "." ? null : <rect key={`${r}-${k}`} x={k * px} y={r * px} width={px} height={px} fill={pal[c]} />,
        ),
      )}
    </g>
  );
}

const PERSON = [
  "..hhh..",
  ".hhhhh.",
  ".hssshh",
  "..sss..",
  ".ccccc.",
  "ccccccc",
  "s.ccc.s",
  "..ppp..",
  "..p.p..",
  "..o.o..",
];

const PERSON_SEATED = [
  "..hhh..",
  ".hhhhh.",
  ".hssshh",
  "..sss..",
  ".ccccc.",
  "ccccccc",
  "scccccs",
];

const BOLT = [
  "....yyy",
  "...yyy.",
  "..yyy..",
  ".yyyyyy",
  "...yyy.",
  "..yyy..",
  ".yy....",
  "yy.....",
];

const BOOKS = ["rrrrrr", "rwwwwr", "bbbbb.", "bwwwb.", "gggggg"];
const MUG = [".wwww.", "wwwwww.", "wwwwwwh", "wwwwww.", ".wwww."];
const LAMP = ["..yyy", ".yyyyy", "...k", "...k", "..kkk"];

const kid = (hair: string, shirt: string, skin = "#f1c7a3") => ({ h: hair, s: skin, c: shirt, p: "#3d3a4b", o: INK });

function Card({ x, y, w, h, fill = "#fbfaf5" }: { x: number; y: number; w: number; h: number; fill?: string }) {
  return <rect x={x} y={y} width={w} height={h} rx="4" fill={fill} stroke={INK} strokeWidth="1.5" />;
}

function TextBox({ line, menu, accent }: { line: string; menu: [string, string, string, string]; accent: string }) {
  return (
    <>
      <rect x="4" y="144" width="312" height="32" rx="3" fill="#fbfaf5" stroke={INK} strokeWidth="2" />
      <g fontFamily={FONT} fontSize="9" fill={INK}>
        <text x="14" y="164">{line}</text>
        <text x="200" y="158" fontWeight="700" fill={accent}>
          ▸{menu[0]}
        </text>
        <text x="258" y="158">{menu[1]}</text>
        <text x="206" y="171">{menu[2]}</text>
        <text x="258" y="171">{menu[3]}</text>
      </g>
    </>
  );
}

export function ZingScene() {
  const loose: [number, number, string, string][] = [
    [18, 40, "#2a2622", "#ff8a7a"],
    [52, 30, "#8a5a2b", "#ffd36b"],
    [86, 46, "#2a2622", "#5fd38d"],
    [30, 86, "#c9772f", "#66b7ff"],
    [68, 92, "#2a2622", "#ff9bd2"],
    [104, 84, "#5a3a22", "#f2efe3"],
  ];
  const group: [string, string][] = [
    ["#2a2622", "#ff8a7a"],
    ["#8a5a2b", "#ffd36b"],
    ["#2a2622", "#5fd38d"],
    ["#c9772f", "#66b7ff"],
  ];
  return (
    <svg className="term-scene" viewBox="0 0 320 180" shapeRendering="crispEdges" preserveAspectRatio="xMidYMid meet">
      <rect x="-200" width="720" height="180" fill="#7f5fd5" />
      <polygon points="200,0 520,0 520,125 320,110" fill="#f2efe3" opacity="0.95" />
      <polygon points="-200,180 -200,174 0,144 320,96 520,66 520,180" fill="#6a4cc0" />
      {loose.map(([x, y, hair, shirt], i) => (
        <g key={i}>
          <ellipse cx={x + 10} cy={y + 31} rx="9" ry="2.5" fill="#000" opacity="0.18" />
          <Sprite map={PERSON} x={x} y={y} px={3} pal={kid(hair, shirt)} />
        </g>
      ))}
      <g fontFamily={FONT} fontSize="8" fill="#f2efe3" opacity="0.85">
        <text x="16" y="24">? ? ?</text>
        <text x="90" y="36">?</text>
      </g>
      <Sprite map={BOLT} x={140} y={56} px={4} pal={{ y: "#ffd36b" }} />
      <Card x={186} y={30} w={118} h={98} />
      <rect x={186} y={30} width={118} height={16} rx="4" fill="#d9d8ff" stroke={INK} strokeWidth="1.5" />
      <text x={194} y={41} fontFamily={FONT} fontSize="8" fontWeight="700" fill={INK}>
        GROUP A
      </text>
      <text x={294} y={41} fontFamily={FONT} fontSize="8" fill="#2f9e5b" textAnchor="end">
        ✓
      </text>
      <rect x={206} y={96} width={78} height={8} fill="#b0784a" />
      <rect x={206} y={104} width={78} height={3} fill="#8a5a33" />
      {group.map(([hair, shirt], i) => (
        <Sprite key={i} map={PERSON_SEATED} x={202 + i * 21} y={70} px={3} pal={kid(hair, shirt)} />
      ))}
      <Sprite map={BOOKS} x={238} y={88} px={2} pal={{ r: "#e2553f", w: "#fbfaf5", b: "#4a7bd8", g: "#4fb36d" }} />
      <g fontFamily={FONT} fontSize="7" fill={INK}>
        <text x={196} y={58}>
          mon 4pm · olin
        </text>
        <text x={196} y={120} fill="#6d6a63">
          intro email sent
        </text>
      </g>
      <TextBox line="Students matched into a group!" menu={["MATCH", "EDIT", "EMAIL", "DONE"]} accent="#7f5fd5" />
    </svg>
  );
}

export function PupilScene() {
  return (
    <svg className="term-scene" viewBox="0 0 320 180" shapeRendering="crispEdges" preserveAspectRatio="xMidYMid meet">
      <rect x="-200" width="720" height="180" fill="#f7f3ea" />
      <rect x="-200" y="0" width="720" height="104" fill="#efe8f9" />
      <rect x="24" y="14" width="64" height="48" fill="#fbfaf5" stroke={INK} strokeWidth="1.5" />
      <line x1="56" y1="14" x2="56" y2="62" stroke={INK} strokeWidth="1.5" />
      <line x1="24" y1="38" x2="88" y2="38" stroke={INK} strokeWidth="1.5" />
      <rect x="236" y="18" width="48" height="34" fill="#7a5cf0" stroke={INK} strokeWidth="1.5" />
      <text x="260" y="39" fontFamily={FONT} fontSize="9" fontWeight="700" fill="#fbfaf5" textAnchor="middle">
        ★ GO
      </text>
      <rect x="-200" y="104" width="720" height="76" fill="#e6dccb" />
      <rect x="60" y="96" width="200" height="10" fill="#b0784a" />
      <rect x="60" y="106" width="200" height="4" fill="#8a5a33" />
      <rect x="72" y="110" width="6" height="34" fill="#8a5a33" />
      <rect x="242" y="110" width="6" height="34" fill="#8a5a33" />
      <Sprite map={PERSON_SEATED} x={96} y={54} px={6} pal={kid(INK, "#7a5cf0")} />
      <Sprite map={PERSON_SEATED} x={180} y={54} px={6} pal={kid("#8a5a2b", "#ffd36b", "#c98e66")} />
      <Sprite map={BOOKS} x={150} y={84} px={2.4} pal={{ r: "#e2553f", w: "#fbfaf5", b: "#4a7bd8", g: "#4fb36d" }} />
      <Sprite map={MUG} x={232} y={84} px={2} pal={{ w: "#fbfaf5", h: "#fbfaf5" }} />
      <Sprite map={LAMP} x={70} y={78} px={3} pal={{ y: "#ffd36b", k: INK }} />
      <Card x={120} y={10} w={92} h={34} />
      <path d="M196 44 L202 52 L204 44 Z" fill="#fbfaf5" stroke={INK} strokeWidth="1.5" />
      <rect x="194" y="42" width="12" height="3" fill="#fbfaf5" />
      <g fontFamily={FONT} fontSize="8" fill={INK}>
        <text x={128} y={24}>you've got this —</text>
        <text x={128} y={36}>i was there too.</text>
      </g>
      <g fontFamily={FONT} fontSize="7" fill="#6d6a63">
        <text x={96} y={140}>STUDENT</text>
        <text x={182} y={140}>MENTOR</text>
      </g>
      <TextBox line="PUPIL found you a mentor!" menu={["CHAT", "BOOK", "PROFILE", "LATER"]} accent="#7a5cf0" />
    </svg>
  );
}
