import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Empty, OppRow, PageHead, usePageTitle } from '../components/ui';
import { DATA_CHECKED_ON } from '../data/opportunities';
import { formatDay, timing } from '../lib/dates';
import { profileReady, rank } from '../lib/match';
import { FIELDS, TYPES } from '../lib/types';
import { useStore } from '../store';

export function Explore() {
  const { data, opportunities, matches } = useStore();
  // The filters live here so that typing stays instant. The address gets a copy, for the back button and for sharing.
  const [address, setAddress] = useSearchParams();
  const [params, setLocal] = useState(address);
  const setParams = (next: URLSearchParams) => {
    setLocal(next);
    setAddress(next, { replace: true });
  };
  usePageTitle('Explore');

  const ready = profileReady(data.profile);
  const q = params.get('q') ?? '';
  const type = params.get('type') ?? '';
  const field = params.get('field') ?? '';
  const sort = params.get('sort') ?? (ready ? 'match' : 'deadline');
  const on = (key: string) => params.get(key) === '1';

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };

  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = opportunities.filter((opp) => {
    const text = [opp.title, opp.organiser, opp.type, opp.summary, opp.location, opp.eligibility, ...opp.skills, ...opp.fields].join(' ').toLowerCase();
    return (
      words.every((word) => text.includes(word)) &&
      (!field || opp.fields.length === 0 || (opp.fields as string[]).includes(field)) &&
      (!on('online') || opp.remote) &&
      (!on('mine') || matches.get(opp.id)?.yearFits !== false) &&
      (on('closed') || timing(opp).state !== 'closed')
    );
  });
  const shown = found.filter((opp) => !type || opp.type === type);
  shown.sort((a, b) => {
    const byDate = (a.deadline ?? '9').localeCompare(b.deadline ?? '9');
    if (sort === 'deadline') return byDate || a.title.localeCompare(b.title);
    return rank(matches.get(b.id)!) - rank(matches.get(a.id)!) || byDate;
  });

  return (
    <div className="page">
      <PageHead
        title="Explore"
        action={
          <Link className="btn" to="/add">
            <Plus size={17} aria-hidden /> Add your own
          </Link>
        }
      >
        {ready ? 'Sorted by how well each one fits your profile.' : 'Add your skills in your profile to see how well each one fits.'} Details checked on{' '}
        {formatDay(DATA_CHECKED_ON)}.
      </PageHead>

      <div className="filters">
        <label className="search">
          <Search size={18} aria-hidden />
          <span className="sr">Search</span>
          <input type="search" value={q} placeholder="Search by name, skill or place" onChange={(event) => set('q', event.target.value)} />
        </label>
        <label>
          <span className="sr">Field</span>
          <select value={field} onChange={(event) => set('field', event.target.value)}>
            <option value="">All fields</option>
            {FIELDS.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr">Sort</span>
          <select value={sort} onChange={(event) => set('sort', event.target.value)}>
            <option value="match">Best match first</option>
            <option value="deadline">Closing first</option>
          </select>
        </label>
      </div>

      <div className="chips" role="group" aria-label="Type">
        {['', ...TYPES].map((name) => (
          <button key={name} aria-pressed={type === name} onClick={() => set('type', name)}>
            {name || 'All'} <span>{name ? found.filter((opp) => opp.type === name).length : found.length}</span>
          </button>
        ))}
      </div>

      <div className="checks">
        <label>
          <input type="checkbox" checked={on('online')} onChange={(event) => set('online', event.target.checked ? '1' : '')} /> Can be done online
        </label>
        {data.profile.year !== null && (
          <label>
            <input type="checkbox" checked={on('mine')} onChange={(event) => set('mine', event.target.checked ? '1' : '')} /> Open to my year
          </label>
        )}
        <label>
          <input type="checkbox" checked={on('closed')} onChange={(event) => set('closed', event.target.checked ? '1' : '')} /> Show closed
        </label>
      </div>

      <p className="sr" role="status">
        {shown.length} results
      </p>
      {shown.length ? (
        <ul className="opps">
          {shown.map((opp) => (
            <OppRow key={opp.id} opp={opp} />
          ))}
        </ul>
      ) : (
        <Empty title="Nothing fits these filters" action={<button className="btn primary" onClick={() => setParams(new URLSearchParams())}>Clear the filters</button>}>
          Try fewer words or another type. You can also add an opportunity you found yourself.
        </Empty>
      )}
    </div>
  );
}
