/**
 * SVG filters for the liquid glass. Chromium can use them inside backdrop-filter:
 * they bend whatever is behind a glass surface like a thick lens, stretching and
 * magnifying it near the rim while the centre stays clear. The map is a small PNG
 * (red = sideways push, green = vertical push, strongest at the edges) stretched
 * over each element. Other browsers ignore it and keep the frosted CSS glass.
 */
const map =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAIAAABMXPacAAABKUlEQVR42u3dSwoCMRBF0VJcuMtOpz/loGmoHQSscwni1HeI07wyvyNiRGzlzHL2co5yznKu5+TzmfEnZfmS5Tfep45Qx6mj1THryPfmnxihhQFYDrAZAQAAAWgLMI0AAIAAtAXYjQAAgAC0BTiMAACAALQFOI0AAIAAtAW4jAAAgNYBpBHcADdAAJr2NgEAAAIAQAAACAAAAQAgAAAEAIAAABAAAAIAQAAACAAAAQAgAAAEAIAAABAAAAIAQAAACAAAAQAgAAAEAIAAABAAAAIAQAAACAAAAQAgAAAEAIAAAACgpXnCxA0AIH9BALQMwEt6boAbIAAAtAjAm/IAAAhAX4DDCAAACEBbgN0IAAAIQFuAaQQAAASgLcBmBAAABKAtwDCCG9C4H4/Qd/i8YF3LAAAAAElFTkSuQmCC';
/** Same idea for wide bars: bends along the top and bottom rims, not at the ends. */
const barMap =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAAjklEQVR42u3awQ3CQAwEQIMoPD1HhCgELjVEfpxWGncw8m93H8tYKvletVY44A0A0ANs6YBPOmAHAOgBDgCAHuBMB3zTAT+AyYA/wGTAyAY8qwAAAAAAAAAAAAAAAAAAAAAA7p9cyAfaAOHubICCYzYgviOLbykV3QBNgLkNQBMQv5mLXy0avgI0AeHr9QtalSjOu0yv0wAAAABJRU5ErkJggg==';

function Lens({ id, scale, href = map }: { id: string; scale: number; href?: string }) {
  return (
    <filter
      id={id}
      primitiveUnits="objectBoundingBox"
      x="0"
      y="0"
      width="1"
      height="1"
      colorInterpolationFilters="sRGB"
    >
      <feImage href={href} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="map" />
      <feDisplacementMap in="SourceGraphic" in2="map" scale={scale} xChannelSelector="R" yChannelSelector="G" />
    </filter>
  );
}

export default function LiquidFilter() {
  return (
    <svg aria-hidden width="0" height="0" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>
      <defs>
        <Lens id="lens" scale={0.12} />
        <Lens id="lens-bar" scale={0.5} href={barMap} />
        <Lens id="lens-soft" scale={0.04} />
        <Lens id="lens-text" scale={0.035} />
      </defs>
    </svg>
  );
}
