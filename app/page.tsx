'use client';
import { useState, useEffect, useRef } from 'react';
import { Github } from 'lucide-react';
import {
  Plus,
  Bell,
  CalendarDays,
  CheckCircle2,
  Clock,
  Trash2,
  Pencil,
  X,
  Inbox,
  Sun,
  Download,
  Volume2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
type Task = {
  id: string;
  title: string;
  description: string;
  date: string;
  status: 'Pending' | 'In progress' | 'Done';
  reminder: number | null;
};
const day = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const localTime = (n: number) => {
  const d = new Date(n);
  return (
    day(d) +
    'T' +
    String(d.getHours()).padStart(2, '0') +
    ':' +
    String(d.getMinutes()).padStart(2, '0')
  );
};
export default function Home() {
  const [tasks, S] = useState<Task[]>([]),
    [ready, R] = useState(false),
    [date, D] = useState(day()),
    [view, V] = useState('Today'),
    [edit, E] = useState<Task | null>(null),
    [alert, A] = useState<string | null>(null),
    [custom, C] = useState(''),
    [install, I] = useState<any>(null),
    [sound, Sound] = useState(false),
    [message, M] = useState('');
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
  setMounted(true);
}, []);
  const audio = useRef<AudioContext | null>(null);
  const active = tasks.find((t) => t.id === alert);
  const ref = useRef(tasks);
  ref.current = tasks;
  useEffect(() => {
    try {
      S(JSON.parse(localStorage.getItem('todos-v1') || '[]'));
    } catch {
      M('Saved tasks could not be loaded.');
    }
    R(true);
    navigator.serviceWorker?.register('/sw.js').catch(() => {});
    const f = (e: Event) => {
      e.preventDefault();
      I(e);
    };
    window.addEventListener('beforeinstallprompt', f);
    return () => window.removeEventListener('beforeinstallprompt', f);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem('todos-v1', JSON.stringify(tasks));
      } catch {
        M('Storage is full or unavailable. Changes may not persist.');
      }
  }, [tasks, ready]);
  function beep() {
    if (!audio.current || audio.current.state !== 'running') return;
    const a = audio.current,
      o = a.createOscillator(),
      g = a.createGain();
    o.frequency.value = 660;
    g.gain.setValueAtTime(0.12, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.55);
    o.connect(g);
    g.connect(a.destination);
    o.start();
    o.stop(a.currentTime + 0.6);
  }
  async function enable() {
    try {
      audio.current ??= new AudioContext();
      await audio.current.resume();
      Sound(true);
      beep();
      if ('Notification' in window && Notification.permission === 'default')
        await Notification.requestPermission();
    } catch {
      M('Sound or notifications unavailable.');
    }
  }
  useEffect(() => {
    if (!ready || alert) return;
    const check = () => {
      const t = ref.current
        .filter((t) => t.status !== 'Done' && t.reminder !== null && t.reminder <= Date.now())
        .sort((a, b) => a.reminder! - b.reminder!)[0];
      if (t) {
        A(t.id);
        beep();
        if (document.hidden && 'Notification' in window && Notification.permission === 'granted')
          navigator.serviceWorker?.ready
            .then((r) => r.showNotification('Todos reminder', { body: t.title, tag: t.id }))
            .catch(() => {});
      }
    };
    check();
    const timer = setInterval(check, 1000);
    window.addEventListener('focus', check);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', check);
    };
  }, [ready, alert]);
  useEffect(() => {
    if (!alert) return;
    const timer = setInterval(beep, 3500);
    return () => clearInterval(timer);
  }, [alert]);
  function update(id: string, p: Partial<Task>) {
    S((old) => old.map((t) => (t.id === id ? { ...t, ...p } : t)));
  }
  function finish(p: Partial<Task>) {
    if (alert) update(alert, p);
    A(null);
    C('');
  }
  function add() {
    E({
      id: crypto.randomUUID(),
      title: '',
      description: '',
      date,
      status: 'Pending',
      reminder: null,
    });
  }
  function move(n: number) {
    const d = new Date(date + 'T12:00:00');
    d.setDate(d.getDate() + n);
    D(day(d));
    V('Calendar');
  }
  const visible = tasks
    .filter((t) =>
      view === 'All tasks'
        ? true
        : view === 'Completed'
          ? t.status === 'Done'
          : view === 'Upcoming'
            ? t.date > day() && t.status !== 'Done'
            : t.date === date,
    )
    .sort((a, b) => (a.reminder ?? Infinity) - (b.reminder ?? Infinity));
  return (
    <div className="shell">
      <aside>
        <div className="brand">
          <CheckCircle2 /> todos<span>.</span>
        </div>
        <small>PLAN. REMIND. COMPLETE.</small>
        <button className="add" onClick={add}>
          <Plus size={18} /> Add task
        </button>
        <nav>
          {[
            [Sun, 'Today'],
            [CalendarDays, 'Calendar'],
            [Clock, 'Upcoming'],
            [Inbox, 'All tasks'],
            [CheckCircle2, 'Completed'],
          ].map(([Icon, label]: any) => (
            <button
              key={label}
              className={view === label ? 'selected' : ''}
              onClick={() => {
                V(label);
                if (label === 'Today') D(day());
              }}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>
        <div className="bottom">
  <button onClick={enable}>
    <Volume2 size={18} />
    {sound ? 'Sound enabled' : 'Enable reminder sound'}
  </button>

  <button
    onClick={async () => {
      if (install) {
        await install.prompt();
        I(null);
      } else {
        M('Use Chrome or Edge menu → Install app (if available).');
      }
    }}
  >
    <Download size={18} /> Install app
  </button>

  <button
    onClick={() =>
      window.open(
        'https://github.com/im-anoop/todo-and-task-reminder',
        '_blank',
        'noopener,noreferrer'
      )
    }
  >
    <Github size={18} /> View Magic Code
  </button>

  <small>Developed by Anoop 🤍</small>
</div>
      </aside>
      <main>
        <header>
          <div>
            <small>YOUR PERSONAL WORKSPACE</small>
            <h1>{view}</h1>
<p>
  {mounted
    ? new Date(date + 'T12:00:00').toLocaleDateString('en-GB', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : ''}
</p>
          </div>
          <button className="primary" onClick={add}>
            <Plus size={18} /> New task
          </button>
        </header>
        {message && <p role="status">{message}</p>}
        <div className="datebar">
          <button aria-label="Previous day" onClick={() => move(-1)}>
            <ChevronLeft />
          </button>
          <input
            aria-label="Task date"
            type="date"
            value={date}
            onChange={(e) => {
              D(e.target.value);
              V('Calendar');
            }}
          />
          <button aria-label="Next day" onClick={() => move(1)}>
            <ChevronRight />
          </button>
        </div>
        <div className="stats">
          {['Pending', 'In progress', 'Done'].map((s) => (
            <div key={s}>
              <small>{s}</small>
              <strong>{visible.filter((t) => t.status === s).length}</strong>
            </div>
          ))}
        </div>
        <h2>
          Tasks <span>{visible.length}</span>
        </h2>
        <section className="list">
          {!visible.length && (
            <div className="empty">
              <CalendarDays size={38} />
              <h3>No tasks here</h3>
              <p>Make room for what matters.</p>
              <button className="primary" onClick={add}>
                Create a task
              </button>
            </div>
          )}
          {visible.map((t) => (
            <article key={t.id}>
              <button
                className={'check ' + (t.status === 'Done' ? 'checked' : '')}
                aria-label="Toggle completion"
                onClick={() =>
                  update(t.id, { status: t.status === 'Done' ? 'Pending' : 'Done', reminder: null })
                }
              >
                {t.status === 'Done' ? '✓' : ''}
              </button>
              <div className="tasktext">
                <h3 className={t.status === 'Done' ? 'done' : ''}>{t.title}</h3>
                <p>{t.description}</p>
                <small>
                  {t.date}
                  {t.reminder && ` · Reminder ${new Date(t.reminder).toLocaleString()}`}
                </small>
              </div>
              <select
                aria-label="Task status"
                value={t.status}
                onChange={(e) =>
                  update(t.id, {
                    status: e.target.value as Task['status'],
                    ...(e.target.value === 'Done' ? { reminder: null } : {}),
                  })
                }
              >
                <option>Pending</option>
                <option>In progress</option>
                <option>Done</option>
              </select>
              <button
                title="Remind in 15 minutes"
                onClick={() => {
                  update(t.id, {
                    reminder: Date.now() + 900000,
                    status: t.status === 'Done' ? 'Pending' : t.status,
                  });
                  M('Reminder set for 15 minutes.');
                }}
              >
                <Bell size={18} />
              </button>
              <button title="Edit" onClick={() => E({ ...t })}>
                <Pencil size={18} />
              </button>
              <button
                title="Delete"
                onClick={() => {
                  if (confirm('Delete this task?')) S((old) => old.filter((x) => x.id !== t.id));
                }}
              >
                <Trash2 size={18} />
              </button>
            </article>
          ))}
        </section>
      </main>
      {edit && (
        <div className="overlay">
          <form
            className="modal"
            onSubmit={(e) => {
              e.preventDefault();
              const t = {
                ...edit,
                title: edit.title.trim(),
                reminder: edit.status === 'Done' ? null : edit.reminder,
              };
              if (!t.title) return;
              S((old) =>
                old.some((x) => x.id === t.id)
                  ? old.map((x) => (x.id === t.id ? t : x))
                  : [...old, t],
              );
              E(null);
            }}
          >
            <div className="modalhead">
              <h2>{tasks.some((t) => t.id === edit.id) ? 'Edit task' : 'New task'}</h2>
              <button type="button" onClick={() => E(null)} aria-label="Close">
                <X />
              </button>
            </div>
            <label>
              Task title
              <input
                required
                value={edit.title}
                onChange={(e) => E({ ...edit, title: e.target.value })}
              />
            </label>
            <label>
              Description
              <textarea
                value={edit.description}
                onChange={(e) => E({ ...edit, description: e.target.value })}
              />
            </label>
            <label>
              Task date
              <input
                required
                type="date"
                value={edit.date}
                onChange={(e) => E({ ...edit, date: e.target.value })}
              />
            </label>
            <label>
              Reminder date and time
              <input
                type="datetime-local"
                value={edit.reminder ? localTime(edit.reminder) : ''}
                onChange={(e) =>
                  E({
                    ...edit,
                    reminder: e.target.value ? new Date(e.target.value).getTime() : null,
                  })
                }
              />
            </label>
            <div className="actions">
              {[15, 30, 60].map((n) => (
                <button
                  type="button"
                  key={n}
                  onClick={() => E({ ...edit, reminder: Date.now() + n * 60000 })}
                >
                  {n} min
                </button>
              ))}
            </div>
            <button className="primary" type="submit">
              Save task
            </button>
          </form>
        </div>
      )}
      {active && (
        <div className="overlay">
          <div className="modal" role="alertdialog" aria-label="Task reminder">
            <div className="modalhead">
              <Bell color="#B3202A" />
              <h2>Task reminder</h2>
              <button aria-label="Dismiss reminder" onClick={() => finish({ reminder: null })}>
                <X />
              </button>
            </div>
            <h2>{active.title}</h2>
            <p>This task is still incomplete.</p>
            <button className="primary" onClick={() => finish({ status: 'Done', reminder: null })}>
              Mark as done
            </button>
            <div className="actions">
              {[15, 30, 60].map((n) => (
                <button key={n} onClick={() => finish({ reminder: Date.now() + n * 60000 })}>
                  Snooze {n}m
                </button>
              ))}
            </div>
            <label>
              Custom snooze (minutes)
              <input type="number" min="1" value={custom} onChange={(e) => C(e.target.value)} />
            </label>
            <button
              disabled={!Number.isFinite(+custom) || +custom < 1}
              onClick={() => finish({ reminder: Date.now() + Number(custom) * 60000 })}
            >
              Snooze custom
            </button>
          </div>
        </div>
      )}
    </div>
  );
}