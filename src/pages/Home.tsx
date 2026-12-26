import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Score } from '../components/Score';
import { KindIcon, OppRow, TimingTag, usePageTitle } from '../components/ui';
import { EXAMPLE } from '../data/example';
import { DATA_CHECKED_ON, OPPORTUNITIES } from '../data/opportunities';
import { formatDay, timing } from '../lib/dates';
import { matchOpportunity, profileReady, rank, skillGaps } from '../lib/match';
import { TYPES, type Opportunity, type OppType } from '../lib/types';
import { useStore } from '../store';

const closesFirst = (a: Opportunity, b: Opportunity) => (a.deadline ?? '9').localeCompare(b.deadline ?? '9');

const ABOUT: Record<OppType, string> = {
  Internship: 'Work with a company',
  Research: 'Work with a professor',
  Hackathon: 'Build with a team',
  Competition: 'Solve and win',
  Scholarship: 'Money for your studies',
  Programme: 'Mentors, courses and tools',
};

export function Home() {
  const { data, opportunities, matches, find, update, notify } = useStore();
  usePageTitle('Home');
  const open = opportunities.filter((opp) => timing(opp).state !== 'closed');
  const ready = profileReady(data.profile);

  if (!ready && data.tracked.length === 0) {
    const next = open.filter((opp) => opp.deadline).sort(closesFirst).slice(0, 5);
    const sample = open.find((opp) => opp.id === 'cern-openlab-2027') ?? OPPORTUNITIES.find((opp) => opp.id === 'kaggle')!;
    const match = matchOpportunity(EXAMPLE, sample);
    const tryExample = () => {
      const before = data.profile;
      update((d) => ({ ...d, profile: EXAMPLE }));
      notify('You are looking at an example student.', () => update((d) => ({ ...d, profile: before })));
      window.scrollTo(0, 0);
    };
    return (
      <div className="page">
        <section className="hero">
          <div>
            <h1>Find the opportunities that fit you, and apply on time.</h1>
            <p>
              Internships, research, hackathons and scholarships for students in India. Tell us your skills to see how well each one
              fits, what to learn next and what closes first.
            </p>
            <div className="row">
              <Link className="btn primary big" to="/profile">
                Set up my profile <ArrowRight size={18} aria-hidden />
              </Link>
              <Link className="btn big" to="/explore">
                Browse all {open.length}
              </Link>
            </div>
            <p className="muted small">Free, with no account. Your details stay in your browser.</p>
          </div>
          <section className="board" aria-labelledby="closing">
            <h2 id="closing">Closing next</h2>
            <ul>
              {next.map((opp) => (
                <li key={opp.id}>
                  <Link to={`/opportunity/${opp.id}`}>{opp.title}</Link>
                  <TimingTag opp={opp} />
                </li>
              ))}
            </ul>
            <p className="muted small">Details checked on {formatDay(DATA_CHECKED_ON)}</p>
          </section>
        </section>

        <section className="browse" aria-labelledby="browse">
          <h2 id="browse">What are you looking for?</h2>
          <ul>
            {TYPES.map((type) => (
              <li key={type}>
                <Link to={`/explore?type=${type}`}>
                  <KindIcon type={type} />
                  <span>
                    <strong>{type === 'Research' ? type : `${type}s`}</strong>
                    <small>{ABOUT[type]}</small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="example" aria-labelledby="example">
          <div>
            <h2 id="example">You see why it fits, not only a number</h2>
            <p>
              This is the result of an invented third year student who knows {EXAMPLE.skills.slice(0, 3).join(', ')} and more. Every point comes from a rule that
              you can read in <Link to="/guide">How it works</Link>.
            </p>
            <button className="btn" onClick={tryExample}>
              Try the site as this student
            </button>
          </div>
          <div className="panel">
            <h3>{sample.title}</h3>
            <Score match={match} />
            <ul className="reasons">
              {match.reasons.slice(0, 2).map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
            <p className="muted small">Still to learn: {match.missing.join(', ')}</p>
          </div>
        </section>
      </div>
    );
  }

  const best = open
    .filter((opp) => !data.tracked.some((t) => t.oppId === opp.id) && matches.get(opp.id)?.yearFits !== false)
    .sort((a, b) => rank(matches.get(b.id)!) - rank(matches.get(a.id)!))
    .slice(0, 5);
  const active = data.tracked
    .filter((t) => t.stage === 'Saved' || t.stage === 'Preparing')
    .map((t) => ({ t, opp: find(t.oppId) }))
    .filter((x): x is { t: (typeof data.tracked)[number]; opp: Opportunity } => x.opp !== undefined && timing(x.opp).state !== 'closed')
    .sort((a, b) => closesFirst(a.opp, b.opp))
    .slice(0, 5);
  const gap = ready ? skillGaps(data.profile, open).find((g) => !data.learning.includes(g.skill)) : undefined;
  const count = (stages: string[]) => data.tracked.filter((t) => stages.includes(t.stage)).length;

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>{data.profile.name ? `Hello, ${data.profile.name.split(' ')[0]}` : 'Your next steps'}</h1>
          <p>
            {count(['Saved', 'Preparing'])} in preparation, {count(['Applied'])} applied, {count(['Interview'])} at interview.
          </p>
        </div>
      </header>

      {data.profile.name === EXAMPLE.name && (
        <p className="callout">
          This is an example student. <Link to="/profile">Enter your own details</Link> when you are ready.
        </p>
      )}
      {!ready && (
        <p className="callout">
          Add your skills to see match scores. <Link to="/profile">Set up my profile</Link>
        </p>
      )}

      <div className="split">
        <section aria-labelledby="best">
          <div className="section-head">
            <h2 id="best">Best for you now</h2>
            <Link to="/explore">See all</Link>
          </div>
          <ul className="opps">
            {best.map((opp) => (
              <OppRow key={opp.id} opp={opp} />
            ))}
          </ul>
        </section>

        <div className="stack">
          <section className="panel" aria-labelledby="todo">
            <h2 id="todo">To finish next</h2>
            {active.length === 0 ? (
              <p className="muted">Save an opportunity and its next step appears here.</p>
            ) : (
              <ul className="todo">
                {active.map(({ t, opp }) => {
                  const task = t.tasks.find((x) => !x.done);
                  return (
                    <li key={opp.id}>
                      <Link to={`/opportunity/${opp.id}`}>{opp.title}</Link>
                      <span>{task ? task.text : 'Every step is done. Apply, then move it to Applied.'}</span>
                      <TimingTag opp={opp} />
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
          {gap && (
            <section className="panel" aria-labelledby="learn">
              <h2 id="learn">Most useful skill to learn</h2>
              <p>
                <strong>{gap.skill}</strong> is asked for by {gap.count} open {gap.count === 1 ? 'opportunity' : 'opportunities'} that you may apply to.
              </p>
              <Link to="/skills">Open my skill plan</Link>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
