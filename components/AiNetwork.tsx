/**
 * 'AI' 느낌의 노드 네트워크 장식 (자체 제작 SVG, 스톡 이미지 아님).
 * 시드 고정 난수라 서버·클라이언트·인쇄 어디서 그려도 같은 모양이 나온다. 애니메이션 없음.
 */

function mulberry32(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Net {
  nodes: Array<{ x: number; y: number; hub: boolean }>;
  links: Array<[number, number]>;
}

/** 영역 [x0, y0, x1, y1] (0~1 비율) 안에 노드를 뿌리고 가까운 이웃 3개까지 잇는다 */
function buildNet(w: number, h: number, n: number, seed: number, area: [number, number, number, number]): Net {
  const r = mulberry32(seed);
  const [ax, ay, bx, by] = area;
  const nodes = Array.from({ length: n }, () => ({
    x: +(w * (ax + (bx - ax) * r())).toFixed(2),
    y: +(h * (ay + (by - ay) * r())).toFixed(2),
    hub: r() > 0.82,
  }));
  const seen = new Set<string>();
  const links: Array<[number, number]> = [];
  const maxLen = w * 0.28;
  nodes.forEach((p, i) => {
    nodes
      .map((q, j) => [j, Math.hypot(p.x - q.x, p.y - q.y)] as const)
      .filter(([j]) => j !== i)
      .sort((a, b) => a[1] - b[1])
      .slice(0, 3)
      .forEach(([j, d]) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (seen.has(key) || d > maxLen) return;
        seen.add(key);
        links.push([i, j]);
      });
  });
  return { nodes, links };
}

export default function AiNetwork({
  width,
  height,
  nodes = 40,
  seed = 7,
  area = [0, 0, 1, 1],
  color = "#ffffff",
  hubColor = "#bff0ff",
  lineOpacity = 0.35,
  className = "",
}: {
  /** viewBox 크기 (표지에서는 mm 단위) */
  width: number;
  height: number;
  nodes?: number;
  seed?: number;
  area?: [number, number, number, number];
  color?: string;
  hubColor?: string;
  lineOpacity?: number;
  className?: string;
}) {
  const net = buildNet(width, height, nodes, seed, area);
  const unit = width / 182; // 표지 폭(182mm) 기준 선 굵기·점 크기
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden focusable="false">
      <g stroke={color} strokeOpacity={lineOpacity} strokeWidth={0.25 * unit}>
        {net.links.map(([a, b]) => (
          <line key={`${a}-${b}`} x1={net.nodes[a].x} y1={net.nodes[a].y} x2={net.nodes[b].x} y2={net.nodes[b].y} />
        ))}
      </g>
      {net.nodes.map((p, i) =>
        p.hub ? (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={2.2 * unit} fill="none" stroke={hubColor} strokeOpacity={0.4} strokeWidth={0.25 * unit} />
            <circle cx={p.x} cy={p.y} r={1 * unit} fill={hubColor} />
          </g>
        ) : (
          <circle key={i} cx={p.x} cy={p.y} r={0.5 * unit} fill={hubColor} fillOpacity={0.6} />
        ),
      )}
    </svg>
  );
}
