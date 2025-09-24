import React, { useState, useEffect, useMemo } from 'react';
import { familyAPI, type FamilyTreeData, type Person, type Edge } from '../../actions/api/family';
import { useAuth } from '../../contexts/AuthContext';
import AuthWrapper from '../../components/AuthWrapper';
import logo from "../../assets/logo.png";
import bg from "../../assets/Loginbg.png";

/**
 * Mobile-first family tree with full panning AND extra
 * bottom space so it's comfortably scrollable downward.
 * TailwindCSS required.
 */

// --- Types ---
type Branch = 'paternal' | 'maternal' | 'neutral';

// Dynamic data will be fetched from API

// --- UI helpers ---
const railByBranch: Record<Branch, string> = {
  paternal: 'before:bg-[#4F8BFF]',
  maternal: 'before:bg-[#FF8B8B]',
  neutral: 'before:bg-gray-300',
};
const railRingByBranch: Record<Branch, string> = {
  paternal: 'ring-[#4F8BFF]/30',
  maternal: 'ring-[#FF8B8B]/30',
  neutral: 'ring-gray-300/40',
};

// --- Person Card ---
function PersonCard({ p }: { p: Person }) {
  return (
    <div
      className={[
        'relative w-[230px] max-w-[240px] rounded-xl bg-white shadow-sm ring-1',
        'px-3 py-3 flex gap-3 items-center',
        railRingByBranch[p.branch ?? 'neutral'],
        'before:absolute before:inset-y-0 before:-left-1.5 before:w-1.5 before:rounded-full',
        railByBranch[p.branch ?? 'neutral'],
      ].join(' ')}
    >
      {p.photo ? (
        <img
          src={p.photo}
          alt={p.name}
          className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-white"
          draggable={false}
        />
      ) : (
        <div className="h-12 w-12 shrink-0 rounded-full bg-gray-200" />
      )}
      <div className="min-w-0">
        <div className="text-[13px] font-semibold leading-tight text-gray-900 whitespace-pre-line">
          {p.name}
        </div>
        <div className="mt-1 text-[11px] leading-4 text-gray-600">
          {p.dates?.b && <div>*{p.dates.b}</div>}
          {p.dates?.d && <div>†{p.dates.d}</div>}
        </div>
      </div>
    </div>
  );
}

// --- Binary-tree style layout ---
function computeTreeLayout(
  columns: Person[][],
  edges: Edge[],
  colW: number,
  rowGap: number
) {
  // Validate input data
  if (!columns || !Array.isArray(columns) || columns.length === 0) {
    return { positions: new Map(), width: 0, height: 0 };
  }

  // Ensure first column exists and is an array
  if (!columns[0] || !Array.isArray(columns[0])) {
    return { positions: new Map(), width: 0, height: 0 };
  }

  // Build children map (invert child->parent edges)
  const childrenMap = new Map<string, string[]>();
  if (edges && Array.isArray(edges)) {
    edges.forEach(({ from, to }) => {
      if (from && to) {
        const arr = childrenMap.get(to) ?? [];
        arr.push(from);
        childrenMap.set(to, arr);
      }
    });
  }

  // Seed first column with simple spacing
  const positions = new Map<string, { x: number; y: number }>();
  columns[0].forEach((p, i) => {
    if (p && p.id) {
      positions.set(p.id, { x: 0, y: i * rowGap });
    }
  });

  // For each next column, place parent at average Y of its children
  for (let c = 1; c < columns.length; c++) {
    const col = columns[c];

    // Ensure column exists and is an array
    if (!col || !Array.isArray(col)) continue;

    // initial placement
    col.forEach((p, i) => {
      if (!p || !p.id) return;

      const kids = childrenMap.get(p.id) ?? [];
      const kidYs = kids
        .map((cid) => positions.get(cid)?.y)
        .filter((v): v is number => typeof v === 'number');
      const y = kidYs.length ? kidYs.reduce((a, b) => a + b, 0) / kidYs.length : i * rowGap;
      positions.set(p.id, { x: c * colW, y });
    });

    // simple overlap fix within this column
    const sorted = [...col].filter(p => p && p.id).sort((a, b) => {
      const aPos = positions.get(a.id);
      const bPos = positions.get(b.id);
      return (aPos?.y ?? 0) - (bPos?.y ?? 0);
    });

    for (let i = 1; i < sorted.length; i++) {
      const prevPos = positions.get(sorted[i - 1].id);
      const curPos = positions.get(sorted[i].id);

      if (prevPos && curPos && curPos.y - prevPos.y < rowGap * 0.8) {
        positions.set(sorted[i].id, { ...curPos, y: prevPos.y + rowGap * 0.8 });
      }
    }
  }

  // Check if we have any positions
  if (positions.size === 0) {
    return { positions: new Map(), width: 0, height: 0 };
  }

  // Normalize Y >= 0
  const positionValues = Array.from(positions.values());
  const minY = Math.min(...positionValues.map((p) => p.y));
  if (minY < 0) {
    positions.forEach((pt, id) => positions.set(id, { x: pt.x, y: pt.y - minY + rowGap }));
  }

  const width = columns.length * colW + 200;
  const maxY = Math.max(...positionValues.map((p) => p.y));
  const height = maxY + rowGap * 6;

  return { positions, width, height };
}

