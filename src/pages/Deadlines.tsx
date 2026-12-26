import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Empty, PageHead, TimingTag, usePageTitle } from '../components/ui';
import { download, toIcs } from '../lib/calendar';
import { formatDay, timing, toDay } from '../lib/dates';
import { useStore } from '../store';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function Deadlines() {
  const { data, opportunities } = useStore();
  usePageTitle('Deadlines');
  const [onlySaved, setOnlySaved] = useState(data.tracked.length > 0);
  const today = new Date();
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));

  const dated = opportunities
    .filter((opp) => opp.deadline && (!onlySaved || data.tracked.some((t) => t.oppId === opp.id)))
    .sort((a, b) => a.deadline!.localeCompare(b.deadline!));
  const coming = dated.filter((opp) => timing(opp).state !== 'closed');

  const blanks = (month.getDay() + 6) % 7;
  const length = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const move = (step: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + step, 1));
  const title = month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  return (
    <div className="page">
      <PageHead
        title="Deadlines"
        action={
          coming.length > 0 && (
            <button className="btn" onClick={() => download('opportunity-deadlines.ics', toIcs(coming), 'text/calendar')}>
              <Download size={16} aria-hidden /> Add {coming.length === 1 ? 'it' : `all ${coming.length}`} to my calendar
            </button>
          )
        }
      >
        The calendar file works with Google Calendar, Outlook and Apple Calendar, and reminds you 7 days and 1 day before.
      </PageHead>

      <div className="chips" role="group" aria-label="Which deadlines">
        <button aria-pressed={onlySaved} onClick={() => setOnlySaved(true)}>
          My tracker
        </button>
        <button aria-pressed={!onlySaved} onClick={() => setOnlySaved(false)}>
          All opportunities
        </button>
      </div>

      <div className="split">
        <section aria-label="Calendar">
          <div className="month-head">
            <button className="icon-btn" aria-label="Previous month" onClick={() => move(-1)}>
              <ChevronLeft size={20} aria-hidden />
            </button>
            <h2 aria-live="polite">{title}</h2>
            <button className="icon-btn" aria-label="Next month" onClick={() => move(1)}>
              <ChevronRight size={20} aria-hidden />
            </button>
          </div>
          <div className="month">
            {WEEKDAYS.map((name) => (
              <div key={name} className="weekday">
                {name}
              </div>
            ))}
            {Array.from({ length: blanks }, (_, i) => (
              <div key={`blank-${i}`} className="day blank" />
            ))}
            {Array.from({ length }, (_, i) => {
              const day = toDay(new Date(month.getFullYear(), month.getMonth(), i + 1));
              const items = dated.filter((opp) => opp.deadline === day);
              return (
                <div key={day} className={`day${day === toDay(today) ? ' today' : ''}${items.length ? ' has' : ''}`}>
                  <span>{i + 1}</span>
                  {items.map((opp) => (
                    <Link key={opp.id} to={`/opportunity/${opp.id}`} title={opp.title}>
                      {opp.title}
                    </Link>
                  ))}
                </div>
              );
            })}
          </div>
        </section>

        <section className="panel" aria-labelledby="next">
          <h2 id="next">Coming up</h2>
          {coming.length ? (
            <ul className="todo">
              {coming.map((opp) => (
                <li key={opp.id}>
                  <Link to={`/opportunity/${opp.id}`}>{opp.title}</Link>
                  <span>{formatDay(opp.deadline!)}</span>
                  <TimingTag opp={opp} />
                </li>
              ))}
            </ul>
          ) : (
            <Empty title="No deadlines here">
              {onlySaved ? 'Save opportunities with a last date to see them here.' : 'No opportunity in the list has a coming last date.'}
            </Empty>
          )}
        </section>
      </div>
    </div>
  );
}
