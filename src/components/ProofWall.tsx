import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, PointerEvent } from "react";
import { ProofCategory, ProofItem, proofItems } from "../data/proofs";

type ProofWallProps = {
  activeCategory?: ProofCategory | null;
  compact?: boolean;
  onSelectProof?: (proof: ProofItem) => void;
};

type CursorState = {
  active: boolean;
  x: number;
  y: number;
  pixelX: number;
  pixelY: number;
  width: number;
  height: number;
};

type WallCell = {
  key: string;
  row: number;
  col: number;
  stroke: boolean;
  proof: ProofItem;
  emphasis: number;
};

const letterMasks: Record<string, string[]> = {
  U: [
    "X.....X",
    "X.....X",
    "X.....X",
    "X.....X",
    "X.....X",
    "X.....X",
    "X.....X",
    "X.....X",
    "X.....X",
    "X.....X",
    "X.....X",
    "X.....X",
    ".XXXXX.",
  ],
  N: [
    "XX....X",
    "XX....X",
    "X.X...X",
    "X.X...X",
    "X..X..X",
    "X..X..X",
    "X...X.X",
    "X...X.X",
    "X....XX",
    "X....XX",
    "X.....X",
    "X.....X",
    "X.....X",
  ],
  S: [
    ".XXXXX.",
    "X.....X",
    "X......",
    "X......",
    "X......",
    ".XXXXX.",
    "......X",
    "......X",
    "......X",
    "......X",
    "......X",
    "X.....X",
    ".XXXXX.",
  ],
  W: [
    "X.....X",
    "X.....X",
    "X.....X",
    "X.....X",
    "X.....X",
    "X.....X",
    "X..X..X",
    "X..X..X",
    "X.X.X.X",
    "X.X.X.X",
    "XX...XX",
    "XX...XX",
    "X.....X",
  ],
};

const letters = ["U", "N", "S", "W"] as const;
const rows = 13;
const letterWidth = 7;
const letterGap = 1;
const cols = letters.length * letterWidth + (letters.length - 1) * letterGap;
const proximityRadius = 3.45;
const emphasisPattern = [0.72, 0.86, 0.66, 0.92, 0.78, 1, 0.7, 0.84, 0.62, 0.94, 0.76, 0.88];
const magnifierCursor = 'url("assets/cursors/retro-magnifier.png") 27 27, zoom-in';