// --- Component ---
export default function Familytree() {
  return (
    <AuthWrapper
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600 mx-auto"></div>
            <p className="mt-2 text-sm text-gray-600">Loading...</p>
          </div>
        </div>
      }
    >
      {(auth) => <FamilyTreeContent auth={auth} />}
    </AuthWrapper>
  );
}

const FamilyTreeContent: React.FC<{ auth: ReturnType<typeof useAuth> }> = ({ auth }) => {
  const { user } = auth;
  const [treeData, setTreeData] = useState<FamilyTreeData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const rowGap = 120; // vertical spacing between rows
  const colW = 260;   // card width + gutter

  // Fetch family tree data
  useEffect(() => {
    const fetchTreeData = async () => {
      if (!user?._id) return;

      try {
        setIsLoading(true);
        const response = await familyAPI.getFamilyTreeData(user._id);

        if (response.success && response.data) {
          // Validate the response data structure
          const data = response.data;
          if (data && typeof data === 'object' && Array.isArray(data.columns) && Array.isArray(data.edges)) {
            // Ensure columns is an array of arrays
            const validatedColumns = data.columns.map(col =>
              Array.isArray(col) ? col.filter(person =>
                person && typeof person === 'object' && person.id && person.name
              ) : []
            ).filter(col => col.length > 0);

            if (validatedColumns.length > 0) {
              setTreeData({
                columns: validatedColumns,
                edges: data.edges.filter(edge =>
                  edge && typeof edge === 'object' && edge.from && edge.to
                )
              });
              setError(null);
            } else {
              setError('No valid family members found');
              setTreeData(null);
            }
          } else {
            console.error('Invalid data structure:', data);
            setError('Invalid data received from server');
            setTreeData(null);
          }
        } else {
          setError(response.error || 'Failed to load family tree');
          setTreeData(null);
        }
      } catch (err) {
        console.error('Failed to fetch family tree:', err);
        setError('Failed to load family tree');
        setTreeData(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTreeData();
  }, [user?._id]);

  const { positions, width, height } = useMemo(() => {
    if (!treeData) {
      return { positions: new Map(), width: 0, height: 0 };
    }
    return computeTreeLayout(treeData.columns, treeData.edges, colW, rowGap);
  }, [treeData]);

  // stage padding (so you can scroll all sides freely)
  const padX = 200;
  const padY = 120;

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">Loading family tree...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <>
        {/* MOBILE VIEW (<640px) */}
        <div
          className="relative min-h-dvh bg-cover bg-center sm:hidden"
          style={{ backgroundImage: `url(${bg})` }}
        >
          <div className="absolute inset-0 bg-white/20" />

          <div className="relative z-10 flex min-h-dvh flex-col">
            <div className="h-[max(16px,env(safe-area-inset-top))]" />

            <div className="flex grow items-center px-6">
              <div className="mx-auto w-full max-w-sm text-center">
                <h1 className="text-[clamp(28px,8.5vw,36px)] leading-[clamp(32px,9.5vw,40px)] font-semibold tracking-tight text-black mb-6">
                  Family Tree
                </h1>

                <div className="rounded-lg bg-red-50 p-4 text-red-600">
                  {error}
                </div>

                <button
                  onClick={() => window.location.reload()}
                  className="mt-4 rounded-md bg-black px-4 py-2 text-white"
                >
                  Try Again
                </button>
              </div>
            </div>

            <footer className="mt-auto flex items-center justify-center pb-[max(24px,env(safe-area-inset-bottom))]">
              <img src={logo} alt="AURIGA Seal" className="h-32 w-32 select-none object-contain" draggable={false} />
              <div className="ml-3 text-[clamp(16px,5vw,20px)] font-semibold text-black">
                <span className="font-normal">by </span>
                <span className="font-extrabold tracking-tight">AURIGA</span>
              </div>
            </footer>
          </div>
        </div>
      </>
    );
  }

  if (!treeData || !treeData.columns || treeData.columns.length === 0 || treeData.columns.every(col => !col || col.length === 0)) {
    return (
      <>
        {/* MOBILE VIEW (<640px) */}
        <div
          className="relative min-h-dvh bg-cover bg-center sm:hidden"
          style={{ backgroundImage: `url(${bg})` }}
        >
          <div className="absolute inset-0 bg-white/20" />

          <div className="relative z-10 flex min-h-dvh flex-col">
            <div className="h-[max(16px,env(safe-area-inset-top))]" />

            <div className="flex grow items-center px-6">
              <div className="mx-auto w-full max-w-sm text-center">
                <h1 className="text-[clamp(28px,8.5vw,36px)] leading-[clamp(32px,9.5vw,40px)] font-semibold tracking-tight text-black mb-6">
                  Family Tree
                </h1>

                <div className="rounded-lg bg-blue-50 p-6 text-blue-600">
                  <p className="mb-4">No family members found.</p>
                  <p className="text-sm">Add family members to see your family tree!</p>
                </div>

                <button
                  onClick={() => window.location.href = '/familyform'}
                  className="mt-4 rounded-md bg-black px-4 py-2 text-white"
                >
                  Add Family Member
                </button>
              </div>
            </div>

            <footer className="mt-auto flex items-center justify-center pb-[max(24px,env(safe-area-inset-bottom))]">
              <img src={logo} alt="AURIGA Seal" className="h-32 w-32 select-none object-contain" draggable={false} />
              <div className="ml-3 text-[clamp(16px,5vw,20px)] font-semibold text-black">
                <span className="font-normal">by </span>
                <span className="font-extrabold tracking-tight">AURIGA</span>
              </div>
            </footer>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* MOBILE VIEW (<640px) */}
      <div
        className="relative min-h-dvh bg-cover bg-center sm:hidden"
        style={{ backgroundImage: `url(${bg})` }}
      >
        <div className="absolute inset-0 bg-white/20" />

        <div className="relative z-10 flex min-h-dvh flex-col">
          <div className="h-[max(16px,env(safe-area-inset-top))]" />

          <div className="px-6 pb-4">
            <h1 className="text-[clamp(28px,8.5vw,36px)] leading-[clamp(32px,9.5vw,40px)] font-semibold tracking-tight text-black">
              Family Tree
            </h1>

            {/* Relationship Legend */}
            <div className="mt-3 rounded-lg bg-white/90 px-4 py-3 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-800 mb-2">Relationship Guide</h3>
              <div className="space-y-1 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-0.5 bg-blue-500"></div>
                  <span>Paternal Line (Father's side)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-0.5 bg-red-400"></div>
                  <span>Maternal Line (Mother's side)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-0.5 bg-gray-400"></div>
                  <span>Complete Family</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-0.5 bg-green-500 border-dashed border-t"></div>
                  <span>Spouse Relationship</span>
                </div>
              </div>
            </div>
          </div>

          {/* Fully scrollable viewport (both axes) */}
          <div className="flex-1 px-4">
            <div className="relative h-full w-full overflow-auto rounded-lg bg-white/80 shadow-lg">
              <div
                className="relative"
                style={{
                  width: Math.max(width + padX * 2, 800),
                  height: Math.max(height + padY * 2 + 800, 600),
                  paddingLeft: padX,
                  paddingTop: padY,
                  background: 'radial-gradient(circle at 25% 15%, rgba(15,23,42,0.03), transparent 50%)',
                }}
              >
                {/* Connectors */}
                <svg
                  width={Math.max(width + padX * 2, 800)}
                  height={Math.max(height + padY * 2 + 800, 600)}
                  className="absolute inset-0"
                  aria-hidden
                >
                  {treeData.edges.map((e, idx) => {
                    const a = positions.get(e.from);
                    const b = positions.get(e.to);

                    if (!a || !b) return null;

                    const x1 = padX + a.x + 230; // right side of child
                    const y1 = padY + a.y + 46;
                    const x2 = padX + b.x - 8;   // left side of parent
                    const y2 = padY + b.y + 46;

                    const mx = x1 + (x2 - x1) * 0.5;

                    // Determine relationship type
                    const fromPerson = treeData.columns.flat().find(p => p.id === e.from);
                    const toPerson = treeData.columns.flat().find(p => p.id === e.to);

                    // Check if this is a spouse relationship (same generation) or parent-child
                    const isSpouseRelationship = Math.abs((positions.get(e.from)?.y || 0) - (positions.get(e.to)?.y || 0)) < 50;

                    // Determine relationship type and styling
                    let relationshipType = '';
                    let strokeColor = '#CBD5E1';
                    let strokeDash = 'none';

                    if (isSpouseRelationship) {
                      relationshipType = 'Spouse';
                      strokeColor = '#10B981'; // Green for spouse relationships
                      strokeDash = '5,5'; // Dashed line for spouses
                    } else {
                      relationshipType = 'Parent-Child';
                      const parent = treeData.columns.flat().find((p) => p.id === e.to);
                      strokeColor = parent?.branch === 'maternal'
                        ? '#FF8B8B'
                        : parent?.branch === 'paternal'
                        ? '#4F8BFF'
                        : '#CBD5E1';
                    }

                    const d = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;

                    return (
                      <g key={idx}>
                        {/* Relationship line */}
                        <path
                          d={d}
                          fill="none"
                          stroke={strokeColor}
                          strokeWidth={2}
                          opacity={0.95}
                          strokeDasharray={strokeDash}
                        />
                        {/* Relationship label */}
                        <text
                          x={mx}
                          y={(y1 + y2) / 2 - 5}
                          textAnchor="middle"
                          fontSize="10"
                          fill={strokeColor}
                          fontWeight="bold"
                          opacity={0.8}
                        >
                          {relationshipType}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Nodes */}
                {treeData.columns.map((col) =>
                  col.map((p) => {
                    const pos = positions.get(p.id);
                    if (!pos) return null;

                    return (
                      <div
                        key={p.id}
                        className="absolute"
                        style={{ left: padX + pos.x + 16, top: padY + pos.y }}
                      >
                        <PersonCard p={p} />
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <footer className="mt-auto flex items-center justify-center pb-[max(24px,env(safe-area-inset-bottom))]">
            <img src={logo} alt="AURIGA Seal" className="h-32 w-32 select-none object-contain" draggable={false} />
            <div className="ml-3 text-[clamp(16px,5vw,20px)] font-semibold text-black">
              <span className="font-normal">by </span>
              <span className="font-extrabold tracking-tight">AURIGA</span>
            </div>
          </footer>
        </div>
      </div>

      {/* Tablet/Desktop guard (≥640px) */}
      <div className="hidden min-h-dvh items-center justify-center bg-neutral-50 sm:flex">
        <div className="mx-6 w-full max-w-md rounded-xl border border-neutral-200 bg-white p-6 text-center shadow-sm">
          <h2 className="text-xl font-semibold text-neutral-900">Mobile only</h2>
          <p className="mt-2 text-sm text-neutral-600">
            This web app is optimized for phones. Please open it on mobile
            device or resize window below 640px width.
          </p>
        </div>
      </div>
    </>
  );
};
