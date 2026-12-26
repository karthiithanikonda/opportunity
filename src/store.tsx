import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { OPPORTUNITIES } from './data/opportunities';
import { matchOpportunity, type Match } from './lib/match';
import { clearData, emptyData, loadData, newId, saveData } from './lib/storage';
import type { AppData, Opportunity, Stage, Tracked } from './lib/types';

interface Toast {
  id: number;
  text: string;
  undo?: () => void;
}

interface Store {
  data: AppData;
  opportunities: Opportunity[];
  matches: Map<string, Match>;
  update: (change: (data: AppData) => AppData) => void;
  reset: () => void;
  find: (id: string) => Opportunity | undefined;
  trackedFor: (id: string) => Tracked | undefined;
  track: (opp: Opportunity, stage?: Stage) => void;
  editTracked: (id: string, change: Partial<Tracked>) => void;
  untrack: (id: string) => void;
  toast: Toast | null;
  notify: (text: string, undo?: () => void) => void;
  closeToast: () => void;
  saved: boolean;
}

const Context = createContext<Store | null>(null);

const FIRST_TASKS: Record<string, string[]> = {
  Internship: ['Read the rules on the official page', 'Fit the résumé to this role', 'Practise coding and interview questions'],
  Research: ['Read the rules on the official page', 'Ask for a recommendation letter', 'Write the statement of interest', 'Collect transcripts'],
  Hackathon: ['Read the rules on the official page', 'Form a team', 'Choose a problem and write the idea', 'Register the team'],
  Competition: ['Read the rules on the official page', 'Try an earlier or sample problem', 'Submit a first simple entry'],
  Scholarship: ['Read the rules on the official page', 'Collect mark sheets and certificates', 'Ask the college office to confirm the form'],
  Programme: ['Read the rules on the official page', 'Prepare the application', 'Submit it before the last day'],
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(loadData);
  const [saved, setSaved] = useState(true);
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const current = useRef(data);

  const commit = useCallback((next: AppData) => {
    current.current = next;
    setData(next);
    setSaved(saveData(next));
  }, []);

  const update = useCallback((change: (data: AppData) => AppData) => commit(change(current.current)), [commit]);

  // Keeps two open tabs the same, so that one does not overwrite the other.
  useEffect(() => {
    const onStorage = () => {
      current.current = loadData();
      setData(current.current);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const closeToast = useCallback(() => {
    clearTimeout(timer.current);
    setToast(null);
  }, []);

  const notify = useCallback((text: string, undo?: () => void) => {
    clearTimeout(timer.current);
    setToast({ id: Date.now(), text, undo });
    timer.current = setTimeout(() => setToast(null), undo ? 8000 : 4000);
  }, []);

  const opportunities = useMemo(() => [...data.own, ...OPPORTUNITIES], [data.own]);
  const matches = useMemo(() => new Map(opportunities.map((opp) => [opp.id, matchOpportunity(data.profile, opp)])), [opportunities, data.profile]);

  const store = useMemo<Store>(() => {
    const editTracked = (id: string, change: Partial<Tracked>) =>
      update((d) => ({
        ...d,
        tracked: d.tracked.map((t) => (t.oppId === id ? { ...t, ...change, updatedAt: new Date().toISOString() } : t)),
      }));
    return {
      data,
      opportunities,
      matches,
      update,
      reset: () => {
        clearData();
        commit(emptyData());
      },
      find: (id) => opportunities.find((opp) => opp.id === id),
      trackedFor: (id) => data.tracked.find((t) => t.oppId === id),
      track: (opp, stage = 'Saved') => {
        if (current.current.tracked.some((t) => t.oppId === opp.id)) return editTracked(opp.id, { stage });
        const tasks = (FIRST_TASKS[opp.type] ?? []).map((text) => ({ id: newId(), text, done: false }));
        update((d) => ({ ...d, tracked: [...d.tracked, { oppId: opp.id, stage, notes: '', tasks, updatedAt: new Date().toISOString() }] }));
        notify('Saved to your tracker.');
      },
      editTracked,
      untrack: (id) => {
        const old = current.current.tracked.find((t) => t.oppId === id);
        if (!old) return;
        update((d) => ({ ...d, tracked: d.tracked.filter((t) => t.oppId !== id) }));
        notify('Removed from your tracker.', () => update((d) => (d.tracked.some((t) => t.oppId === id) ? d : { ...d, tracked: [...d.tracked, old] })));
      },
      toast,
      notify,
      closeToast,
      saved,
    };
  }, [data, opportunities, matches, update, commit, toast, notify, closeToast, saved]);

  return <Context.Provider value={store}>{children}</Context.Provider>;
}

export function useStore(): Store {
  const store = useContext(Context);
  if (!store) throw new Error('useStore needs a StoreProvider');
  return store;
}
