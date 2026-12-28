// Phone tutor — Angela López Mendoza · XAIHT
// The moon fills as the person advances: dark at the start, full when it is done.
export default function TutorMoon({ lit, size = 24 }: { lit: number; size?: number }) {
  const part = Math.min(1, Math.max(0, lit));
  const r = 46;
  const edge = r * Math.abs(1 - 2 * part);
  const path = `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${edge} ${r} 0 0 ${part < 0.5 ? 0 : 1} 0 ${-r}Z`;
  return <svg className="tutor-moon" width={size} height={size} viewBox="-50 -50 100 100" aria-hidden="true">
    <circle r={r} fill="#26231c" stroke="#5d5136" strokeWidth="2" />
    {part > 0 && <path d={path} fill="#ffd84d" />}
    <g fill="#000" opacity=".12"><circle cx="-14" cy="-12" r="9" /><circle cx="16" cy="10" r="12" /><circle cx="-8" cy="22" r="6" /></g>
  </svg>;
}
