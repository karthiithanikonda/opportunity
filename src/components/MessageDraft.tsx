import { Copy } from 'lucide-react';
import { useState } from 'react';
import type { Match } from '../lib/match';
import { MESSAGE_KINDS, writeMessage, type MessageKind } from '../lib/messages';
import type { Opportunity } from '../lib/types';
import { useStore } from '../store';

export function MessageDraft({ opp, match }: { opp: Opportunity; match: Match }) {
  const { data, notify } = useStore();
  const [kind, setKind] = useState<MessageKind>('letter');
  // null means that the student has not changed the draft, so it follows the choice above it.
  const [edited, setEdited] = useState<string | null>(null);
  const text = edited ?? writeMessage(kind, data.profile, opp, match);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      notify('Message copied. Fill in the parts in [brackets].');
    } catch {
      notify('The message could not be copied. Select the text and copy it.');
    }
  };

  return (
    <section className="panel">
      <h2>Write a message</h2>
      <div className="field">
        <label htmlFor="message-kind">Purpose</label>
        <select
          id="message-kind"
          value={kind}
          onChange={(event) => {
            setKind(event.target.value as MessageKind);
            setEdited(null);
          }}
        >
          {Object.entries(MESSAGE_KINDS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="message">Draft</label>
        <p className="hint">Fill in the parts in [brackets] and use your own words before you send it.</p>
        <textarea id="message" rows={13} value={text} onChange={(event) => setEdited(event.target.value)} />
      </div>
      <button className="btn" onClick={() => void copy()}>
        <Copy size={16} aria-hidden /> Copy the message
      </button>
    </section>
  );
}
