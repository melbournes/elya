const enc = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

/** Horizontal scalloped lace trim (repeat-x). */
export const laceEdgeUri = enc(`
<svg xmlns='http://www.w3.org/2000/svg' width='64' height='34' viewBox='0 0 64 34' fill='none' stroke='#fff' stroke-width='1' stroke-linecap='round'>
  <path d='M0 1.5H64' opacity='.75'/>
  <path d='M0 5H64' stroke-dasharray='1.4 3.6' opacity='.55'/>
  <path d='M0 8A16 16 0 0 0 32 8A16 16 0 0 0 64 8'/>
  <path d='M8 8A8 8 0 0 0 24 8M40 8A8 8 0 0 0 56 8' opacity='.75'/>
  <circle cx='16' cy='19.5' r='2.6'/>
  <circle cx='48' cy='19.5' r='2.6'/>
  <circle cx='16' cy='19.5' r='.9' fill='#fff'/>
  <circle cx='48' cy='19.5' r='.9' fill='#fff'/>
  <circle cx='0' cy='8' r='1.5' fill='#fff'/>
  <circle cx='32' cy='8' r='1.5' fill='#fff'/>
  <circle cx='16' cy='27' r='1.5' fill='#fff'/>
  <circle cx='48' cy='27' r='1.5' fill='#fff'/>
  <path d='M16 24V25.5M48 24V25.5'/>
</svg>`);

const petals = (n: number, cy: number, rx: number, ry: number) =>
  Array.from({ length: n }, (_, i) => `<ellipse cx='0' cy='${cy}' rx='${rx}' ry='${ry}' transform='rotate(${(360 / n) * i})'/>`).join("");

/** Full-surface lace tile (used on the scratch canvas). */
export const laceFillUri = enc(`
<svg xmlns='http://www.w3.org/2000/svg' width='84' height='84' viewBox='0 0 56 56' fill='none' stroke='#fff' stroke-width='.8' stroke-linecap='round'>
  <path d='M28 0L56 28L28 56L0 28Z' opacity='.7'/>
  <path d='M28 6L50 28L28 50L6 28Z' opacity='.45' stroke-dasharray='1.2 2'/>
  <g transform='translate(28 28)'>
    ${petals(8, -7.5, 2.6, 5.8)}
    <circle r='2.1' fill='#fff'/>
    <circle r='13.5' stroke-dasharray='1 2.2' opacity='.8'/>
  </g>
  <g transform='translate(0 0)'>${petals(4, -3.2, 1.3, 2.6)}<circle r='1' fill='#fff'/></g>
  <g transform='translate(56 0)'>${petals(4, -3.2, 1.3, 2.6)}<circle r='1' fill='#fff'/></g>
  <g transform='translate(0 56)'>${petals(4, -3.2, 1.3, 2.6)}<circle r='1' fill='#fff'/></g>
  <g transform='translate(56 56)'>${petals(4, -3.2, 1.3, 2.6)}<circle r='1' fill='#fff'/></g>
  <circle cx='28' cy='0' r='1.4' fill='#fff'/><circle cx='28' cy='56' r='1.4' fill='#fff'/>
  <circle cx='0' cy='28' r='1.4' fill='#fff'/><circle cx='56' cy='28' r='1.4' fill='#fff'/>
  <path d='M14 14L19 19M42 14L37 19M14 42L19 37M42 42L37 37' opacity='.8'/>
</svg>`);

export const cssUrl = (u: string) => `url("${u}")`;

/** Fir tree silhouettes for the train landscape (repeat-x). */
export const firsUri = enc(`
<svg xmlns='http://www.w3.org/2000/svg' width='140' height='70' viewBox='0 0 140 70'>
  <g fill='#fff' fill-opacity='.14'>
    <path d='M25 6L38 30H31L43 52H34L46 70H4L16 52H7L19 30H12Z'/>
    <path d='M92 18L102 36H96L106 54H98L108 70H76L86 54H78L88 36H82Z'/>
  </g>
</svg>`);
