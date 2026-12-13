import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from 'react';

import type { Member } from './Team';
import { getMemberPlacement } from '../../lib/memberPlacements';

interface TeamGlobeProps {
  members: Member[];
  onSelectMember: (member: Member) => void;
  isHomepage?: boolean;
}

/* ============================================================
   ROLE META
============================================================ */

const roleMeta: Record<string, { label: string; classes: string }> = {
  'Convenor': {
    label: 'Convenor',
    classes: 'bg-amber-400/15 text-amber-600 dark:text-amber-300 border border-amber-400/30 dark:border-amber-400/40 shadow-[0_0_8px_rgba(245,158,11,0.15)]',
  },

  'Deputy Convenor': {
    label: 'Deputy Convenor',
    classes: 'bg-sky-400/15 text-sky-600 dark:text-sky-300 border border-sky-400/30 dark:border-sky-400/40 shadow-[0_0_8px_rgba(56,189,248,0.15)]',
  },

  'Core Member': {
    label: 'Core Member',
    classes: 'bg-indigo-400/15 text-indigo-600 dark:text-indigo-300 border border-indigo-400/30 dark:border-indigo-400/40 shadow-[0_0_8px_rgba(99,102,241,0.15)]',
  },

  'Extended Core Member': {
    label: 'Extended Core',
    classes: 'bg-purple-400/15 text-purple-600 dark:text-purple-300 border border-purple-400/30 dark:border-purple-400/40 shadow-[0_0_8px_rgba(168,85,247,0.15)]',
  },

  'Member': {
    label: 'Member',
    classes: 'bg-slate-400/10 text-slate-700 dark:text-slate-200 border border-slate-300/80 dark:border-white/10',
  },

  'Ex Convenor': {
    label: 'Ex Convenor',
    classes: 'bg-amber-400/15 text-amber-600 dark:text-amber-300 border border-amber-400/30 dark:border-amber-400/40 shadow-[0_0_8px_rgba(245,158,11,0.15)]',
  },

  'Ex Deputy Convenor': {
    label: 'Ex Deputy',
    classes: 'bg-sky-400/15 text-sky-600 dark:text-sky-300 border border-sky-400/30 dark:border-sky-400/40 shadow-[0_0_8px_rgba(56,189,248,0.15)]',
  },

  'Ex Core Member': {
    label: 'Ex Core',
    classes: 'bg-indigo-400/15 text-indigo-600 dark:text-indigo-300 border border-indigo-400/30 dark:border-indigo-400/40 shadow-[0_0_8px_rgba(99,102,241,0.15)]',
  },

  'Alumni': {
    label: 'Alumni',
    classes: 'bg-emerald-400/15 text-emerald-600 dark:text-emerald-300 border border-emerald-400/30 dark:border-emerald-400/40 shadow-[0_0_8px_rgba(16,185,129,0.15)]',
  },
};

/* ============================================================
   PHOTO OVERRIDES
============================================================ */

const MEMBER_PHOTO_OVERRIDES: Record<string, string> = {
  'Anmol Ghogare':
    'https://lh3.googleusercontent.com/d/1ff8W6U26StDc86Im77NNMcUd6jCLxCgx',
};

/* ============================================================
   GOOGLE DRIVE URL HANDLER
============================================================ */

function getDriveUrls(url: string): string[] {
  if (!url) return [];

  const driveMatch = url.match(
    /(?:id=|\/d\/|src=)([a-zA-Z0-9_-]{25,})/
  );

  if (driveMatch) {
    const id = driveMatch[1];

    return [
      `https://lh3.googleusercontent.com/d/${id}`,
      `https://drive.google.com/thumbnail?id=${id}&sz=800`,
      `https://drive.google.com/uc?export=view&id=${id}`,
    ];
  }

  return [url];
}

/* ============================================================
   NETWORK POINT
============================================================ */

interface NetworkPoint {
  x: number;
  y: number;
  z: number;
}

/* ============================================================
   CYLINDRICAL NEURAL NETWORK
============================================================ */

