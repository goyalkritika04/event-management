'use client';
import { useEffect, useState, use } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { Card, Button, Badge, Modal, Input, Select, EmptyState, PageHeader, FilterTabs, ProgressBar } from '@/components/ui';
import { api } from '@/lib/api';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' }, { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' }, { value: 'delayed', label: 'Delayed' },
];
const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' }, { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' }, { value: 'critical', label: 'Critical' },
];
const STATUS_COLORS: Record<string, any> = { pending: 'yellow', in_progress: 'blue', completed: 'green', delayed: 'red' };
const PRIORITY_COLORS: Record<string, any> = { low: 'gray', medium: 'blue', high: 'yellow', critical: 'red' };
const FILTER_OPTIONS = [
  { value: 'all', label: 'All' }, { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' }, { value: 'completed', label: 'Done' }, { value: 'delayed', label: 'Delayed' },
];

export default function TasksPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = use(params);
  const eventIdNum = parseInt(eventId);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState({ title: '', description: '', status: 'pending', priority: 'medium', deadline: '' });
  const [saving, setSaving] = useState(false);
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const load = async () => { try { setTasks(await api.tasks.list(eventIdNum) as any[]); } catch {} finally { setLoading(false); } };
  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    setSaving(true);
    try { await api.tasks.create(eventIdNum, form); setShowModal(false); setForm({ title: '', description: '', status: 'pending', priority: 'medium', deadline: '' }); load(); }
    catch (e: any) { alert(e.message); } finally { setSaving(false); }
  };
  const updateStatus = async (taskId: number, status: string) => { await api.tasks.update(eventIdNum, taskId, { status }); load(); };
  const handleDelete = async (taskId: number) => { if (!confirm('Delete task?')) return; await api.tasks.delete(eventIdNum, taskId); load(); };

  const filtered = filter === 'all' ? tasks : tasks.filter(t => t.status === filter);
  const completed = tasks.filter(t => t.status === 'completed').length;
  const progress = tasks.length > 0 ? Math.round(completed / tasks.length * 100) : 0;

  return (
    <AppLayout eventId={eventId}>
      <div style={{ padding: '28px 32px', animation: 'fadeUp 0.3s ease' }}>
        <PageHeader title="Tasks" sub={`${tasks.length} tasks · ${progress}% complete`} action={<Button onClick={() => setShowModal(true)}>+ Add Task</Button>} />

        {/* Progress summary */}
        {tasks.length > 0 && (
          <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '16px 20px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-3)', fontWeight: 500 }}>Overall completion</span>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-1)' }}>{progress}%</span>
              </div>
              <ProgressBar value={progress} color="linear-gradient(90deg, var(--accent), var(--accent-2))" height={6} />
            </div>
            <div style={{ display: 'flex', gap: '16px', flexShrink: 0 }}>
              {[
                { label: 'Done', value: completed, color: 'var(--green)' },
                { label: 'Pending', value: tasks.filter(t => t.status === 'pending').length, color: 'var(--yellow)' },
                { label: 'Delayed', value: tasks.filter(t => t.status === 'delayed').length, color: 'var(--red)' },
              ].map(s => (
                <div key={s.label} style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '18px', fontWeight: 700, color: s.color }}>{s.value}</p>
                  <p style={{ fontSize: '10px', color: 'var(--text-3)' }}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <FilterTabs options={FILTER_OPTIONS} value={filter} onChange={setFilter} />

        {loading ? <p style={{ color: 'var(--text-3)' }}>Loading…</p>
          : filtered.length === 0 ? <EmptyState icon="✅" title="No tasks" message={filter === 'all' ? 'Add your first task to get started' : `No ${filter.replace('_',' ')} tasks`} />
          : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {filtered.map(task => (
                <div key={task.id} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', transition: 'border-color 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-2)')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
                  {/* Checkbox-like indicator */}
                  <div onClick={() => updateStatus(task.id, task.status === 'completed' ? 'pending' : 'completed')}
                    style={{ width: '18px', height: '18px', borderRadius: '5px', border: `2px solid ${task.status === 'completed' ? 'var(--green)' : 'var(--border-2)'}`, background: task.status === 'completed' ? 'rgba(16,201,128,0.15)' : 'transparent', cursor: 'pointer', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', transition: 'all 0.15s' }}>
                    {task.status === 'completed' && '✓'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '3px' }}>
                      <span style={{ fontSize: '14px', fontWeight: 500, color: task.status === 'completed' ? 'var(--text-3)' : 'var(--text-1)', textDecoration: task.status === 'completed' ? 'line-through' : 'none' }}>{task.title}</span>
                      <Badge color={PRIORITY_COLORS[task.priority]}>{task.priority}</Badge>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      {task.description && <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>{task.description}</span>}
                      {task.deadline && <span style={{ fontSize: '11px', color: 'var(--text-3)', fontFamily: 'var(--mono)' }}>Due {new Date(task.deadline).toLocaleDateString()}</span>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexShrink: 0 }}>
                    <Badge color={STATUS_COLORS[task.status]}>{task.status.replace('_', ' ')}</Badge>
                    <select value={task.status} onChange={e => updateStatus(task.id, e.target.value)}
                      style={{ padding: '4px 8px', background: 'var(--surface-3)', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text-2)', fontSize: '11px', cursor: 'pointer', outline: 'none' }}>
                      {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                    <button onClick={() => handleDelete(task.id)} style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', fontSize: '13px', padding: '4px', transition: 'color 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.color = 'var(--red)'}
                      onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}>🗑</button>
                  </div>
                </div>
              ))}
            </div>
          )}
      </div>

      {showModal && (
        <Modal title="Add Task" onClose={() => setShowModal(false)}>
          <Input label="Title *" value={form.title} onChange={v => set('title', v)} placeholder="Book venue" />
          <Input label="Description" value={form.description} onChange={v => set('description', v)} placeholder="Optional details" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <Select label="Priority" value={form.priority} onChange={v => set('priority', v)} options={PRIORITY_OPTIONS} />
            <Select label="Status" value={form.status} onChange={v => set('status', v)} options={STATUS_OPTIONS} />
          </div>
          <Input label="Deadline" type="datetime-local" value={form.deadline} onChange={v => set('deadline', v)} />
          <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
            <Button onClick={handleCreate} disabled={saving} fullWidth>{saving ? 'Adding…' : 'Add Task'}</Button>
            <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
          </div>
        </Modal>
      )}
    </AppLayout>
  );
}
