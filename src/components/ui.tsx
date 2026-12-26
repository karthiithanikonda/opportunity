import { Bookmark, BookmarkCheck, BookOpen, Briefcase, CalendarClock, ChevronRight, Code, FlaskConical, GraduationCap, MapPin, Trophy, X } from 'lucide-react';
import { useEffect, useId, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { timing } from '../lib/dates';
import type { Match } from '../lib/match';
import type { Opportunity, OppType } from '../lib/types';
import { useStore } from '../store';

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · OpportUnity`;
  }, [title]);
}

export function PageHead({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <header className="page-head">
      <div>
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
      {action}
    </header>
  );
}

const KIND_ICONS: Record<OppType, typeof Briefcase> = {
  Internship: Briefcase,
  Research: FlaskConical,
  Hackathon: Code,
  Competition: Trophy,
  Scholarship: GraduationCap,
  Programme: BookOpen,
};

export function KindIcon({ type }: { type: OppType }) {
  const Icon = KIND_ICONS[type];
  return (
    <span className={`kind ${type}`} aria-hidden>
      <Icon size={21} />
    </span>
  );
}

export function TimingTag({ opp }: { opp: Opportunity }) {
  const { state, label } = timing(opp);
  return (
    <span className={`timing ${state}`}>
      <CalendarClock size={15} aria-hidden />
      {label}
    </span>
  );
}

export function MatchBadge({ match }: { match: Match }) {
  if (match.score === null) return null;
  const level = match.score >= 65 ? 'high' : match.score >= 35 ? 'mid' : 'low';
  return (
    <span className={`match ${level}`}>
      <strong>{match.score}%</strong> match
    </span>
  );
}

export function OppRow({ opp }: { opp: Opportunity }) {
  const { matches, trackedFor, track, untrack } = useStore();
  const match = matches.get(opp.id);
  const tracked = trackedFor(opp.id);
  return (
    <li className="opp">
      <KindIcon type={opp.type} />
      <div className="opp-main">
        <p className="opp-type">
          {opp.type}
          {tracked && <span className="stage-tag">{tracked.stage}</span>}
          {opp.source === 'own' && <span className="stage-tag">Added by you</span>}
        </p>
        <h3>
          <Link to={`/opportunity/${opp.id}`}>{opp.title}</Link>
        </h3>
        <p className="muted">{opp.organiser || 'Organiser not given'}</p>
        <p className="opp-facts">
          <TimingTag opp={opp} />
          <span>
            <MapPin size={15} aria-hidden /> {opp.location || 'Place not given'}
          </span>
        </p>
        {match?.yearFits === false && <p className="warn-line">Not open to your year of study</p>}
        {opp.onlyFor && <p className="note-line">Only for: {opp.onlyFor}</p>}
      </div>
      <div className="opp-side">
        {match && <MatchBadge match={match} />}
        {match && match.score !== null && match.missing.length > 0 && (
          <span className="muted small">
            {match.missing.length} skill{match.missing.length === 1 ? '' : 's'} to learn
          </span>
        )}
        <ChevronRight className="chev" size={20} aria-hidden />
      </div>
      <button
        className="icon-btn save"
        aria-pressed={!!tracked}
        aria-label={`Save ${opp.title}`}
        // Later stages hold work, so this button does not remove them.
        disabled={!!tracked && tracked.stage !== 'Saved'}
        onClick={() => (tracked ? untrack(opp.id) : track(opp))}
      >
        {tracked ? <BookmarkCheck size={21} aria-hidden /> : <Bookmark size={21} aria-hidden />}
      </button>
    </li>
  );
}

export function Empty({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <h2>{title}</h2>
      <p>{children}</p>
      {action}
    </div>
  );
}

export function SkillTags({ skills, kind }: { skills: string[]; kind?: 'have' | 'need' }) {
  return (
    <ul className="tags">
      {skills.map((skill) => (
        <li key={skill} className={kind}>
          {skill}
        </li>
      ))}
    </ul>
  );
}

export function TagInput(props: {
  label: string;
  hint?: string;
  value: string[];
  suggestions?: string[];
  onAdd: (items: string[]) => void;
  onRemove: (item: string) => void;
}) {
  const id = useId();
  const [draft, setDraft] = useState('');
  const add = () => {
    const items = draft.split(',').map((item) => item.trim()).filter(Boolean);
    if (items.length) props.onAdd(items);
    setDraft('');
  };
  return (
    <div className="field">
      <label htmlFor={id}>{props.label}</label>
      {props.hint && <p className="hint" id={`${id}-hint`}>{props.hint}</p>}
      <div className="tag-entry">
        <input
          id={id}
          value={draft}
          list={props.suggestions ? `${id}-list` : undefined}
          aria-describedby={props.hint ? `${id}-hint` : undefined}
          autoComplete="off"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
              event.preventDefault();
              add();
            }
          }}
        />
        <button type="button" className="btn" onClick={add}>
          Add
        </button>
      </div>
      {props.suggestions && (
        <datalist id={`${id}-list`}>
          {props.suggestions.filter((item) => !props.value.includes(item)).map((item) => (
            <option key={item} value={item} />
          ))}
        </datalist>
      )}
      {props.value.length > 0 && (
        <ul className="tags">
          {props.value.map((item) => (
            <li key={item}>
              {item}
              <button type="button" aria-label={`Remove ${item}`} onClick={() => props.onRemove(item)}>
                <X size={14} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