const emptyCursor: CursorState = {
  active: false,
  x: -100,
  y: -100,
  pixelX: 0,
  pixelY: 0,
  width: 0,
  height: 0,
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function getMaskCell(row: number, col: number) {
  const letterSpan = letterWidth + letterGap;
  const letterIndex = Math.floor(col / letterSpan);
  const localCol = col % letterSpan;
  const letter = letters[letterIndex];

  if (!letter || localCol >= letterWidth) {
    return { stroke: false };
  }

  return { stroke: letterMasks[letter][row]?.[localCol] === "X" };
}

function buildCells(items: ProofItem[]) {
  return Array.from({ length: rows * cols }, (_, index): WallCell => {
    const row = Math.floor(index / cols);
    const col = index % cols;
    const { stroke } = getMaskCell(row, col);
    // Coprime row/column strides keep the curated 40-proof set balanced across all categories.
    const proof = items[(row * 5 + col * 13) % items.length];

    return {
      key: `${row}-${col}`,
      row,
      col,
      stroke,
      proof,
      emphasis: emphasisPattern[(row * cols + col) % emphasisPattern.length],
    };
  });
}

function getTileStyle(
  cell: WallCell,
  cursor: CursorState,
  isFocused: boolean,
  isMuted: boolean,
  isHighlighted: boolean,
): CSSProperties {
  const centerX = cell.col + 0.5;
  const centerY = cell.row + 0.5;
  const dx = centerX - cursor.x;
  const dy = (centerY - cursor.y) * 1.08;
  const distance = cursor.active ? Math.hypot(dx, dy) : Number.POSITIVE_INFINITY;
  const proximity = cursor.active ? clamp(1 - distance / proximityRadius, 0, 1) : 0;
  const length = Math.max(Math.hypot(dx, dy), 0.001);
  const push = isFocused ? 0 : proximity * 16;
  const scale = isFocused ? 2.18 : 1 + proximity * 0.42;
  const translateX = isFocused ? 0 : (dx / length) * push;
  const translateY = isFocused ? -8 : (dy / length) * push;
  const baseOpacity = cell.stroke ? 0.72 + cell.emphasis * 0.28 : 0.28 + cell.emphasis * 0.24;
  const proximityOpacity = clamp(baseOpacity - proximity * (cell.stroke ? 0.18 : 0.06), 0.18, 1);
  const categoryOpacity = isMuted ? Math.min(proximityOpacity, cell.stroke ? 0.24 : 0.14) : proximityOpacity;
  const opacity = isFocused ? 1 : isHighlighted ? Math.max(categoryOpacity, cell.stroke ? 0.92 : 0.74) : categoryOpacity;
  const blur = isFocused || proximity < 0.12 ? 0 : proximity * (cell.stroke ? 0.85 : 0.42) + (isMuted ? 0.28 : 0);
  const brightness = isFocused ? 1.12 : isMuted ? 0.5 : isHighlighted ? 1.08 : 1 - proximity * 0.18;
  const zIndex = isFocused
    ? 60
    : isHighlighted
      ? 18
      : proximity > 0
        ? 12 + Math.round(proximity * 28)
        : cell.stroke
          ? 4
          : 1;

  return {
    opacity,
    zIndex,
    filter: `blur(${blur}px) brightness(${brightness})`,
    transform: `translate3d(${translateX}px, ${translateY}px, ${isFocused ? 42 : -proximity * 34}px) scale(${scale})`,
    boxShadow: isFocused
      ? "0 24px 56px rgba(0, 0, 0, 0.58), 0 0 0 1px rgba(239, 51, 40, 0.72), 0 0 38px rgba(239, 51, 40, 0.26)"
      : isHighlighted
        ? "0 0 0 1px rgba(239, 51, 40, 0.36), 0 10px 26px rgba(239, 51, 40, 0.1)"
      : proximity > 0.32
        ? "0 14px 34px rgba(0, 0, 0, 0.34)"
        : undefined,
  };
}

export default function ProofWall({ activeCategory, compact = false, onSelectProof }: ProofWallProps) {
  const [cursor, setCursor] = useState<CursorState>(emptyCursor);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const latestCursor = useRef<CursorState>(emptyCursor);
  const frame = useRef<number | null>(null);

  const cells = useMemo(() => buildCells(proofItems), []);
  const hoveredCell = hoveredKey ? cells.find((cell) => cell.key === hoveredKey) : null;

  useEffect(() => {
    return () => {
      if (frame.current) {
        window.cancelAnimationFrame(frame.current);
      }
    };
  }, []);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    latestCursor.current = {
      active: true,
      x: ((event.clientX - rect.left) / rect.width) * cols,
      y: ((event.clientY - rect.top) / rect.height) * rows,
      pixelX: event.clientX - rect.left,
      pixelY: event.clientY - rect.top,
      width: rect.width,
      height: rect.height,
    };

    if (!frame.current) {
      frame.current = window.requestAnimationFrame(() => {
        setCursor(latestCursor.current);
        frame.current = null;
      });
    }
  };

  const handlePointerLeave = () => {
    setCursor(emptyCursor);
    setHoveredKey(null);
  };

  const cardWidth = cursor.width < 640 ? 286 : 340;
  const cardLeft = cursor.active ? clamp(cursor.pixelX + 22, 12, Math.max(12, cursor.width - cardWidth - 12)) : 12;
  const cardTop = cursor.active ? clamp(cursor.pixelY + 22, 88, Math.max(88, cursor.height - 248)) : 88;

  return (
    <div className="proof-wall absolute inset-0 overflow-hidden" aria-label="Interactive UNSW micro evidence wall">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_68%_18%,rgba(239,51,40,0.2),transparent_34%),linear-gradient(112deg,rgba(5,5,4,0.72)_0%,rgba(10,9,7,0.54)_38%,rgba(33,16,13,0.46)_69%,rgba(5,5,4,0.7)_100%)]" />
      <div className="absolute inset-0 opacity-[0.28] [background-image:linear-gradient(rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] [background-size:34px_34px]" />
      <div className="absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-[#050504]/80 via-[#050504]/46 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-[#050504]/82 via-[#050504]/48 to-transparent" />

      <div className="relative flex h-full items-center justify-center px-3 pt-24 sm:px-6 lg:px-10">
        <div
          className={[
            "micro-wall-grid relative grid w-[min(1780px,96vw)] max-w-[1780px] gap-[3px] sm:gap-1",
            compact ? "opacity-35" : "",
          ].join(" ")}
          style={{
            aspectRatio: `${cols} / ${rows}`,
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
            perspective: "900px",
            cursor: magnifierCursor,
          }}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          {cells.map((cell) => {
            const isFocused = hoveredKey === cell.key;
            const proof = cell.proof;
            const isRedSignal = cell.stroke && (cell.row * 5 + cell.col) % 13 === 0;
            const isCategoryMode = Boolean(activeCategory);
            const isCategoryMatch = !activeCategory || proof.category === activeCategory;
            const isMuted = isCategoryMode && !isCategoryMatch;
            const isHighlighted = isCategoryMode && isCategoryMatch;

            return (
              <button
                key={cell.key}
                type="button"
                className={[
                  "group relative flex min-h-0 min-w-0 origin-center items-center justify-center overflow-hidden rounded-[3px] border px-1 text-[7px] font-black uppercase tracking-normal transition-[transform,background-color,border-color,color,filter,opacity,box-shadow] duration-150 ease-out will-change-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-unsw-red/90 sm:text-[8px] md:text-[9px]",
                  isMuted
                    ? "border-white/10 bg-white/[0.025] text-white/25"
                    : isHighlighted
                      ? "border-unsw-red/70 bg-unsw-red/25 text-white"
                      : cell.stroke
                        ? isRedSignal
                          ? "border-unsw-red/70 bg-unsw-red text-white"
                          : "border-white/30 bg-unsw-paper/95 text-black"
                        : "border-white/20 bg-white/[0.055] text-white/70",
                  isFocused ? "border-unsw-red bg-white text-black" : "",
                ].join(" ")}
                style={{ ...getTileStyle(cell, cursor, isFocused, isMuted, isHighlighted), cursor: magnifierCursor }}
                onPointerEnter={() => setHoveredKey(cell.key)}
                onFocus={() => setHoveredKey(cell.key)}
                onBlur={() => setHoveredKey(null)}
                onClick={() => onSelectProof?.(proof)}
                aria-label={`Open 15-second micro story: ${proof.title}`}
              >
                <span className="absolute inset-0 bg-[linear-gradient(120deg,transparent,rgba(255,255,255,0.34),transparent)] opacity-0 transition duration-300 group-hover:translate-x-full group-hover:opacity-100" />
                <span className="relative block max-w-full truncate">{proof.label}</span>
              </button>
            );
          })}

          <AnimatePresence>
            {hoveredCell && cursor.active ? (
              <motion.aside
                key={hoveredCell.key}
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.96 }}
                transition={{ duration: 0.16 }}
                className="pointer-events-none absolute z-[90] w-[286px] rounded-lg border border-white/20 bg-[#0b0907]/95 p-4 text-left shadow-[0_22px_70px_rgba(0,0,0,0.56),0_0_0_1px_rgba(239,51,40,0.18)] backdrop-blur-xl sm:w-[340px]"
                style={{ left: cardLeft, top: cardTop }}
              >
                <div className="mb-3 flex items-center justify-between gap-3">
                  <span className="rounded-full border border-unsw-red/45 bg-unsw-red/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-unsw-paper">
                    {hoveredCell.proof.category}
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-[0.12em] text-white/30">Micro evidence</span>
                </div>
                <h2 className="text-xl font-black leading-tight text-white">{hoveredCell.proof.title}</h2>
                <p className="mt-3 text-sm font-semibold leading-relaxed text-white/70">{hoveredCell.proof.explanation}</p>
                <div className="mt-4 grid gap-3 border-t border-white/10 pt-4 text-xs leading-relaxed">
                  <p>
                    <span className="font-black uppercase tracking-[0.1em] text-unsw-red">Skill trained</span>
                    <span className="mt-1 block font-semibold text-white/75">{hoveredCell.proof.skillTrained}</span>
                  </p>
                  <p>
                    <span className="font-black uppercase tracking-[0.1em] text-unsw-red">Future application</span>
                    <span className="mt-1 block font-semibold text-white/75">{hoveredCell.proof.futureApplication}</span>
                  </p>
                </div>
              </motion.aside>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