const NeuralNetwork = React.memo(function NeuralNetwork({
  radius,
  height,
}: {
  radius: number;
  height: number;
}) {
  const points = useMemo<NetworkPoint[]>(() => {
    const result: NetworkPoint[] = [];

    const columns = 10;
    const rows = 4;

    for (let row = 0; row < rows; row++) {
      const y =
        ((row / (rows - 1)) - 0.5) *
        height *
        0.65;

      for (let column = 0; column < columns; column++) {
        const angle =
          (column / columns) *
          Math.PI *
          2;

        const x =
          Math.sin(angle) *
          radius *
          0.82;

        const z =
          Math.cos(angle) *
          radius *
          0.82;

        result.push({
          x,
          y,
          z,
        });
      }
    }

    return result;
  }, [radius, height]);

  const connections = useMemo(() => {
    const result: {
      a: NetworkPoint;
      b: NetworkPoint;
    }[] = [];

    points.forEach((point, index) => {
      const nearest = points
        .map((target, targetIndex) => {
          if (index === targetIndex) return null;

          const dx = target.x - point.x;
          const dy = target.y - point.y;
          const dz = target.z - point.z;

          const distance = Math.sqrt(
            dx * dx +
            dy * dy +
            dz * dz
          );

          return {
            targetIndex,
            distance,
          };
        })
        .filter(Boolean)
        .sort(
          (a: any, b: any) =>
            a.distance - b.distance
        )
        .slice(0, 2);

      nearest.forEach((item: any) => {
        if (index < item.targetIndex) {
          result.push({
            a: point,
            b: points[item.targetIndex],
          });
        }
      });
    });

    return result;
  }, [points]);

  return (
    <>
      {/* NETWORK LINES */}

      {connections.map(({ a, b }, index) => {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dz = b.z - a.z;

        const length = Math.sqrt(
          dx * dx +
          dy * dy +
          dz * dz
        );

        const cx = (a.x + b.x) / 2;
        const cy = (a.y + b.y) / 2;
        const cz = (a.z + b.z) / 2;

        const yaw =
          Math.atan2(dz, dx) *
          (180 / Math.PI);

        const pitch =
          -Math.atan2(
            dy,
            Math.sqrt(dx * dx + dz * dz)
          ) *
          (180 / Math.PI);

        return (
          <div
            key={`network-line-${index}`}
            className="
              pointer-events-none
              absolute
              left-0
              top-0
              h-px
              origin-center
              bg-indigo-300/20
            "
            style={{
              width: `${length}px`,
              marginLeft: `${-length / 2}px`,
              marginTop: '-0.5px',

              transform: `
                translate3d(
                  ${cx}px,
                  ${cy}px,
                  ${cz}px
                )
                rotateY(${yaw}deg)
                rotateZ(${pitch}deg)
              `,

              transformStyle: 'preserve-3d',
            }}
          />
        );
      })}

      {/* NETWORK NODES */}

      {points.map((point, index) => (
        <div
          key={`network-node-${index}`}
          className="
            pointer-events-none
            absolute
            left-0
            top-0
            h-[4px]
            w-[4px]
            rounded-full
            bg-indigo-400/40
            shadow-[0_0_10px_rgba(99,102,241,0.20)]
          "
          style={{
            marginLeft: '-2px',
            marginTop: '-2px',

            transform: `
              translate3d(
                ${point.x}px,
                ${point.y}px,
                ${point.z}px
              )
            `,

            transformStyle: 'preserve-3d',
          }}
        />
      ))}
    </>
  );
});

/* ============================================================
   MAIN CYLINDER
============================================================ */

