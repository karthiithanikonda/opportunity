import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHead, TagInput, usePageTitle } from '../components/ui';
import { findSkills, SKILL_NAMES, uniqueSkills } from '../lib/skills';
import { newId, safeUrl } from '../lib/storage';
import { FIELDS, TYPES, type Field, type Opportunity, type OppType } from '../lib/types';
import { useStore } from '../store';

export function AddOwn() {
  const { update, track } = useStore();
  const navigate = useNavigate();
  const [skills, setSkills] = useState<string[]>([]);
  // Skills that the student took out should not come back while they type.
  const [removed, setRemoved] = useState<string[]>([]);
  const [error, setError] = useState('');
  usePageTitle('Add an opportunity');

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const get = (name: string) => String(form.get(name) ?? '').trim();
    const url = safeUrl(get('url'));
    if (!url) {
      setError('Enter a full web address that starts with https://');
      document.getElementById('url')?.focus();
      return;
    }
    const field = get('field') as Field | '';
    const opp: Opportunity = {
      id: `own-${newId()}`,
      title: get('title'),
      organiser: get('organiser'),
      type: get('type') as OppType,
      fields: field ? [field] : [],
      skills,
      summary: get('summary'),
      eligibility: '',
      location: get('location'),
      remote: form.get('remote') === 'on',
      deadline: get('deadline') || undefined,
      url,
      source: 'own',
    };
    update((d) => ({ ...d, own: [opp, ...d.own] }));
    track(opp);
    navigate(`/opportunity/${opp.id}`);
  };

  return (
    <div className="page narrow">
      <PageHead title="Add an opportunity">Found something on WhatsApp, LinkedIn or a notice board? Keep it here with the others. Only you see it.</PageHead>
      <form onSubmit={submit} className="form-section">
        <div className="field">
          <label htmlFor="title">Name</label>
          <input id="title" name="title" required maxLength={200} pattern=".*\S.*" />
        </div>
        <div className="field">
          <label htmlFor="url">Link to the official page</label>
          <input id="url" name="url" type="url" required maxLength={2000} placeholder="https://" aria-describedby={error ? 'url-error' : undefined} onChange={() => setError('')} />
          {error && (
            <p className="warn-line" id="url-error" role="alert">
              {error}
            </p>
          )}
        </div>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="organiser">Organiser</label>
            <input id="organiser" name="organiser" maxLength={200} />
          </div>
          <div className="field">
            <label htmlFor="type">Type</label>
            <select id="type" name="type">
              {TYPES.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="deadline">Last day to apply</label>
            <input id="deadline" name="deadline" type="date" />
          </div>
          <div className="field">
            <label htmlFor="field">Field</label>
            <select id="field" name="field">
              <option value="">Any field</option>
              {FIELDS.map((field) => (
                <option key={field}>{field}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="location">Place</label>
            <input id="location" name="location" maxLength={200} />
          </div>
          <label className="inline">
            <input type="checkbox" name="remote" /> Can be done online
          </label>
        </div>
        <div className="field">
          <label htmlFor="summary">Description</label>
          <p className="hint">Paste the text here. We pick out the skills.</p>
          <textarea id="summary" name="summary" rows={5} maxLength={2000} onChange={(event) => {
              const found = findSkills(event.target.value).filter((skill) => !removed.includes(skill));
              setSkills((old) => uniqueSkills([...old, ...found]));
            }} />
        </div>
        <TagInput
          label="Skills it asks for"
          value={skills}
          suggestions={SKILL_NAMES}
          onAdd={(items) => setSkills(uniqueSkills([...skills, ...items]))}
          onRemove={(item) => {
            setSkills(skills.filter((s) => s !== item));
            setRemoved([...removed, item]);
          }}
        />
        <button className="btn primary">Save to my tracker</button>
      </form>
    </div>
  );
}
