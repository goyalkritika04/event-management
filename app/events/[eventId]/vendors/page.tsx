'use client';
import { useEffect, useState, use } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { Button, Badge, Modal, Input, EmptyState, PageHeader, StatCard } from '@/components/ui';
import { api } from '@/lib/api';

const VENDOR_STATUS = [
  { value: 'pending', label: 'Pending' }, { value: 'confirmed', label: 'Confirmed' },
  { value: 'on_site', label: 'On Site' }, { value: 'delayed', label: 'Delayed' }, { value: 'cancelled', label: 'Cancelled' },
];
const PAYMENT_STATUS = [
  { value: 'pending', label: 'Pending' }, { value: 'partial', label: 'Partial' },
  { value: 'paid', label: 'Paid' }, { value: 'overdue', label: 'Overdue' },
];
const STATUS_COLORS: Record<string, any> = { pending: 'gray', confirmed: 'blue', on_site: 'green', delayed: 'yellow', cancelled: 'red' };
const PAY_COLORS: Record<string, any> = { pending: 'gray', partial: 'yellow', paid: 'green', overdue: 'red' };
const CAT_ICONS: Record<string, string> = { catering: '🍽', photography: '📷', dj: '🎵', music: '🎵', decoration: '🌸', transport: '🚌', hotel: '🏨', florist: '💐', security: '🔒' };

export default function VendorsPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = use(params);
  const eventIdNum = parseInt(eventId);
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', category: '', phone: '', email: '', amount: '' });
  const [saving, setSaving] = useState(false);
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const load = async () => { try { setVendors(await api.vendors.list(eventIdNum) as any[]); } catch {} finally { setLoading(false); } };
  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    setSaving(true);
    try { await api.vendors.create(eventIdNum, { ...form, amount: parseFloat(form.amount) || 0 }); setShowModal(false); setForm({ name: '', category: '', phone: '', email: '', amount: '' }); load(); }
    catch (e: any) { alert(e.message); } finally { setSaving(false); }
  };
  const updateVendorStatus = async (vendorId: number, status: string) => { await api.vendors.update(eventIdNum, vendorId, { status }); load(); };
  const updatePaymentStatus = async (vendorId: number, payment_status: string) => { await api.vendors.update(eventIdNum, vendorId, { payment_status }); load(); };
  const handleDelete = async (vendorId: number) => { if (!confirm('Remove vendor?')) return; await api.vendors.delete(eventIdNum, vendorId); load(); };

  const onSite = vendors.filter(v => v.status === 'on_site').length;
  const delayed = vendors.filter(v => v.status === 'delayed').length;
  const totalAmount = vendors.reduce((s, v) => s + v.amount, 0);
  const paidAmount = vendors.filter(v => v.payment_status === 'paid').reduce((s, v) => s + v.amount, 0);

  return (
    <AppLayout eventId={eventId}>
      <div style={{ padding: '28px 32px', animation: 'fadeUp 0.3s ease' }}>
        <PageHeader title="Vendors" sub={`${vendors.length} vendors · ₹${totalAmount.toLocaleString()} total`} action={<Button onClick={() => setShowModal(true)}>+ Add Vendor</Button>} />

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '20px' }}>
          <StatCard icon="🏪" label="Total Vendors" value={vendors.length} />
          <StatCard icon="🟢" label="On Site" value={onSite} color="var(--green)" />
          <StatCard icon="⚠️" label="Delayed" value={delayed} color={delayed > 0 ? 'var(--yellow)' : 'var(--text-1)'} />
          <StatCard icon="💰" label="Paid Out" value={`₹${paidAmount.toLocaleString()}`} sub={`of ₹${totalAmount.toLocaleString()}`} color="var(--green)" />
        </div>

        {loading ? <p style={{ color: 'var(--text-3)' }}>Loading…</p>
          : vendors.length === 0 ? <EmptyState icon="🏪" title="No vendors yet" message="Add vendors to track their status and payments" />
          : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {vendors.map(vendor => {
                const catKey = vendor.category?.toLowerCase().split(' ')[0] || '';
                const icon = CAT_ICONS[catKey] || '🏪';
                return (
                  <div key={vendor.id} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', transition: 'border-color 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-2)'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                    {/* Icon */}
                    <div style={{ width: '40px', height: '40px', background: 'var(--surface-3)', border: '1px solid var(--border)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', flexShrink: 0 }}>{icon}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
                        <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-1)' }}>{vendor.name}</span>
                        {vendor.category && <Badge color="gray">{vendor.category}</Badge>}
                        <Badge color={STATUS_COLORS[vendor.status]}>{vendor.status.replace('_', ' ')}</Badge>
                        <Badge color={PAY_COLORS[vendor.payment_status]}>{vendor.payment_status}</Badge>
                      </div>
                      <div style={{ display: 'flex', gap: '12px', fontSize: '11px', color: 'var(--text-3)', fontFamily: 'var(--mono)' }}>
                        {vendor.phone && <span>📞 {vendor.phone}</span>}
                        {vendor.email && <span>✉ {vendor.email}</span>}
                        {vendor.amount > 0 && <span style={{ color: 'var(--yellow)' }}>₹{vendor.amount.toLocaleString()}</span>}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexShrink: 0 }}>
                      <select value={vendor.status} onChange={e => updateVendorStatus(vendor.id, e.target.value)}
                        style={{ padding: '5px 8px', background: 'var(--surface-3)', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text-2)', fontSize: '11px', cursor: 'pointer', outline: 'none' }}>
                        {VENDOR_STATUS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                      <select value={vendor.payment_status} onChange={e => updatePaymentStatus(vendor.id, e.target.value)}
                        style={{ padding: '5px 8px', background: 'var(--surface-3)', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text-2)', fontSize: '11px', cursor: 'pointer', outline: 'none' }}>
                        {PAYMENT_STATUS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                      <button onClick={() => handleDelete(vendor.id)} style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', fontSize: '13px', padding: '4px', transition: 'color 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.color = 'var(--red)'}
                        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}>🗑</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
      </div>

      {showModal && (
        <Modal title="Add Vendor" onClose={() => setShowModal(false)}>
          <Input label="Vendor Name *" value={form.name} onChange={v => set('name', v)} placeholder="Royal Catering Co." />
          <Input label="Category" value={form.category} onChange={v => set('category', v)} placeholder="Catering, Photography, DJ…" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <Input label="Phone" value={form.phone} onChange={v => set('phone', v)} placeholder="+91 99999 99999" />
            <Input label="Amount (₹)" type="number" value={form.amount} onChange={v => set('amount', v)} placeholder="50000" />
          </div>
          <Input label="Email" type="email" value={form.email} onChange={v => set('email', v)} placeholder="vendor@example.com" />
          <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
            <Button onClick={handleCreate} disabled={saving} fullWidth>{saving ? 'Adding…' : 'Add Vendor'}</Button>
            <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
          </div>
        </Modal>
      )}
    </AppLayout>
  );
}
