/**
 * One session seen from above: five students, the patient (square), the
 * psychiatrist (ring). Where everybody goes in each of the six steps stands in
 * styles/home.ts under [data-step]; without a script everybody keeps the first
 * place. Decoration: the words beside it say the same.
 */
const FIVE = [[44, 176], [88, 84], [180, 46], [272, 84], [316, 176]] as const;

export const Seats = () => (
  <svg className="h-seats" viewBox="14 18 332 262" aria-hidden="true">
    <circle className="t-floor" cx="180" cy="150" r="190" />
    <path className="t-ask" d="M127 150 153 174M180 138V174" />
    <path className="t-ask2" d="M180 138V174M234 158 208 178" />
    <g className="t-sheet"><path d="M164 92h32v42h-32z" /><path className="t-lines" d="M170 103h20M170 112h20M170 121h12" /></g>
    <g className="t-patient"><rect x="158" y="178" width="44" height="44" rx="4" /><rect className="t-lit" x="158" y="178" width="44" height="44" rx="4" /><text x="180" y="244">Patient</text></g>
    <g className="t-doctor"><circle cx="246" cy="222" r="19" /><circle className="t-lit" cx="246" cy="222" r="19" /><text x="246" y="264">Psychiatrist</text></g>
    {FIVE.map(([x, y], i) => (
      <g key={x} className={`t-one t-${i + 1}`}>
        <circle cx={x} cy={y} r="24" />
        <circle className="t-lit" cx={x} cy={y} r="24" />
        <path className="t-page" d={`M${x - 14} ${y + 34}h28`} />
        {i === 1 ? <text x={x} y={y + 5}>You</text> : null}
      </g>
    ))}
  </svg>
);
