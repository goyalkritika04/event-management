'use client';
import { useEffect, useState, use } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { Button, Badge, Modal, Input, EmptyState, PageHeader, StatCard, ProgressBar } from '@/components/ui';
import { api } from '@/lib/api';

const STATUS_COLORS: Record<string, any> = { invited: 'gray', rsvp_yes: 'blue', rsvp_no: 'red', checked_in: 'green', no_show: 'red' };
const STATUS_ICONS: Record<string, string> = { invited: '📨', rsvp_yes: '✅', rsvp_no: '❌', checked_in: '🟢', no_show: '⚫' };

export default function GuestsPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = use(params);
  const eventIdNum = parseInt(eventId);
  const [guests, setGuests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '', table_no: '' });
  const [saving, setSaving] = useState(false);
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const load = async () => { try { setGuests(await api.guests.list(eventIdNum) as any[]); } catch {} finally { setLoading(false); } };
  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    setSaving(true);
    try { await api.guests.create(eventIdNum, { ...form, table_no: form.table_no ? parseInt(form.table_no) : null }); setShowModal(false); setForm({ name: '', email: '', phone: '', table_no: '' }); load(); }
    catch (e: any) { alert(e.message); } finally { setSaving(false); }
  };
  const handleCheckin = async (guestId: number) => { await api.guests.checkin(eventIdNum, guestId); load(); };
  const handleDelete = async (guestId: number) => { if (!confirm('Remove guest?')) return; await api.guests.delete(eventIdNum, guestId); load(); };

  const filtered = guests.filter(g => g.name.toLowerCase().includes(search.toLowerCase()) || g.email?.toLowerCase().includes(search.toLowerCase()));
  const checkedIn = guests.filter(g => g.status === 'checked_in').length;
  const rsvpYes = guests.filter(g => g.status === 'rsvp_yes').length;
  const checkInPct = guests.length > 0 ? Math.round(checkedIn / guests.length * 100) : 0;

  return (
    <AppLayout eventId={eventId}>
      <div style={{ padding: '28px 32px', animation: 'fadeUp 0.3s ease' }}>
        <PageHeader title="Guests" sub={`${guests.length} guests · ${checkedIn} checked in`} action={<Button onClick={() => setShowModal(true)}>+ Add Guest</Button>} />

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '20px' }}>
          <StatCard icon="👥" label="Total" value={guests.length} />
          <StatCard icon="🟢" label="Checked In" value={checkedIn} color="var(--green)" sub={`${checkInPct}%`} />
          <StatCard icon="✅" label="RSVP Yes" value={rsvpYes} color="var(--accent)" />
          <StatCard icon="⏳" label="Pending" value={guests.length - checkedIn} color="var(--yellow)" />
        </div>

        {/* Check-in progress */}
        {guests.length > 0 && (
          <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '14px 18px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-3)', fontWeight: 500 }}>Check-in progress</span>
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--green)' }}>{checkedIn} / {guests.length}</span>
            </div>
            <ProgressBar value={checkInPct} color="var(--green)" height={6} />
          </div>
        )}

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: '16px', maxWidth: '360px' }}>
          <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '13px', color: 'var(--text-3)', pointerEvents: 'none' }}>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search guests…"
            style={{ width: '100%', padding: '9px 14px 9px 34px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-1)', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }}
            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
          />
        </div>

        {loading ? <p style={{ color: 'var(--text-3)' }}>Loading…</p>
          : filtered.length === 0 ? <EmptyState icon="👥" title="No guests found" message={search ? 'Try a different search term' : 'Add guests to your event'} />
          : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {filtered.map(guest => (
                <div key={guest.id} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '12px 18px', display: 'flex', alignItems: 'center', gap: '14px', transition: 'border-color 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-2)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                  {/* Avatar */}
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--surface-3)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 600, color: 'var(--text-2)', flexShrink: 0 }}>
                    {guest.name[0].toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '2px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-1)' }}>{guest.name}</span>
                      <Badge color={STATUS_COLORS[guest.status]}>{STATUS_ICONS[guest.status]} {guest.status.replace('_', ' ')}</Badge>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', fontSize: '11px', color: 'var(--text-3)', fontFamily: 'var(--mono)' }}>
                      {guest.email && <span>{guest.email}</span>}
                      {guest.phone && <span>{guest.phone}</span>}
                      {guest.table_no && <span>Table {guest.table_no}</span>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                    {guest.status !== 'checked_in' && (
                      <Button size="sm" variant="success" onClick={() => handleCheckin(guest.id)}>✓ Check In</Button>
                    )}
                    <button onClick={() => handleDelete(guest.id)} style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', fontSize: '13px', padding: '4px', transition: 'color 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.color = 'var(--red)'}
                      onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}>🗑</button>
                  </div>
                </div>
              ))}
            </div>
          )}
      </div>

      {showModal && (
        <Modal title="Add Guest" onClose={() => setShowModal(false)}>
          <Input label="Full Name *" value={form.name} onChange={v => set('name', v)} placeholder="Rahul Sharma" />
          <Input label="Email" type="email" value={form.email} onChange={v => set('email', v)} placeholder="rahul@example.com" />
          <Input label="Phone" value={form.phone} onChange={v => set('phone', v)} placeholder="+91 99999 99999" />
          <Input label="Table Number" type="number" value={form.table_no} onChange={v => set('table_no', v)} placeholder="1" />
          <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
            <Button onClick={handleCreate} disabled={saving} fullWidth>{saving ? 'Adding…' : 'Add Guest'}</Button>
            <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
          </div>
        </Modal>
      )}
    </AppLayout>
  );
}
