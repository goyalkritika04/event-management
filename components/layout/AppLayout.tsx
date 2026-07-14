'use client';
import { ReactNode, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

const NAV_ITEMS = (eventId?: string) => [
  { icon: '⚡', label: 'Events', href: '/events', always: true },
  ...(eventId ? [
    { icon: '📊', label: 'Dashboard', href: `/dashboard/${eventId}` },
    { icon: '✅', label: 'Tasks',     href: `/events/${eventId}/tasks` },
    { icon: '👥', label: 'Guests',    href: `/events/${eventId}/guests` },
    { icon: '🏪', label: 'Vendors',   href: `/events/${eventId}/vendors` },
  ] : []),
];

export default function AppLayout({ children, eventId }: { children: ReactNode; eventId?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { router.push('/auth/login'); return; }
    setUser({ name: localStorage.getItem('user_name') || 'User', role: localStorage.getItem('user_role') || 'organizer' });
  }, []);

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  const navItems = NAV_ITEMS(eventId);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)', fontFamily: 'var(--font)' }}>
      {/* Sidebar */}
      <aside style={{ width: '220px', background: 'var(--surface-1)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', flexShrink: 0, position: 'sticky', top: 0, height: '100vh' }}>
        {/* Logo */}
        <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '32px', height: '32px', background: 'linear-gradient(135deg, var(--accent), var(--accent-2))', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', flexShrink: 0 }}>⚡</div>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-1)', letterSpacing: '-0.3px' }}>EventOS</div>
              <div style={{ fontSize: '10px', color: 'var(--text-3)', marginTop: '1px' }}>Event Platform</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '10px 8px', overflowY: 'auto' }}>
          {eventId && <p style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.8px', padding: '8px 8px 4px' }}>Navigation</p>}
          {navItems.map(item => {
            const active = pathname === item.href;
            return (
              <button key={item.label} onClick={() => router.push(item.href)}
                style={{ display: 'flex', alignItems: 'center', gap: '9px', width: '100%', padding: '8px 10px', borderRadius: 'var(--radius-sm)', background: active ? 'var(--surface-3)' : 'transparent', color: active ? 'var(--text-1)' : 'var(--text-2)', border: active ? '1px solid var(--border-2)' : '1px solid transparent', cursor: 'pointer', fontSize: '13px', fontWeight: active ? 500 : 400, marginBottom: '2px', textAlign: 'left', transition: 'all 0.15s' }}>
                <span style={{ fontSize: '14px' }}>{item.icon}</span>
                <span>{item.label}</span>
                {active && <span style={{ marginLeft: 'auto', width: '4px', height: '4px', borderRadius: '50%', background: 'var(--accent)', flexShrink: 0 }} />}
              </button>
            );
          })}
        </nav>

        {/* User */}
        <div style={{ padding: '12px 8px', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px', borderRadius: 'var(--radius-sm)', background: 'var(--surface-2)', border: '1px solid var(--border)', marginBottom: '8px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), var(--accent-2))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, color: '#fff', flexShrink: 0 }}>{initials}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
              <div style={{ fontSize: '10px', color: 'var(--text-3)', textTransform: 'capitalize' }}>{user?.role}</div>
            </div>
          </div>
          <button onClick={() => { localStorage.clear(); router.push('/auth/login'); }}
            style={{ width: '100%', padding: '7px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-3)', fontSize: '12px', cursor: 'pointer', transition: 'all 0.15s' }}>
            Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, overflow: 'auto', minHeight: '100vh' }}>{children}</main>
    </div>
  );
}
