import { WEIGHTS, type Match, type Part } from '../lib/match';

const PART_NAMES: Record<Part, string> = { skills: 'Skills', field: 'Field', projects: 'Projects', interests: 'Interests' };

export function Score({ match }: { match: Match }) {
  const { parts } = match;
  if (match.score === null || !parts) return null;
  return (
    <>
      <p className="score">
        <strong>{match.score}%</strong> match
      </p>
      <ul className="bars">
        {(Object.keys(WEIGHTS) as Part[]).map((part) => (
          <li key={part}>
            <span>{PART_NAMES[part]}</span>
            <span className="bar" aria-hidden>
              <span style={{ width: `${parts[part] * 100}%` }} />
            </span>
            <span className="num">
              {Math.round(parts[part] * WEIGHTS[part])} of {WEIGHTS[part]}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
