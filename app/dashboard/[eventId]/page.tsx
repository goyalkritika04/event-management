'use client';
import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import AppLayout from '@/components/layout/AppLayout';
import { Card, StatCard, ProgressBar } from '@/components/ui';
import type { DashboardData } from '@/types';

type Status = 'connecting' | 'connected' | 'error' | 'closed';
const logColor: Record<string, string> = { success: '#10C980', warning: '#F5A623', danger: '#EF4444', info: '#4F8EF7' };

export default function DashboardPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = use(params);
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [status, setStatus] = useState<Status>('connecting');

  useEffect(() => {
    const socket = new WebSocket(`ws://localhost:8000/ws/live-monitoring/${eventId}`);
    socket.onopen = () => setStatus('connected');
    socket.onmessage = (e) => { try { setData(JSON.parse(e.data)); } catch {} };
    socket.onerror = () => setStatus('error');
    socket.onclose = () => setStatus('closed');
    return () => socket.close();
  }, [eventId]);

  const progress = data?.progress_percentage ?? 0;
  const budgetPct = data && data.total_budget > 0 ? Math.round((data.total_spent / data.total_budget) * 100) : 0;
  const guestPct = data && data.total_guests > 0 ? Math.round((data.checked_in_guests / data.total_guests) * 100) : 0;

  const statusConfig = {
    connecting: { color: '#F5A623', label: 'Connecting…', dot: false },
    connected:  { color: '#10C980', label: 'Live',         dot: true  },
    error:      { color: '#EF4444', label: 'Error',        dot: false },
    closed:     { color: '#8A9BB5', label: 'Disconnected', dot: false },
  }[status];

  return (
    <AppLayout eventId={eventId}>
      {/* Topbar */}
      <div style={{ padding: '14px 28px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--surface-1)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div>
          <h1 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-1)' }}>{data?.event_title ?? 'Live Dashboard'}</h1>
          <p style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '1px', fontFamily: 'var(--mono)' }}>event/{eventId}</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: statusConfig.color, display: 'inline-block', boxShadow: statusConfig.dot ? `0 0 10px ${statusConfig.color}` : 'none', animation: statusConfig.dot ? 'pulse 2s infinite' : 'none' }} />
          <span style={{ fontSize: '12px', fontWeight: 500, color: statusConfig.color }}>{statusConfig.label}</span>
        </div>
      </div>
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.3}}`}</style>

      <div style={{ padding: '24px 28px', animation: 'fadeUp 0.3s ease' }}>
        {status === 'error' && (
          <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 'var(--radius)', padding: '20px', marginBottom: '20px' }}>
            <p style={{ color: 'var(--red)', fontWeight: 600, marginBottom: '4px' }}>Connection failed</p>
            <p style={{ color: 'var(--text-3)', fontSize: '12px' }}>Make sure your backend is running: <code style={{ fontFamily: 'var(--mono)', color: 'var(--text-2)' }}>uvicorn main:app --port 8000</code></p>
          </div>
        )}
        {!data && status === 'connecting' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-3)', fontSize: '13px', padding: '20px 0' }}>
            <div style={{ width: '16px', height: '16px', border: '2px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            Connecting to live stream…
          </div>
        )}

        {data && <>
          {/* Stat row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '16px' }}>
            <StatCard icon="📊" label="Progress" value={`${progress}%`} sub={`${data.completed_tasks} of ${data.total_tasks} tasks`} color={progress >= 75 ? 'var(--green)' : progress >= 40 ? 'var(--yellow)' : 'var(--red)'} />
            <StatCard icon="👥" label="Check-ins" value={`${data.checked_in_guests}/${data.total_guests}`} sub={`${guestPct}% arrived`} />
            <StatCard icon="💰" label="Budget Used" value={`₹${(data.total_spent/1000).toFixed(0)}k`} sub={`₹${(data.budget_remaining/1000).toFixed(0)}k remaining`} color={budgetPct > 90 ? 'var(--red)' : budgetPct > 70 ? 'var(--yellow)' : 'var(--text-1)'} />
            <StatCard icon="🏪" label="Vendors" value={`${data.vendors_on_site}/${data.total_vendors}`} sub={data.vendors_delayed > 0 ? `${data.vendors_delayed} delayed` : 'All on track'} color={data.vendors_delayed > 0 ? 'var(--yellow)' : 'var(--text-1)'} />
          </div>

          {/* Middle row */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px', marginBottom: '16px' }}>
            {/* Progress card */}
            <Card>
              <p style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '16px' }}>Event Progress</p>
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '48px', fontWeight: 700, color: 'var(--text-1)', lineHeight: 1, letterSpacing: '-2px' }}>{progress}<span style={{ fontSize: '22px', color: 'var(--text-3)', fontWeight: 400 }}>%</span></span>
                <span style={{ fontSize: '12px', color: 'var(--text-3)', paddingBottom: '8px' }}>{data.completed_tasks} of {data.total_tasks} complete</span>
              </div>
              <ProgressBar value={progress} color={`linear-gradient(90deg, var(--accent), var(--accent-2))`} height={8} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginTop: '16px' }}>
                {[
                  { label: 'Done', value: data.completed_tasks, color: 'var(--green)' },
                  { label: 'Active', value: data.total_tasks - data.completed_tasks - data.pending_tasks - data.delayed_tasks, color: 'var(--accent)' },
                  { label: 'Pending', value: data.pending_tasks, color: 'var(--yellow)' },
                  { label: 'Delayed', value: data.delayed_tasks, color: 'var(--red)' },
                ].map(s => (
                  <div key={s.label} style={{ textAlign: 'center', padding: '10px 8px', background: 'var(--surface-3)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                    <p style={{ fontSize: '18px', fontWeight: 700, color: s.color, letterSpacing: '-0.5px' }}>{s.value}</p>
                    <p style={{ fontSize: '10px', color: 'var(--text-3)', marginTop: '2px', fontWeight: 500 }}>{s.label}</p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Budget card */}
            <Card>
              <p style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '16px' }}>Budget</p>
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>Spent</span>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: budgetPct > 90 ? 'var(--red)' : budgetPct > 70 ? 'var(--yellow)' : 'var(--green)' }}>{budgetPct}%</span>
                </div>
                <ProgressBar value={budgetPct} color={budgetPct > 90 ? 'var(--red)' : budgetPct > 70 ? 'var(--yellow)' : 'var(--green)'} />
              </div>
              {[
                { label: 'Total', value: data.total_budget, color: 'var(--text-1)' },
                { label: 'Spent', value: data.total_spent, color: 'var(--yellow)' },
                { label: 'Left', value: data.budget_remaining, color: 'var(--green)' },
              ].map(r => (
                <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>{r.label}</span>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: r.color, fontFamily: 'var(--mono)' }}>₹{r.value.toLocaleString()}</span>
                </div>
              ))}
            </Card>
          </div>

          {/* Activity Feed */}
          <Card>
            <p style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '14px' }}>Live Activity Feed</p>
            <div style={{ display: 'flex', flexDirection: 'column', maxHeight: '200px', overflowY: 'auto' }}>
              {data.activity_logs.length === 0
                ? <p style={{ color: 'var(--text-3)', fontSize: '13px', padding: '10px 0' }}>No activity yet — create tasks, guests, or vendors to see logs</p>
                : data.activity_logs.map((log, i) => (
                  <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '9px 0', borderBottom: i < data.activity_logs.length - 1 ? '1px solid var(--border)' : 'none' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: logColor[log.category] || 'var(--text-3)', marginTop: '6px', flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '13px', color: 'var(--text-1)' }}>{log.message}</p>
                      <p style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '2px', fontFamily: 'var(--mono)' }}>{new Date(log.time).toLocaleTimeString()}</p>
                    </div>
                  </div>
                ))}
            </div>
          </Card>

          {/* Quick nav */}
          <div style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
            {[
              { label: '✅ Tasks', path: `/events/${eventId}/tasks` },
              { label: '👥 Guests', path: `/events/${eventId}/guests` },
              { label: '🏪 Vendors', path: `/events/${eventId}/vendors` },
            ].map(link => (
              <button key={link.path} onClick={() => router.push(link.path)}
                style={{ padding: '8px 16px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-2)', fontSize: '12px', fontWeight: 500, cursor: 'pointer', transition: 'all 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-2)'; e.currentTarget.style.color = 'var(--text-1)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)'; }}>
                {link.label}
              </button>
            ))}
          </div>
        </>}
      </div>
    </AppLayout>
  );
}
