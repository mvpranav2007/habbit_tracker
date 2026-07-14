import { FormEvent, useState } from 'react';
import type { Habit } from '../types';

interface AddHabitFormProps {
  onAdd: (habit: Habit) => void;
}

const colorOptions = [
  { value: 'cool', label: 'Cool' },
  { value: 'mid', label: 'Amber' },
  { value: 'hot', label: 'Hot' },
  { value: 'success', label: 'Success' },
  { value: 'border', label: 'Slate' },
] as const;

const colorClassMap = {
  cool: 'border-accentCool bg-accentCool/20 text-accentCool',
  mid: 'border-accentMid bg-accentMid/20 text-accentMid',
  hot: 'border-accentHot bg-accentHot/20 text-accentHot',
  success: 'border-success bg-success/20 text-success',
  border: 'border-border bg-surface text-text',
} as const;

export default function AddHabitForm({ onAdd }: AddHabitFormProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState<(typeof colorOptions)[number]['value']>('cool');
  const [open, setOpen] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;

    const habit: Habit = {
      id: crypto.randomUUID(),
      user_id: '',
      name: name.trim(),
      color,
      created_at: new Date().toISOString(),
    };

    onAdd(habit);
    setName('');
    setColor('cool');
    setOpen(false);
  };

  return (
    <div className="rounded-2xl border border-border bg-surface/80 p-4">
      <button
        type="button"
        className="flex w-full items-center justify-between rounded-xl border border-border bg-bg/70 px-4 py-3 text-left text-sm font-medium text-text"
        onClick={() => setOpen((current) => !current)}
      >
        <span>{open ? 'Hide form' : 'Add a new habit'}</span>
        <span className="font-mono text-muted">{open ? '−' : '+'}</span>
      </button>

      {open ? (
        <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm text-muted">
            <span className="mb-2 block">Habit name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Morning stretch"
              className="w-full rounded-xl border border-border bg-bg px-4 py-3 text-text"
              required
            />
          </label>

          <div>
            <p className="mb-2 text-sm text-muted">Color</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {colorOptions.map((option) => {
                const selected = color === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setColor(option.value)}
                    className={`rounded-xl border px-3 py-2 text-sm font-medium ${selected ? colorClassMap[option.value] : 'border-border bg-bg text-muted'}`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button type="submit" className="rounded-xl bg-accentCool px-4 py-3 font-semibold text-bg">
            Save habit
          </button>
        </form>
      ) : null}
    </div>
  );
}
