import { Check, TriangleAlert, Upload } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { PageHead, SkillTags, usePageTitle } from '../components/ui';
import { compareSkills, readPdf, reviewResume } from '../lib/resume';
import { findSkills, uniqueSkills } from '../lib/skills';
import { useStore } from '../store';

export function Resume() {
  const { data, opportunities, update, notify } = useStore();
  const [text, setText] = useState('');
  const [target, setTarget] = useState('');
  const [job, setJob] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const file = useRef<HTMLInputElement>(null);
  usePageTitle('Résumé check');

  const report = useMemo(() => (text.trim() ? reviewResume(text) : null), [text]);
  const needed = target === 'job' ? findSkills(job) : (opportunities.find((opp) => opp.id === target)?.skills ?? []);
  const compared = report && needed.length ? compareSkills(report.skills, needed) : null;
  const fresh = report ? report.skills.filter((skill) => !data.profile.skills.includes(skill)) : [];

  const read = async (chosen: File | undefined) => {
    if (!chosen) return;
    setError('');
    if (chosen.size > 10_000_000) return setError('This file is larger than 10 MB. Choose a smaller one.');
    setBusy(true);
    try {
      const isPdf = chosen.type === 'application/pdf' || /\.pdf$/i.test(chosen.name);
      if (!isPdf && !/\.(txt|md)$/i.test(chosen.name)) return setError('Choose a PDF or text file. For a Word file, save it as PDF first.');
      const content = isPdf ? await readPdf(chosen) : await chosen.text();
      if (content.trim().length < 30) setError('No text was found. The PDF may be a scanned picture. Paste the text below, and send companies a PDF with real text, because their systems cannot read a picture either.');
      else setText(content);
    } catch {
      setError('This file could not be read. It may be damaged or locked with a password. Paste the text below.');
    } finally {
      setBusy(false);
      if (file.current) file.current.value = '';
    }
  };

  return (
    <div className="page">
      <PageHead title="Résumé check">Your résumé is read inside your browser. It is not uploaded or saved.</PageHead>
      <div className="split even">
        <section className="stack">
          <div>
            <input ref={file} id="file" className="sr" type="file" accept=".pdf,.txt,.md" onChange={(event) => void read(event.target.files?.[0])} />
            <label htmlFor="file" className="btn primary file-label">
              <Upload size={16} aria-hidden /> {busy ? 'Reading…' : 'Choose a PDF'}
            </label>
          </div>
          {error && (
            <p className="callout" role="alert">
              {error}
            </p>
          )}
          <div className="field">
            <label htmlFor="text">Or paste the text</label>
            <textarea id="text" rows={16} value={text} onChange={(event) => setText(event.target.value)} />
          </div>
        </section>

        <section className="stack" aria-label="Report">
          {!report ? (
            <p className="muted">The report appears here. It checks the basics, finds your skills and compares them with a role.</p>
          ) : (
            <>
              <div className="panel">
                <h2>
                  {report.passed} of {report.checks.length} checks passed
                </h2>
                <ul className="check-list">
                  {report.checks.map((check) => (
                    <li key={check.id} className={check.pass ? 'pass' : 'fail'}>
                      {check.pass ? <Check size={18} aria-label="Passed" /> : <TriangleAlert size={18} aria-label="To improve" />}
                      <span>
                        {check.label}
                        {!check.pass && <small>{check.tip}</small>}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="muted small">{report.words} words. These are simple checks, not the score of a company.</p>
              </div>

              <div className="panel">
                <h2>Skills found</h2>
                {report.skills.length ? <SkillTags skills={report.skills} /> : <p className="muted">No known skills were found.</p>}
                {fresh.length > 0 && (
                  <button
                    className="btn"
                    onClick={() => {
                      update((d) => ({ ...d, profile: { ...d.profile, skills: uniqueSkills([...d.profile.skills, ...fresh]) } }));
                      notify(`${fresh.length} skill${fresh.length === 1 ? '' : 's'} added to your profile.`);
                    }}
                  >
                    Add {fresh.length} to my profile
                  </button>
                )}
              </div>

              <div className="panel">
                <h2>Compare with a role</h2>
                <div className="field">
                  <label htmlFor="target">Role</label>
                  <select id="target" value={target} onChange={(event) => setTarget(event.target.value)}>
                    <option value="">Choose one</option>
                    <option value="job">Paste a job description</option>
                    {opportunities.filter((opp) => opp.skills.length).map((opp) => (
                      <option key={opp.id} value={opp.id}>
                        {opp.title}
                      </option>
                    ))}
                  </select>
                </div>
                {target === 'job' && (
                  <div className="field">
                    <label htmlFor="job">Job description</label>
                    <textarea id="job" rows={6} value={job} onChange={(event) => setJob(event.target.value)} />
                    {job.trim() && !needed.length && <p className="hint">No known skills were found in this text.</p>}
                  </div>
                )}
                {compared && (
                  <>
                    <p>
                      Your résumé names <strong>{compared.have.length} of {needed.length}</strong> skills.
                    </p>
                    {compared.have.length > 0 && <SkillTags skills={compared.have} kind="have" />}
                    {compared.missing.length > 0 && (
                      <>
                        <h3>Not in your résumé</h3>
                        <SkillTags skills={compared.missing} kind="need" />
                        <p className="hint">Add one only if you can really use it.</p>
                      </>
                    )}
                  </>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
