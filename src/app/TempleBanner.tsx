/** A sloping tiled roof, wider at the eaves, as on Kerala temples. */
const Roof = ({ y, top, eaves, height }: Record<'y' | 'top' | 'eaves' | 'height', number>) => (
  <>
    <path
      d={`M${-top} ${y} H${top} Q${top + 8} ${y + height * 0.7} ${eaves} ${y + height} H${-eaves} Q${-top - 8} ${y + height * 0.7} ${-top} ${y}Z`}
      className="fill-orange-950"
    />
    <path d={`M${-eaves} ${y + height} H${eaves}`} className="stroke-amber-400" strokeWidth="3" />
  </>
);

const Finial = ({ x = 0, y }: { x?: number; y: number }) => (
  <path
    d={`M${x} ${y - 15} L${x + 2} ${y - 8} Q${x + 6} ${y - 4} ${x + 3} ${y} H${x - 3} Q${x - 6} ${y - 4} ${x - 2} ${y - 8}Z`}
    className="fill-amber-300"
  />
);

const Hall = ({ x }: { x: number }) => (
  <g transform={`translate(${x})`}>
    <rect x="-62" y="112" width="124" height="38" className="fill-amber-100" />
    {[-44, -16, 12, 40].map((left) => (
      <path key={left} d={`M${left - 6} 150 V126 Q${left + 2} 116 ${left + 10} 126 V150Z`} className="fill-orange-900" />
    ))}
    <Roof y={82} top={40} eaves={76} height={32} />
    <Finial x={-30} y={82} />
    <Finial x={30} y={82} />
  </g>
);

const LampTower = ({ x }: { x: number }) => (
  <g transform={`translate(${x})`}>
    <path d="M-3 150 V72 H3 V150Z" className="fill-amber-500" />
    {[80, 96, 112, 128].map((y, tier) => (
      <g key={y}>
        <path d={`M${-9 - tier * 3} ${y} H${9 + tier * 3} L${5 + tier * 2} ${y + 5} H${-5 - tier * 2}Z`} className="fill-amber-500" />
        {[-1, 0, 1].map((side) => (
          <circle key={side} cx={side * (7 + tier * 3)} cy={y - 3} r="2.2" className="fill-yellow-200" />
        ))}
      </g>
    ))}
    <path d="M0 58 Q6 67 0 72 Q-6 67 0 58Z" className="fill-yellow-200" />
  </g>
);

const Palm = ({ x, height }: { x: number; height: number }) => (
  <g transform={`translate(${x} ${150 - height})`} fill="none" strokeLinecap="round" className="stroke-orange-950">
    <path d={`M0 0 Q9 ${height / 2} 3 ${height}`} strokeWidth="5" />
    <path d="M0 0 Q-16 -16 -36 2 M0 0 Q-20 -4 -30 20 M0 0 Q-6 -22 -20 -24 M0 0 Q16 -16 36 2 M0 0 Q20 -4 30 20 M0 0 Q6 -22 20 -24" strokeWidth="4" />
  </g>
);

/** Decoration for the header: a temple in the Kerala style, not a particular one. */
const TempleBanner = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0">
    <svg viewBox="0 0 900 150" className="relative left-1/2 h-28 w-[42rem] max-w-none -translate-x-1/2 sm:h-32 sm:w-[48rem]">
      <circle cx="450" cy="95" r="95" className="fill-amber-500/25" />
      {[[40, 100], [105, 74], [795, 78], [860, 104]].map(([x = 0, height = 0]) => (
        <Palm key={x} x={x} height={height} />
      ))}
      <LampTower x={185} />
      <LampTower x={715} />
      <Hall x={290} />
      <Hall x={610} />
      <g transform="translate(450)">
        <rect x="-70" y="108" width="140" height="42" className="fill-amber-100" />
        <path d="M-15 150 V122 Q0 108 15 122 V150Z" className="fill-orange-950" />
        <circle cy="136" r="5" className="fill-yellow-300" />
        {[-54, -32, 32, 54].map((x) => (
          <rect key={x} x={x - 3} y="112" width="6" height="38" className="fill-orange-800" />
        ))}
        <Roof y={76} top={52} eaves={92} height={34} />
        <rect x="-44" y="62" width="88" height="14" className="fill-amber-100" />
        <Roof y={20} top={14} eaves={62} height={43} />
        {/* The carved gable at the front of the roof. */}
        <path d="M0 26 L20 56 H-20Z" className="fill-amber-500" />
        <path d="M0 36 L10 52 H-10Z" className="fill-orange-950" />
        <Finial y={20} />
      </g>
    </svg>
    {/* The ground. The first card on the page overlaps it. */}
    <div className="h-10 bg-orange-950" />
  </div>
);

export default TempleBanner;
