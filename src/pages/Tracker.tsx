import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Empty, PageHead, TimingTag, usePageTitle } from '../components/ui';
import { STAGES, type Stage, type Tracked } from '../lib/types';
import { useStore } from '../store';

const HELP: Record<Stage, string> = {
  Saved: 'Looks interesting',
  Preparing: 'Working on it',
  Applied: 'Sent',
  Interview: 'Interview or next round',
  Result: 'Final answer',
};

export function Tracker() {
  const { data, find, editTracked, untrack } = useStore();
  const [over, setOver] = useState<Stage | null>(null);
  usePageTitle('Tracker');

  if (data.tracked.length === 0) {
    return (
      <div className="page">
        <PageHead title="Tracker" />
        <Empty title="Nothing saved yet" action={<Link className="btn primary" to="/explore">Explore opportunities</Link>}>
          Save an opportunity and follow it here from the first step to the result.
        </Empty>
      </div>
    );
  }

  const cards = (stage: Stage) =>
    data.tracked
      .filter((t) => t.stage === stage)
      .sort((a, b) => (find(a.oppId)?.deadline ?? '9').localeCompare(find(b.oppId)?.deadline ?? '9'));

  return (
    <div className="page">
      <PageHead title="Tracker">Drag a card to the next stage, or choose the stage on the card.</PageHead>
      <div className="kanban">
        {STAGES.map((stage) => (
          <section
            key={stage}
            aria-label={stage}
            className={over === stage ? 'over' : undefined}
            onDragOver={(event) => {
              event.preventDefault();
              setOver(stage);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(null);
            }}
            onDrop={(event) => {
              event.preventDefault();
              setOver(null);
              const id = event.dataTransfer.getData('text/plain');
              if (data.tracked.some((t) => t.oppId === id)) editTracked(id, { stage });
            }}
          >
            <h2>
              {stage} <span>{cards(stage).length}</span>
            </h2>
            <p className="muted small">{HELP[stage]}</p>
            {cards(stage).map((t) => (
              <Card key={t.oppId} tracked={t} onStage={(next) => editTracked(t.oppId, { stage: next })} onRemove={() => untrack(t.oppId)} />
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}

function Card({ tracked, onStage, onRemove }: { tracked: Tracked; onStage: (stage: Stage) => void; onRemove: () => void }) {
  const opp = useStore().find(tracked.oppId);
  if (!opp) {
    return (
      <article className="card">
        <p>This opportunity is no longer in the list.</p>
        <button className="btn danger" onClick={onRemove}>
          Remove
        </button>
      </article>
    );
  }
  const done = tracked.tasks.filter((task) => task.done).length;
  return (
    <article className="card" draggable onDragStart={(event) => event.dataTransfer.setData('text/plain', tracked.oppId)}>
      <h3>
        <Link to={`/opportunity/${opp.id}`} draggable={false}>
          {opp.title}
        </Link>
      </h3>
      <p className="muted small">{opp.organiser}</p>
      {(tracked.stage === 'Saved' || tracked.stage === 'Preparing') && <TimingTag opp={opp} />}
      {tracked.stage === 'Result' && <p className="small">{tracked.outcome === 'accepted' ? 'Accepted' : tracked.outcome === 'rejected' ? 'Not selected' : 'Waiting for the outcome'}</p>}
      {tracked.tasks.length > 0 && (
        <p className="small">
          {done} of {tracked.tasks.length} steps done
        </p>
      )}
      <select aria-label={`Stage of ${opp.title}`} value={tracked.stage} onChange={(event) => onStage(event.target.value as Stage)}>
        {STAGES.map((stage) => (
          <option key={stage}>{stage}</option>
        ))}
      </select>
    </article>
  );
}
