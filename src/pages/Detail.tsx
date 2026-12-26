import { ArrowLeft, Bookmark, CalendarPlus, ExternalLink, MapPin, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Empty, SkillTags, TimingTag, usePageTitle } from '../components/ui';
import { TaskList } from '../components/TaskList';
import { download, googleCalendarUrl, toIcs } from '../lib/calendar';
import { formatDay, timing } from '../lib/dates';
import { profileReady, WEIGHTS, type Part } from '../lib/match';
import { STAGES, YEARS, type Stage } from '../lib/types';
import { useStore } from '../store';

const PART_NAMES: Record<Part, string> = { skills: 'Skills', field: 'Field', projects: 'Projects', interests: 'Interests' };

export function Detail() {
  const { id = '' } = useParams();
  const { data, find, matches, trackedFor, track, editTracked, untrack, update, notify } = useStore();
  const navigate = useNavigate();
  const opp = find(id);
  usePageTitle(opp?.title ?? 'Not found');

  if (!opp) {
    return (
      <div className="page">
        <Empty title="This opportunity is not here" action={<Link className="btn primary" to="/explore">See all opportunities</Link>}>
          It may have been removed, or it was added in another browser.
        </Empty>
      </div>
    );
  }

  const match = matches.get(opp.id)!;
  const tracked = trackedFor(opp.id);
  const { state } = timing(opp);

  const remove = () => {
    const entry = trackedFor(opp.id);
    update((d) => ({ ...d, own: d.own.filter((o) => o.id !== opp.id), tracked: d.tracked.filter((t) => t.oppId !== opp.id) }));
    notify(`${opp.title} was deleted.`, () => update((d) => ({ ...d, own: [opp, ...d.own], tracked: entry ? [...d.tracked, entry] : d.tracked })));
    navigate('/explore');
  };

  return (
    <div className="page">
      <Link className="back" to="/explore">
        <ArrowLeft size={16} aria-hidden /> All opportunities
      </Link>
      <header className="detail-head">
        <p className="opp-type">{opp.type}</p>
        <h1>{opp.title}</h1>
        <p className="muted">{opp.organiser}</p>
        <p className="opp-facts">
          <TimingTag opp={opp} />
          <span>
            <MapPin size={15} aria-hidden /> {opp.location || 'Place not given'}
          </span>
        </p>
        <div className="row">
          <a className="btn primary" href={opp.url} target="_blank" rel="noreferrer">
            Open the official page <ExternalLink size={16} aria-hidden />
          </a>
          {!tracked && (
            <button className="btn" onClick={() => track(opp)}>
              <Bookmark size={16} aria-hidden /> Save to tracker
            </button>
          )}
          {opp.deadline && state !== 'closed' && (
            <>
              <a className="btn" href={googleCalendarUrl(opp)} target="_blank" rel="noreferrer">
                <CalendarPlus size={16} aria-hidden /> Google Calendar
              </a>
              <button className="btn" onClick={() => download(`${opp.id}.ics`, toIcs([opp]), 'text/calendar')}>
                Calendar file
              </button>
            </>
          )}
        </div>
      </header>

      <div className="split">
        <div className="stack">
          <section>
            <h2>About</h2>
            <p>{opp.summary || 'No description was added.'}</p>
            <dl className="facts">
              {opp.reward && (
                <div>
                  <dt>You get</dt>
                  <dd>{opp.reward}</dd>
                </div>
              )}
              <div>
                <dt>Who can apply</dt>
                <dd>
                  {opp.eligibility || 'Read the official page.'}
                  {match.yearFits === false && (
                    <strong className="warn-line">
                      Your profile says {YEARS.find((y) => y.value === data.profile.year)?.label}, which does not fit.
                    </strong>
                  )}
                </dd>
              </div>
              <div>
                <dt>Dates</dt>
                <dd>
                  {opp.opens && <>Opens {formatDay(opp.opens)}. </>}
                  {opp.deadline && <>Last day {formatDay(opp.deadline)}. </>}
                  {opp.dateNote}
                  {!opp.deadline && !opp.dateNote && 'No date was added.'}
                </dd>
              </div>
            </dl>
            {opp.source === 'listing' && (
              <p className="callout">Some of these details come from another website. Confirm the date and the rules on the official page before you apply.</p>
            )}
            {opp.source === 'official' && opp.checkedOn && <p className="muted small">Checked on {formatDay(opp.checkedOn)}. Dates can change, so confirm them on the official page.</p>}
            {opp.source === 'portal' && <p className="muted small">This is a general description. Read the current rules on the official page.</p>}
            {opp.source === 'own' && (
              <button className="btn danger" onClick={remove}>
                <Trash2 size={16} aria-hidden /> Delete this opportunity
              </button>
            )}
          </section>

          {tracked && (
            <section className="panel">
              <h2>My application</h2>
              <div className="field">
                <label htmlFor="stage">Stage</label>
                <select id="stage" value={tracked.stage} onChange={(event) => track(opp, event.target.value as Stage)}>
                  {STAGES.map((stage) => (
                    <option key={stage}>{stage}</option>
                  ))}
                </select>
              </div>
              {tracked.stage === 'Result' && (
                <div className="field">
                  <label htmlFor="outcome">Outcome</label>
                  <select
                    id="outcome"
                    value={tracked.outcome ?? ''}
                    onChange={(event) => editTracked(opp.id, { outcome: event.target.value === 'accepted' || event.target.value === 'rejected' ? event.target.value : undefined })}
                  >
                    <option value="">Waiting</option>
                    <option value="accepted">Accepted</option>
                    <option value="rejected">Not selected</option>
                  </select>
                </div>
              )}
              <TaskList tracked={tracked} />
              <div className="field">
                <label htmlFor="notes">Notes</label>
                <textarea id="notes" rows={4} value={tracked.notes} onChange={(event) => editTracked(opp.id, { notes: event.target.value })} />
              </div>
              <button className="btn danger" onClick={() => untrack(opp.id)}>
                Remove from tracker
              </button>
            </section>
          )}
        </div>

        <section className="panel" aria-labelledby="fit">
          <h2 id="fit">How it fits you</h2>
          {match.score === null || !match.parts ? (
            opp.skills.length === 0 ? (
              <p>It asks for no particular skills, so there is no match score. Check if you meet the rules.</p>
            ) : profileReady(data.profile) ? null : (
              <>
                <p>Add your skills to see your score.</p>
                <Link className="btn primary" to="/profile">
                  Set up my profile
                </Link>
              </>
            )
          ) : (
            <>
              <p className="score">
                <strong>{match.score}%</strong> match
              </p>
              <ul className="bars">
                {(Object.keys(WEIGHTS) as Part[]).map((part) => {
                  const points = Math.round(match.parts![part] * WEIGHTS[part]);
                  return (
                    <li key={part}>
                      <span>{PART_NAMES[part]}</span>
                      <span className="bar" aria-hidden>
                        <span style={{ width: `${match.parts![part] * 100}%` }} />
                      </span>
                      <span className="num">
                        {points} of {WEIGHTS[part]}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          {match.reasons.length > 0 && (
            <ul className="reasons">
              {match.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          )}
          {match.have.length > 0 && (
            <>
              <h3>You have</h3>
              <SkillTags skills={match.have} kind="have" />
            </>
          )}
          {opp.skills.length > 0 && match.missing.length > 0 && (
            <>
              <h3>{profileReady(data.profile) ? 'To learn' : 'Useful skills'}</h3>
              <SkillTags skills={match.missing} kind="need" />
              {profileReady(data.profile) && <Link to="/skills">Find free courses in my skill plan</Link>}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
