import { X } from 'lucide-react';
import { useState } from 'react';
import { newId } from '../lib/storage';
import type { Tracked } from '../lib/types';
import { useStore } from '../store';

export function TaskList({ tracked }: { tracked: Tracked }) {
  const { editTracked } = useStore();
  const [draft, setDraft] = useState('');
  const save = (tasks: Tracked['tasks']) => editTracked(tracked.oppId, { tasks });

  return (
    <fieldset className="tasks">
      <legend>
        Steps, {tracked.tasks.filter((task) => task.done).length} of {tracked.tasks.length} done
      </legend>
      {tracked.tasks.map((task) => (
        <div key={task.id} className="task">
          <label>
            <input
              type="checkbox"
              checked={task.done}
              onChange={() => save(tracked.tasks.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t)))}
            />
            <span>{task.text}</span>
          </label>
          <button className="icon-btn" aria-label={`Delete step: ${task.text}`} onClick={() => save(tracked.tasks.filter((t) => t.id !== task.id))}>
            <X size={15} aria-hidden />
          </button>
        </div>
      ))}
      <form
        className="tag-entry"
        onSubmit={(event) => {
          event.preventDefault();
          if (draft.trim()) save([...tracked.tasks, { id: newId(), text: draft.trim(), done: false }]);
          setDraft('');
        }}
      >
        <input aria-label="New step" placeholder="Add a step" value={draft} maxLength={200} onChange={(event) => setDraft(event.target.value)} />
        <button className="btn">Add</button>
      </form>
    </fieldset>
  );
}
