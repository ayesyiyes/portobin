import { useEffect, useRef } from 'react';
import { useScroll } from 'framer-motion';
import paperPlaneSvg from '../assets/figma/paper-plane.svg';
import arrowCurveRightSvg from '../assets/figma/arrow-curve-right.svg';
import arrowCurveLeftSvg from '../assets/figma/arrow-curve-left.svg';

/**
 * Single continuous SVG flight path (viewBox 0 0 1536 4314).
 * Both the visible dashed background line AND the paper-plane position/tangent
 * read directly from this exact same <path> element so the plane stays
 * mathematically locked on the line and always points strictly forward.
 */
const FLIGHT_PATH_D =
  'M 368 95 C 860 175, 1270 360, 1270 530 C 1270 720, 156 800, 156 1010 C 156 1230, 1250 1330, 1250 1550 C 1250 1770, 162 1875, 162 2085 C 162 2320, 1360 2410, 1360 2640 C 1360 2890, 185 2990, 185 3245 C 185 3495, 1225 3570, 1225 3775 C 1225 3975, 620 4095, 276 4245';

const VIEWBOX_W = 1536;
const VIEWBOX_H = 4314;

/**
 * Computes shortest angular difference in (-180, 180] so the plane never
 * spins backward or flips abruptly across the -180/+180 wrap boundary.
 */
function unwrapAngle(prev: number | null, next: number): number {
  if (prev === null) return next;
  const delta = ((((next - prev) % 360) + 540) % 360) - 180;
  return prev + delta;
}

export function FlightPathOverlay() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const planeRef = useRef<HTMLDivElement | null>(null);
  const lastAngleRef = useRef<number | null>(null);
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const syncPlaneToPath = (progress: number) => {
      const path = pathRef.current;
      const container = containerRef.current;
      const plane = planeRef.current;
      if (!path || !container || !plane) return;

      const total = path.getTotalLength();
      const clamped = Math.min(1, Math.max(0, progress));
      const dist = clamped * total;

      // Exact point on the drawn path + forward lookahead point along the same path
      const pt = path.getPointAtLength(dist);
      const aheadDist = Math.min(total, dist + 8);
      const behindDist = Math.max(0, dist - 8);
      const p1 = path.getPointAtLength(behindDist);
      const p2 = path.getPointAtLength(aheadDist);

      // Convert viewBox tangent into rendered screen pixel slope
      const rect = container.getBoundingClientRect();
      const scaleX = rect.width > 0 ? rect.width / VIEWBOX_W : 1;
      const scaleY = rect.height > 0 ? rect.height / VIEWBOX_H : 1;
      const dxPx = (p2.x - p1.x) * scaleX;
      const dyPx = (p2.y - p1.y) * scaleY;

      // paper-plane.svg nose points toward (-1, -1) = -135deg; +135deg aligns nose forward
      const rawAngle = (Math.atan2(dyPx, dxPx) * 180) / Math.PI + 135;
      const smoothAngle = unwrapAngle(lastAngleRef.current, rawAngle);
      lastAngleRef.current = smoothAngle;

      plane.style.left = `${(pt.x / VIEWBOX_W) * 100}%`;
      plane.style.top = `${(pt.y / VIEWBOX_H) * 100}%`;
      plane.style.transform = `translate(-50%, -50%) rotate(${smoothAngle.toFixed(2)}deg)`;
    };

    syncPlaneToPath(scrollYProgress.get());
    const unsubscribe = scrollYProgress.on('change', syncPlaneToPath);

    const handleResize = () => {
      syncPlaneToPath(scrollYProgress.get());
    };

    const resizeObserver = new ResizeObserver(handleResize);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    window.addEventListener('resize', handleResize);

    return () => {
      unsubscribe();
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, [scrollYProgress]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <div
        ref={containerRef}
        className="relative mx-auto h-full w-full max-w-[1536px]"
      >
        {/* Single continuous SVG path used for both visual trail and exact plane tracking */}
        <svg
          viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full opacity-75 lg:opacity-100"
        >
          <path
            ref={pathRef}
            d={FLIGHT_PATH_D}
            fill="none"
            stroke="#EC4899"
            strokeOpacity="0.42"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray="14 13"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Scroll-driven pink paper plane locked dead-center on the line, pointing strictly forward */}
        <div
          ref={planeRef}
          className="absolute will-change-transform"
          style={{
            left: `${(368 / VIEWBOX_W) * 100}%`,
            top: `${(95 / VIEWBOX_H) * 100}%`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <div className="flex h-8 w-8 items-center justify-center drop-shadow-[0_4px_12px_rgba(236,72,153,0.42)] sm:h-9 sm:w-9">
            <img src={paperPlaneSvg} alt="" className="h-6 w-6 select-none sm:h-7 sm:w-7" />
          </div>
        </div>

        {/* 4 Handwritten Caveat annotations matching Figma margins (visible on xl+ screens) */}
        <div className="hidden xl:block">
          <div
            className="absolute left-[4%] flex -rotate-3 items-center gap-2"
            style={{ top: '14.8%' }}
          >
            <span className="font-hand text-[17px] font-bold leading-6 text-[#ec4899] whitespace-nowrap">
              onto the work...
            </span>
            <img src={arrowCurveRightSvg} alt="" className="h-6 w-24" />
          </div>

          <div
            className="absolute right-[3%] flex rotate-2 items-center gap-2"
            style={{ top: '37.8%' }}
          >
            <img src={arrowCurveLeftSvg} alt="" className="h-6 w-24 rotate-180" />
            <span className="font-hand text-[17px] font-bold leading-6 text-[#ec4899] whitespace-nowrap">
              a little history...
            </span>
          </div>

          <div
            className="absolute left-[4%] flex -rotate-2 items-center gap-2"
            style={{ top: '64.6%' }}
          >
            <span className="font-hand text-[17px] font-bold leading-6 text-[#ec4899] whitespace-nowrap">
              meet the pilot...
            </span>
            <img src={arrowCurveRightSvg} alt="" className="h-6 w-24" />
          </div>

          <div
            className="absolute right-[3%] flex rotate-2 items-center gap-2"
            style={{ top: '87.5%' }}
          >
            <img src={arrowCurveLeftSvg} alt="" className="h-6 w-24 rotate-180" />
            <span className="font-hand text-[17px] font-bold leading-6 text-[#ec4899] whitespace-nowrap">
              saying hello...
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
