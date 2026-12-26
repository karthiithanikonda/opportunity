import { Trash2 } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { PageHead, TagInput, usePageTitle } from '../components/ui';
import { download } from '../lib/calendar';
import { toDay } from '../lib/dates';
import { SKILL_NAMES, uniqueSkills } from '../lib/skills';
import { newId, parseData } from '../lib/storage';
import { FIELDS, YEARS, type Field, type Profile, type Year } from '../lib/types';
import { useStore } from '../store';

/** Common first skills for each field, offered as buttons so that a student does not have to type them. */
const STARTERS: Record<Field, string[]> = {
  'AI & Machine Learning': ['Python', 'Machine Learning', 'Deep Learning', 'PyTorch', 'LLMs & Agents'],
  'Data Science': ['Python', 'SQL', 'Data Analysis', 'Statistics', 'Excel'],
  'Web Development': ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js'],
  'Cloud & DevOps': ['Linux', 'Docker', 'AWS', 'Git', 'CI/CD'],
  Cybersecurity: ['Networking', 'Linux', 'Network Security', 'Ethical Hacking'],
  'Robotics & Hardware': ['C', 'Embedded Systems', 'IoT', 'Electronics', 'Robotics'],
  'Core Engineering': ['CAD', 'MATLAB', 'Excel', 'Python'],
  'Science Research': ['Research Writing', 'Lab Skills', 'Data Analysis', 'Statistics'],
  'Business & Startups': ['Communication', 'Product Thinking', 'Leadership', 'Excel'],
};
const COMMON = ['Python', 'Java', 'C', 'SQL', 'Git', 'HTML', 'Excel', 'Communication'];