export default function TeamGlobe({
  members,
  onSelectMember,
  isHomepage = false,
}: TeamGlobeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cylinderRef = useRef<HTMLDivElement>(null);

  /* ----------------------------------------------------------
     DIRECT GPU TRANSFORM REFS (ZERO REACT RE-RENDER OVERHEAD)
  ---------------------------------------------------------- */
  const rotationYRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastPointerX = useRef(0);
  const velocityRef = useRef(0);
  const lastTimeRef = useRef<number>(0);

  /* ----------------------------------------------------------
     RESPONSIVE CONTAINER SIZE
  ---------------------------------------------------------- */

  const [size, setSize] = useState({
    width: 1200,
    height: 560,
  });

  const measureContainer =
    useCallback(() => {
      if (!containerRef.current) return;

      const rect =
        containerRef.current.getBoundingClientRect();

      setSize({
        width: rect.width,
        height: rect.height,
      });
    }, []);

  useEffect(() => {
    measureContainer();

    const observer =
      new ResizeObserver(measureContainer);

    if (containerRef.current) {
      observer.observe(
        containerRef.current
      );
    }

    return () =>
      observer.disconnect();
  }, [measureContainer]);

  /* ----------------------------------------------------------
     CYLINDER SIZE
     
     IMPORTANT:
     Radius depends mainly on WIDTH.
     It does NOT increase container height.
  ---------------------------------------------------------- */

  const cylinderRadius = useMemo(() => {
    return Math.max(
      420,
      Math.min(
        size.width * 0.44,
        780
      )
    );
  }, [size.width]);

  /* ----------------------------------------------------------
     CARD SIZE
     
     Card size uses BOTH width and fixed height,
     but never changes the container height.
  ---------------------------------------------------------- */

  const cardHeight = useMemo(() => {
    return Math.max(
      52,
      Math.min(
        82,
        size.height * 0.15
      )
    );
  }, [size.height]);

  const cardWidth = useMemo(() => {
    return Math.max(
      42,
      Math.min(
        64,
        cardHeight * 0.78
      )
    );
  }, [cardHeight]);

  /* ----------------------------------------------------------
     CYLINDER ROWS
  ---------------------------------------------------------- */

  const rows = 7;

  /*
   * Number of cards visible around cylinder.
   *
   * This is deliberately based on width.
   * Wider screen = more horizontal density.
   */

  const cardsPerRow = useMemo(() => {
    return Math.max(
      20,
      Math.min(
        32,
        Math.ceil(size.width / 50)
      )
    );
  }, [size.width]);

  /* ----------------------------------------------------------
     CREATE CYLINDER CARDS
  ---------------------------------------------------------- */

  const items = useMemo(() => {
    if (!members.length) return [];

    const result: {
      member: Member;
      uniqueId: string;
      angle: number;
      y: number;
    }[] = [];

    // Create a randomized pool of members large enough to fill the cylinder
    const totalSlots = rows * cardsPerRow;
    const randomizedPool: Member[] = [];
    while (randomizedPool.length < totalSlots) {
      // Shuffle members and add to pool
      randomizedPool.push(...[...members].sort(() => Math.random() - 0.5));
    }

    let poolIndex = 0;

    for (
      let row = 0;
      row < rows;
      row++
    ) {
      const verticalPosition =
        row / (rows - 1);

      /*
       * Upper and lower rows are slightly
       * closer to the cylinder center.
       */

      const y =
        (verticalPosition - 0.5) *
        size.height *
        0.45;

      for (
        let column = 0;
        column < cardsPerRow;
        column++
      ) {
        const member = randomizedPool[poolIndex++];

        const angle =
          (column / cardsPerRow) *
            360 +
          (row % 2 === 0
            ? 0
            : 360 / cardsPerRow / 2);

        result.push({
          member,

          uniqueId:
            `${member.id}-${row}-${column}`,

          angle,

          y,
        });
      }
    }

    return result;
  }, [
    members,
    cardsPerRow,
    size.height,
  ]);

  /* ----------------------------------------------------------
     AI NEURAL SPOTLIGHT EFFECT
     Gentle breathing pulse across the network (max 2 active)
  ---------------------------------------------------------- */
  const [activeHighlights, setActiveHighlights] = useState<Array<{ uniqueId: string, color: string }>>([]);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!items.length) return;

    let timeoutId: NodeJS.Timeout;

    // Curated high-tech, cyber aesthetic palette matching the dark theme
    const neuralColors = [
      '99, 102, 241',  // Indigo / Primary
      '6, 182, 212',   // Electric Cyan
      '139, 92, 246',  // Soft Violet
      '245, 158, 11',  // Warm Gold / Leadership
      '56, 189, 248',  // Sky Blue
    ];

    const spawnHighlight = () => {
      const randomIndex = Math.floor(Math.random() * items.length);
      const uniqueId = items[randomIndex].uniqueId;
      const color = neuralColors[Math.floor(Math.random() * neuralColors.length)];

      const newHighlight = { uniqueId, color };

      setActiveHighlights(prev => [...prev.slice(-1), newHighlight]);

      setTimeout(() => {
        setActiveHighlights(prev => prev.filter(h => h.uniqueId !== uniqueId));
      }, 1600);

      // Fire a gentle pulse every 1.2s to 1.8s
      const nextDelay = 1200 + Math.random() * 600;
      timeoutId = setTimeout(spawnHighlight, nextDelay);
    };

    timeoutId = setTimeout(spawnHighlight, 1200);

    return () => clearTimeout(timeoutId);
  }, [items]);

  /* ----------------------------------------------------------
     ULTRA-SMOOTH HARDWARE-ACCELERATED AUTO ROTATION & INERTIA
  ---------------------------------------------------------- */

  useEffect(() => {
    let animId: number;

    const animate = (time: number) => {
      if (!lastTimeRef.current) {
        lastTimeRef.current = time;
      }

      // Clamp delta to avoid leaps on tab switch
      const delta = Math.min(time - lastTimeRef.current, 64);
      lastTimeRef.current = time;

      if (!isDraggingRef.current) {
        // Smooth physics inertia if user just dragged and flung
        if (Math.abs(velocityRef.current) > 0.005) {
          rotationYRef.current += velocityRef.current;
          velocityRef.current *= 0.92; // smooth exponential damping friction
        } else {
          velocityRef.current = 0;
          // Gentle, calm, and readable auto-rotation
          rotationYRef.current += delta * 0.0055;
        }

        if (cylinderRef.current) {
          cylinderRef.current.style.transform = `translate3d(0, 0, 0) rotateY(${rotationYRef.current}deg)`;
        }
      }

      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, []);

  /* ----------------------------------------------------------
     POINTER DOWN
  ---------------------------------------------------------- */

  const handlePointerDown = (
    event: React.PointerEvent
  ) => {
    const target =
      event.target as HTMLElement;

    if (
      target.closest(
        '[data-member-card="true"]'
      )
    ) {
      return;
    }

    isDraggingRef.current = true;
    lastPointerX.current = event.clientX;
    velocityRef.current = 0;

    containerRef.current?.setPointerCapture(
      event.pointerId
    );
  };

  /* ----------------------------------------------------------
     POINTER MOVE (DIRECT GPU UPDATE, NO REACT RE-RENDERS)
  ---------------------------------------------------------- */

  const handlePointerMove = (
    event: React.PointerEvent
  ) => {
    if (!isDraggingRef.current) return;

    const deltaX =
      event.clientX -
      lastPointerX.current;

    lastPointerX.current = event.clientX;

    // Track fling velocity for smooth kinetic inertia
    velocityRef.current = deltaX * 0.25;
    rotationYRef.current += deltaX * 0.30;

    if (cylinderRef.current) {
      cylinderRef.current.style.transform = `translate3d(0, 0, 0) rotateY(${rotationYRef.current}deg)`;
    }
  };

  /* ----------------------------------------------------------
     POINTER UP
  ---------------------------------------------------------- */

  const handlePointerUp = (
    event: React.PointerEvent
  ) => {
    isDraggingRef.current = false;

    if (
      containerRef.current?.hasPointerCapture(
        event.pointerId
      )
    ) {
      containerRef.current.releasePointerCapture(
        event.pointerId
      );
    }

    lastTimeRef.current = performance.now();
  };

  /* ----------------------------------------------------------
     RENDER
  ---------------------------------------------------------- */

  return (
    <div
      ref={containerRef}
      className="
        relative

        h-full
        w-full

        overflow-hidden

        select-none

        cursor-grab
        active:cursor-grabbing
      "
      style={{
        perspective: '1200px',

        /*
         * Horizontal drag only.
         */

        touchAction: 'pan-y',
      }}
      onPointerDown={
        handlePointerDown
      }
      onPointerMove={
        handlePointerMove
      }
      onPointerUp={
        handlePointerUp
      }
      onPointerCancel={
        handlePointerUp
      }
    >
      {/* =====================================================
          CYLINDER LIGHT
      ====================================================== */}

      <div
        className="
          pointer-events-none

          absolute
          left-1/2
          top-1/2

          -translate-x-1/2
          -translate-y-1/2

          rounded-[50%]

          bg-white/75
          dark:bg-indigo-500/10

          blur-[1px]
          dark:blur-3xl

          shadow-[0_0_100px_30px_rgba(255,255,255,0.65)]
          dark:shadow-[0_0_140px_50px_rgba(99,102,241,0.22)]
        "
        style={{
          width:
            `${Math.min(
              size.width * 0.78,
              1200
            )}px`,

          height:
            `${Math.min(
              size.height * 0.58,
              330
            )}px`,
        }}
      />

      {/* =====================================================
          HORIZONTAL CYLINDER ORBIT
      ====================================================== */}

      <div
        className="
          pointer-events-none

          absolute

          left-1/2
          top-1/2

          -translate-x-1/2
          -translate-y-1/2

          rounded-[50%]

          border
          border-indigo-200/35
          dark:border-indigo-400/30
          dark:shadow-[0_0_15px_rgba(99,102,241,0.25)]
        "
        style={{
          width:
            `${Math.min(
              size.width * 0.88,
              1350
            )}px`,

          height:
            `${Math.min(
              size.height * 0.58,
              330
            )}px`,

          transform:
            'translate(-50%, -50%) rotateX(72deg)',
        }}
      />

      {/* =====================================================
          SECOND ORBIT
      ====================================================== */}

      <div
        className="
          pointer-events-none

          absolute

          left-1/2
          top-1/2

          -translate-x-1/2
          -translate-y-1/2

          rounded-[50%]

          border
          border-indigo-100/45
          dark:border-indigo-400/20
        "
        style={{
          width:
            `${Math.min(
              size.width * 0.72,
              1100
            )}px`,

          height:
            `${Math.min(
              size.height * 0.42,
              240
            )}px`,

          transform:
            'translate(-50%, -50%) rotateX(72deg)',
        }}
      />

      {/* =====================================================
          INSTRUCTION
      ====================================================== */}

      {isHomepage && (
        <div
          className="
            pointer-events-none

            absolute

            left-1/2
            top-4

            z-[100]

            -translate-x-1/2

            whitespace-nowrap

            rounded-full

            border
            border-border

            bg-card/90

            px-4
            py-1.5

            font-mono

            text-[9px]
            font-bold

            uppercase

            tracking-[0.16em]

            text-primary

            shadow-sm

            backdrop-blur-md
          "
        >
          ← Drag horizontally →

          <span className="mx-2 text-muted-foreground">
            •
          </span>

          Click for details
        </div>
      )}

      {/* =====================================================
          3D CYLINDER
      ====================================================== */}

      <div
        ref={cylinderRef}
        className="
          absolute
          left-1/2
          top-1/2
          z-20
          h-0
          w-0
          will-change-transform
        "
        style={{
          transformStyle: 'preserve-3d',
          transform: `translate3d(0, 0, 0) rotateY(${rotationYRef.current}deg)`,
        }}
      >
        {/* ===================================================
            NETWORK
        ==================================================== */}

        <NeuralNetwork
          radius={cylinderRadius}
          height={size.height}
        />

        {/* ===================================================
            MEMBER CARDS
        ==================================================== */}

        {items.map(
          ({
            member,
            uniqueId,
            angle,
            y,
          }) => {
            const meta =
              roleMeta[
                member.role
              ] || {
                label: member.role,
                classes:
                  'bg-slate-100 text-slate-600 border-slate-200',
              };

            const normalizedName =
              (member.name || '')
                .trim()
                .toLowerCase();

            const isAnmol =
              normalizedName.includes(
                'anmol'
              ) ||
              normalizedName.includes(
                'ghogare'
              );

            const overridePhoto =
              isAnmol
                ? MEMBER_PHOTO_OVERRIDES[
                    'Anmol Ghogare'
                  ]
                : Object.entries(
                    MEMBER_PHOTO_OVERRIDES
                  ).find(
                    ([key]) =>
                      key.toLowerCase() ===
                      normalizedName
                  )?.[1];

            const rawPhoto =
              overridePhoto ||
              member.photo ||
              '';

            const currentUrl =
              getDriveUrls(
                rawPhoto
              )[0] || '';

            const initials =
              member.name
                .split(' ')
                .map(
                  (part) =>
                    part[0]
                )
                .filter(Boolean)
                .join('')
                .slice(0, 2)
                .toUpperCase();

            /*
             * Important:
             *
             * rotateY(angle)
             * translateZ(radius)
             *
             * creates the horizontal cylinder.
             */

            // activeHighlights array tracks active cards by their specific uniqueId
            const activeData = activeHighlights.find(hc => hc.uniqueId === uniqueId);
            const isActive = !!activeData;
            const cardGlowColor = activeData ? activeData.color : '99, 102, 241';
            const hasValidPhoto = currentUrl && !failedImages[uniqueId];
            const placement = getMemberPlacement(member);

            return (
              <div
                key={uniqueId}
                data-member-card="true"
                className={`
                  team-card
                  ${isActive ? 'team-card--active z-[60]' : 'z-auto'}
                `}
                style={{
                  width: `${cardWidth}px`,
                  height: `${cardHeight}px`,
                  marginLeft: `${-cardWidth / 2}px`,
                  marginTop: `${-cardHeight / 2}px`,
                  ['--spotlight-color' as any]: cardGlowColor,
                  ...(placement && !isActive
                    ? { borderColor: `color-mix(in srgb, ${placement.accent} 48%, transparent)` }
                    : {}),
                  transform: `
                    rotateY(${angle}deg)
                    translateZ(${cylinderRadius}px)
                    translateY(${y}px)
                    ${isActive ? 'scale(1.05)' : 'scale(1)'}
                  `,
                }}
                onClick={(event) => {
                  event.stopPropagation();

                  onSelectMember(
                    member
                  );
                }}
              >
                {/* =================================================
                    PHOTO
                ================================================== */}

                <div
                  className="
                    relative

                    mb-1.5

                    shrink-0

                    overflow-hidden

                    rounded-full

                    border
                    border-slate-200
                    dark:border-white/10

                    bg-slate-100
                    dark:bg-slate-800/80

                    ring-2
                    ring-indigo-500/15
                    dark:ring-indigo-400/20

                    ring-offset-1

                    ring-offset-white
                    dark:ring-offset-slate-900

                    shadow-sm
                  "
                  style={{
                    width:
                      `${Math.floor(
                        cardWidth *
                          0.40
                      )}px`,

                    height:
                      `${Math.floor(
                        cardWidth *
                          0.40
                      )}px`,
                  }}
                >
                  {hasValidPhoto ? (
                    <img
                      src={currentUrl}
                      alt={member.name}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      onError={() => {
                        setFailedImages((prev) => ({
                          ...prev,
                          [uniqueId]: true,
                        }));
                      }}
                      className={`
                        h-full
                        w-full
                        object-cover

                        ${
                          normalizedName.includes(
                            'bhagyashree'
                          )
                            ? 'object-center'
                            : 'object-top'
                        }
                      `}
                    />
                  ) : (
                    <div
                      className={`
                        flex
                        h-full
                        w-full

                        items-center
                        justify-center

                        font-bold
                        font-sans

                        ${placement ? 'text-white' : 'bg-gradient-to-br from-indigo-500/20 to-purple-500/25 text-indigo-600 dark:text-indigo-300'}
                      `}
                      style={{
                        ...(placement
                          ? {
                              background: `linear-gradient(135deg, ${placement.accent}, ${placement.accentSecondary})`,
                            }
                          : {}),
                        fontSize:
                          `${Math.max(
                            8,
                            cardWidth *
                              0.11
                          )}px`,
                      }}
                    >
                      {initials}
                    </div>
                  )}
                </div>

                {/* =================================================
                    NAME
                ================================================== */}

                <h4
                  className="
                    line-clamp-2

                    w-full

                    text-center

                    font-sans
                    font-bold

                    leading-tight

                    text-slate-800
                    dark:text-white
                    dark:drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]
                  "
                  style={{
                    fontSize:
                      `${Math.max(
                        7,
                        cardWidth *
                          0.085
                      )}px`,
                  }}
                >
                  {member.name}
                </h4>

                {/* =================================================
                    ROLE
                ================================================== */}

                <span
                  className={`
                    mt-1

                    max-w-full

                    truncate

                    rounded-full

                    border

                    px-1.5
                    py-0.5

                    text-center

                    font-bold

                    uppercase

                    tracking-wide

                    ${meta.classes}
                  `}
                  style={{
                    fontSize:
                      `${Math.max(
                        5.5,
                        cardWidth *
                          0.058
                      )}px`,
                  }}
                >
                  {meta.label}
                </span>
              </div>
            );
          }
        )}
      </div>



      {/* =====================================================
          CENTER LIGHT
      ====================================================== */}

      <div
        className="
          pointer-events-none

          absolute

          left-1/2
          top-1/2

          z-10

          -translate-x-1/2
          -translate-y-1/2

          rounded-full

          bg-indigo-200/10

          blur-3xl
        "
        style={{
          width:
            `${Math.min(
              size.width * 0.45,
              700
            )}px`,

          height:
            `${Math.min(
              size.height * 0.60,
              320
            )}px`,
        }}
      />
    </div>
  );
}
