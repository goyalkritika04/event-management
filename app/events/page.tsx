'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AppLayout from '@/components/layout/AppLayout';
import { Card, Button, Badge, Modal, Input, Select, EmptyState, PageHeader } from '@/components/ui';
import { api } from '@/lib/api';

const CATEGORIES = ['wedding','birthday','conference','college_fest','sports','religious','corporate']
  .map(v => ({ value: v, label: v.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase()) }));

const CAT_COLORS: Record<string, any> = { wedding: 'purple', birthday: 'yellow', conference: 'blue', corporate: 'blue', sports: 'green', religious: 'yellow', college_fest: 'purple' };
const CAT_ICONS: Record<string, string> = { wedding: '💍', birthday: '🎂', conference: '🎤', corporate: '🏢', sports: '🏆', religious: '🛕', college_fest: '🎓' };

export default function EventsPage() {
  const router = useRouter();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', category: 'corporate', start_date: '', end_date: '', venue: '', total_budget: '' });
  const [saving, setSaving] = useState(false);
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const load = async () => {
    try { setEvents(await api.events.list() as any[]); }
    catch { } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!form.title || !form.start_date || !form.end_date) return alert('Fill in required fields');
    setSaving(true);
    try {
      const ev = await api.events.create({ ...form, total_budget: parseFloat(form.total_budget) || 0 }) as any;
      setShowModal(false);
      setForm({ title: '', description: '', category: 'corporate', start_date: '', end_date: '', venue: '', total_budget: '' });
      load();
    } catch (e: any) { alert(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Delete this event?')) return;
    await api.events.delete(id);
    load();
  };

  return (
    <AppLayout>
      <div style={{ padding: '28px 32px', animation: 'fadeUp 0.3s ease' }}>
        <PageHeader
          title="My Events"
          sub={`${events.length} event${events.length !== 1 ? 's' : ''} total`}
          action={<Button onClick={() => setShowModal(true)}>+ New Event</Button>}
        />

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
            {[1,2,3].map(i => (
              <div key={i} style={{ height: '180px', background: 'var(--surface-2)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', backgroundImage: 'linear-gradient(90deg, transparent 25%, var(--surface-3) 50%, transparent 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
            ))}
          </div>
        ) : events.length === 0 ? (
          <EmptyState icon="⚡" title="No events yet" message="Create your first event to get started" action={<Button onClick={() => setShowModal(true)}>+ Create Event</Button>} />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
            {events.map(ev => (
              <Card key={ev.id} hover onClick={() => router.push(`/dashboard/${ev.id}`)}>
                {/* Card header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '38px', height: '38px', background: 'var(--surface-3)', border: '1px solid var(--border)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>
                      {CAT_ICONS[ev.category] || '📅'}
                    </div>
                    <Badge color={CAT_COLORS[ev.category] || 'gray'}>{ev.category.replace('_', ' ')}</Badge>
                  </div>
                  <button onClick={e => handleDelete(ev.id, e)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', fontSize: '14px', padding: '4px', borderRadius: '4px', transition: 'color 0.15s' }}
                    onMouseEnter={e => (e.currentTarget.style.color = 'var(--red)')}
                    onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-3)')}>🗑</button>
                </div>

                <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '6px', letterSpacing: '-0.2px' }}>{ev.title}</h3>
                {ev.description && <p style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '12px', lineHeight: 1.5 }}>{ev.description}</p>}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-3)' }}>
                    <span>📅</span><span>{new Date(ev.start_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>
                  {ev.venue && <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-3)' }}><span>📍</span><span>{ev.venue}</span></div>}
                  {ev.total_budget > 0 && <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-3)' }}><span>💰</span><span>₹{ev.total_budget.toLocaleString()}</span></div>}
                </div>

                <div style={{ display: 'flex', gap: '8px' }} onClick={e => e.stopPropagation()}>
                  <Button size="sm" onClick={() => router.push(`/dashboard/${ev.id}`)}>📊 Dashboard</Button>
                  <Button size="sm" variant="ghost" onClick={() => router.push(`/events/${ev.id}/tasks`)}>Manage →</Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <Modal title="Create New Event" onClose={() => setShowModal(false)}>
          <Input label="Event Title *" value={form.title} onChange={v => set('title', v)} placeholder="Grand Wedding Ceremony" />
          <Input label="Description" value={form.description} onChange={v => set('description', v)} placeholder="Brief description" />
          <Select label="Category" value={form.category} onChange={v => set('category', v)} options={CATEGORIES} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <Input label="Start Date *" type="datetime-local" value={form.start_date} onChange={v => set('start_date', v)} />
            <Input label="End Date *" type="datetime-local" value={form.end_date} onChange={v => set('end_date', v)} />
          </div>
          <Input label="Venue" value={form.venue} onChange={v => set('venue', v)} placeholder="Taj Hotel, Mumbai" />
          <Input label="Total Budget (₹)" type="number" value={form.total_budget} onChange={v => set('total_budget', v)} placeholder="500000" />
          <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
            <Button onClick={handleCreate} disabled={saving} fullWidth>{saving ? 'Creating…' : 'Create Event'}</Button>
            <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
          </div>
        </Modal>
      )}
    </AppLayout>
  );
}