export function ProfilePage() {
  const { data, update, reset, notify } = useStore();
  const { profile } = data;
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [asking, setAsking] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  usePageTitle('Profile');

  const set = (change: Partial<Profile>) => update((d) => ({ ...d, profile: { ...d.profile, ...change } }));

  const steps: [boolean, string][] = [
    [profile.year !== null, 'your year of study, to hide what you cannot apply to'],
    [profile.fields.length > 0, 'a field, worth up to 20 points'],
    [profile.skills.length >= 3, 'at least 3 skills, worth up to 50 points'],
    [profile.projects.length > 0, 'a project, worth up to 20 points'],
    [profile.interests.length > 0, 'an interest, worth up to 10 points'],
  ];
  const done = steps.filter(([ok]) => ok).length;
  const next = steps.find(([ok]) => !ok);
  const offers = [...new Set(profile.fields.length ? profile.fields.flatMap((field) => STARTERS[field]) : COMMON)]
    .filter((skill) => !profile.skills.includes(skill))
    .slice(0, 8);

  const addProject = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    set({ projects: [...profile.projects, { id: newId(), title: title.trim(), description: description.trim() }] });
    setTitle('');
    setDescription('');
  };

  const restore = async (chosen: File | undefined) => {
    if (!chosen) return;
    let next = null;
    try {
      next = parseData(JSON.parse(await chosen.text()));
    } catch {
      // Handled below together with files of the wrong shape.
    }
    if (file.current) file.current.value = '';
    if (!next) return notify('This is not an OpportUnity backup file. Nothing was changed.');
    const old = data;
    const loaded = next;
    update(() => loaded);
    notify('Your backup is loaded.', () => update(() => old));
  };

  return (
    <div className="page narrow">
      <PageHead title="Profile" action={profile.skills.length > 0 && <Link className="btn primary" to="/explore">See my matches</Link>}>
        Everything saves by itself in this browser.
      </PageHead>

      <div className="setup">
        <p>{next ? <>Next, add {next[1]}.</> : 'Your profile is complete.'}</p>
        <progress aria-label="Profile progress" value={done} max={steps.length} />
      </div>

      <section className="form-section">
        <h2>About you</h2>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="name">Name</label>
            <input id="name" autoComplete="name" maxLength={100} value={profile.name} onChange={(e) => set({ name: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="year">Year of study</label>
            <select id="year" value={profile.year ?? ''} onChange={(e) => set({ year: e.target.value ? (Number(e.target.value) as Year) : null })}>
              <option value="">Choose</option>
              {YEARS.map((y) => (
                <option key={y.value} value={y.value}>
                  {y.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="college">College</label>
            <input id="college" autoComplete="organization" maxLength={150} value={profile.college} onChange={(e) => set({ college: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="branch">Branch or subject</label>
            <input id="branch" maxLength={100} value={profile.branch} onChange={(e) => set({ branch: e.target.value })} />
          </div>
        </div>
      </section>

      <section className="form-section">
        <h2>What you can do</h2>
        <fieldset className="field">
          <legend>Your fields</legend>
          <div className="chips">
            {FIELDS.map((field) => (
              <button
                type="button"
                key={field}
                aria-pressed={profile.fields.includes(field)}
                onClick={() => set({ fields: profile.fields.includes(field) ? profile.fields.filter((f) => f !== field) : [...profile.fields, field] })}
              >
                {field}
              </button>
            ))}
          </div>
        </fieldset>
        <TagInput
          label="Skills"
          hint="Type a skill and press Enter. Separate several with commas."
          value={profile.skills}
          suggestions={SKILL_NAMES}
          onAdd={(items) => set({ skills: uniqueSkills([...profile.skills, ...items]) })}
          onRemove={(item) => set({ skills: profile.skills.filter((s) => s !== item) })}
        />
        {offers.length > 0 && (
          <div className="quick" role="group" aria-label="Suggested skills">
            <span className="muted">Tap what you know:</span>
            {offers.map((skill) => (
              <button type="button" key={skill} onClick={() => set({ skills: uniqueSkills([...profile.skills, skill]) })}>
                <span aria-hidden>+ </span>
                {skill}
              </button>
            ))}
          </div>
        )}
        <p className="hint">
          Have a résumé? <Link to="/resume">Find the skills in it</Link>
        </p>
        <h3>Projects</h3>
        <ul className="projects">
          {profile.projects.map((project) => (
            <li key={project.id}>
              <div>
                <strong>{project.title}</strong>
                <p className="muted">{project.description}</p>
              </div>
              <button className="icon-btn" aria-label={`Delete project: ${project.title}`} onClick={() => set({ projects: profile.projects.filter((p) => p.id !== project.id) })}>
                <Trash2 size={17} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
        <form onSubmit={addProject}>
          <div className="field">
            <label htmlFor="project">Project name</label>
            <input id="project" maxLength={150} value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="project-text">What it does and which tools you used</label>
            <textarea id="project-text" rows={3} maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <button className="btn">Add project</button>
        </form>
      </section>

      <section className="form-section">
        <h2>What you enjoy</h2>
        <TagInput
          label="Interests"
          hint="Topics you enjoy, such as health, open source or sports."
          value={profile.interests}
          onAdd={(items) => set({ interests: [...new Set([...profile.interests, ...items])] })}
          onRemove={(item) => set({ interests: profile.interests.filter((s) => s !== item) })}
        />
      </section>

      <section className="form-section">
        <h2>Your data</h2>
        <p className="muted">Your profile and tracker are only in this browser. Save a backup file to move them to another device.</p>
        <div className="row">
          <button className="btn" onClick={() => download(`opportunity-backup-${toDay(new Date())}.json`, JSON.stringify(data, null, 2), 'application/json')}>
            Save a backup
          </button>
          <input ref={file} id="backup" className="sr" type="file" accept=".json" onChange={(e) => void restore(e.target.files?.[0])} />
          <label htmlFor="backup" className="btn file-label">
            Load a backup
          </label>
          {!asking && (
            <button className="btn danger" onClick={() => setAsking(true)}>
              Delete everything
            </button>
          )}
        </div>
        {asking && (
          <div className="callout" role="alert">
            <p>This deletes your profile, tracker and own opportunities from this browser. It cannot be undone.</p>
            <div className="row">
              <button
                className="btn danger"
                onClick={() => {
                  reset();
                  setAsking(false);
                  notify('Everything was deleted.');
                }}
              >
                Yes, delete everything
              </button>
              <button className="btn" onClick={() => setAsking(false)}>
                Keep my data
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
