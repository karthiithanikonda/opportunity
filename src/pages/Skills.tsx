import { Check, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Empty, PageHead, usePageTitle } from '../components/ui';
import { resourcesFor } from '../data/learning';
import { timing } from '../lib/dates';
import { list, profileReady, skillGaps } from '../lib/match';
import { uniqueSkills } from '../lib/skills';
import { useStore } from '../store';

export function Skills() {
  const { data, opportunities, update, notify } = useStore();
  const [scope, setScope] = useState<'saved' | 'all'>(data.tracked.length ? 'saved' : 'all');
  const [more, setMore] = useState(false);
  usePageTitle('Skills');

  if (!profileReady(data.profile)) {
    return (
      <div className="page">
        <PageHead title="Skill plan" />
        <Empty title="Add your skills first" action={<Link className="btn primary" to="/profile">Set up my profile</Link>}>
          We compare your skills with what the opportunities ask for and show what to learn next.
        </Empty>
      </div>
    );
  }

  const pool = opportunities.filter((opp) => timing(opp).state !== 'closed' && (scope === 'all' || data.tracked.some((t) => t.oppId === opp.id)));
  const gaps = skillGaps(data.profile, pool);
  const top = gaps[0]?.count ?? 1;
  const shown = more ? gaps : gaps.slice(0, 8);

  const learned = (skill: string) => {
    const before = data.learning;
    update((d) => ({
      ...d,
      learning: d.learning.filter((s) => s !== skill),
      profile: { ...d.profile, skills: uniqueSkills([...d.profile.skills, skill]) },
    }));
    notify(`${skill} is now in your profile.`, () =>
      update((d) => ({ ...d, learning: before, profile: { ...d.profile, skills: d.profile.skills.filter((s) => s !== skill) } })),
    );
  };
  const toggle = (skill: string) =>
    update((d) => ({ ...d, learning: d.learning.includes(skill) ? d.learning.filter((s) => s !== skill) : [...d.learning, skill] }));

  return (
    <div className="page">
      <PageHead title="Skill plan">The skills you do not have yet. The ones that help with the most opportunities come first.</PageHead>
      <div className="chips" role="group" aria-label="Compare with">
        <button aria-pressed={scope === 'saved'} onClick={() => setScope('saved')}>
          My tracker
        </button>
        <button aria-pressed={scope === 'all'} onClick={() => setScope('all')}>
          All opportunities
        </button>
      </div>

      {gaps.length === 0 ? (
        <Empty title="No missing skills here">
          {scope === 'saved' ? 'You have the skills for everything in your tracker, or nothing is saved yet. Compare with all opportunities to see more.' : 'You have every skill that the open opportunities ask for.'}
        </Empty>
      ) : (
        <ul className="gaps">
          {shown.map((gap) => (
            <li key={gap.skill}>
              <div className="gap-top">
                <h2>{gap.skill}</h2>
                <span className="bar" aria-hidden title={`${gap.skill}: ${gap.count}`}>
                  <span style={{ width: `${(gap.count / top) * 100}%` }} />
                </span>
                <span className="num">
                  {gap.count} {gap.count === 1 ? 'opportunity' : 'opportunities'}
                </span>
              </div>
              <p className="muted small">
                Asked for by {list(gap.opportunities.slice(0, 3).map((opp) => opp.title))}
                {gap.count > 3 && ` and ${gap.count - 3} more`}
              </p>
              <div className="row">
                {resourcesFor(gap.skill).map((resource) => (
                  <a key={resource.url} href={resource.url} target="_blank" rel="noreferrer">
                    {resource.name} <ExternalLink size={13} aria-hidden />
                  </a>
                ))}
              </div>
              <div className="row">
                <button className="btn" aria-pressed={data.learning.includes(gap.skill)} aria-label={`Learning ${gap.skill}`} onClick={() => toggle(gap.skill)}>
                  {data.learning.includes(gap.skill) ? 'Learning now' : 'Start learning'}
                </button>
                <button className="btn" aria-label={`I know ${gap.skill} now`} onClick={() => learned(gap.skill)}>
                  <Check size={16} aria-hidden /> I know this now
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {gaps.length > 8 && (
        <button className="btn" onClick={() => setMore(!more)}>
          {more ? 'Show fewer' : `Show all ${gaps.length}`}
        </button>
      )}
    </div>
  );
}
