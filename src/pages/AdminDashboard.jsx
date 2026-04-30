import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logoutAdmin } from '../store/authSlice';
import { fetchPendingAdvocates, verifyAdvocate, approveAdvocate, fetchAllAdvocates, fetchCounts } from '../store/adminSlice';

const BASE = 'http://192.168.11.64:5000';

const NAV = [
  { key: 'overview',  label: 'Overview',          icon: <GridIcon /> },
  { key: 'advocates', label: 'All Advocates',      icon: <ScaleIcon /> },
  { key: 'pending',   label: 'Pending Advocates',  icon: <ClockIcon /> },
  { key: 'verify',    label: 'Verify Documents',   icon: <ShieldIcon /> },
  { key: 'users',     label: 'All Users',          icon: <UsersIcon /> },
];

/* ─── SVG Icons ─────────────────────────────────────────── */
function GridIcon()   { return <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>; }
function ScaleIcon()  { return <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 3v18M3 9l9-6 9 6M5 21h14"/><path d="M5 12l-2 5h4l-2-5zM19 12l-2 5h4l-2-5z"/></svg>; }
function ClockIcon()  { return <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>; }
function ShieldIcon() { return <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 2l7 4v6c0 5-3.5 9-7 10C8.5 21 5 17 5 12V6l7-4z"/></svg>; }
function UsersIcon()  { return <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 014-4h4a4 4 0 014 4v2"/><path d="M16 3.13a4 4 0 010 7.75M21 21v-2a4 4 0 00-3-3.87"/></svg>; }
function SearchIcon() { return <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>; }
function XIcon()      { return <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>; }
function ArrowIcon()  { return <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>; }
function LogoutIcon() { return <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>; }
function MenuIcon()   { return <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>; }
function DocIcon()    { return <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/></svg>; }

/* ─── Document Preview Modal ────────────────────────────── */
function DocPreviewModal({ url, onClose }) {
  if (!url) return null;
  const isPdf = url.endsWith('.pdf');
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      style={{ background: 'rgba(20,30,50,0.7)', backdropFilter: 'blur(8px)' }} onClick={onClose}>
      <div className="relative rounded-2xl overflow-hidden w-full max-w-3xl shadow-2xl"
        style={{ maxHeight: '90vh', background: '#F4F6FB', border: '1px solid #C8D0DF' }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: '1px solid #C8D0DF' }}>
          <span className="text-sm font-semibold flex items-center gap-2" style={{ color: '#1E2A3A' }}><DocIcon /> Document Preview</span>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg transition-all"
            style={{ background: '#EDF0F7', border: '1px solid #C8D0DF', color: '#7A8898' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#C8D0DF'; e.currentTarget.style.color = '#E8405F'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#EDF0F7'; e.currentTarget.style.color = '#7A8898'; }}><XIcon /></button>
        </div>
        <div className="overflow-auto" style={{ maxHeight: 'calc(90vh - 56px)' }}>
          {isPdf ? <iframe src={url} title="doc" className="w-full" style={{ height: '75vh' }} />
                 : <img src={url} alt="doc" className="w-full object-contain" />}
        </div>
      </div>
    </div>
  );
}

/* ─── Main Layout ───────────────────────────────────────── */
export default function AdminDashboard() {
  const dispatch = useDispatch();
  const { adminUser } = useSelector(s => s.auth);
  const { counts } = useSelector(s => s.admin);
  const [active, setActive] = useState('overview');
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => { dispatch(fetchCounts()); }, [dispatch]);

  const pageTitle = NAV.find(n => n.key === active)?.label || '';

  return (
    <div className="min-h-screen flex" style={{ background: '#EDF0F7', fontFamily: "'Inter', sans-serif" }}>

      {/* ── Sidebar ── */}
      <aside className={`${collapsed ? 'w-16' : 'w-60'} flex flex-col shrink-0 transition-all duration-300`}
        style={{ background: '#2D3A52', borderRight: '1px solid #3D4E68', boxShadow: '2px 0 12px rgba(0,0,0,0.08)' }}>

        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5" style={{ borderBottom: '1px solid #C8D0DF' }}>
          <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-white font-black text-sm"
            style={{ background: 'linear-gradient(135deg,#FF6187,#E8405F)' }}>K</div>
          {!collapsed && <div>
            <p className="font-bold text-sm leading-none" style={{ color: '#F0F4FA' }}>Kavach</p>
            <p className="text-xs mt-0.5" style={{ color: '#A8B8CC' }}>Admin Console</p>
          </div>}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-2 space-y-0.5">
          {NAV.map(item => {
            const isActive = active === item.key;
            return (
              <button key={item.key} onClick={() => setActive(item.key)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 relative"
                style={isActive
                  ? { background: 'rgba(255,97,135,0.15)', color: '#FF6187', border: '1px solid rgba(255,97,135,0.3)' }
                  : { color: '#A8B8CC', border: '1px solid transparent' }}
                onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = '#3D4E68'; }}
                onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}>
                {isActive && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full" style={{ background: 'linear-gradient(#FF6187,#E8405F)' }} />}
                <span className="shrink-0">{item.icon}</span>
                {!collapsed && <span className="truncate">{item.label}</span>}
                {!collapsed && isActive && counts && item.key === 'pending' && (
                  <span className="ml-auto text-xs px-1.5 py-0.5 rounded-md font-semibold"
                    style={{ background: 'rgba(255,97,135,0.2)', color: '#FF6187' }}>
                    {counts.totalAdvocates}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="px-2 pb-4 space-y-0.5" style={{ borderTop: '1px solid #3D4E68', paddingTop: '12px' }}>
          <button onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all"
            style={{ color: '#A8B8CC' }}
            onMouseEnter={e => e.currentTarget.style.background = '#3D4E68'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <MenuIcon />{!collapsed && <span>Collapse</span>}
          </button>
          <button onClick={() => dispatch(logoutAdmin())}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all"
            style={{ color: '#FF6187' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,97,135,0.1)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <LogoutIcon />{!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Topbar */}
        <header className="flex items-center justify-between px-7 py-4 shrink-0"
          style={{ background: '#2D3A52', borderBottom: '1px solid #3D4E68', boxShadow: '0 1px 8px rgba(0,0,0,0.08)' }}>
          <div>
            <h1 className="font-bold text-lg leading-none" style={{ color: '#F0F4FA' }}>{pageTitle}</h1>
            <p className="text-xs mt-1" style={{ color: '#A8B8CC' }}>Kavach Admin Console</p>
          </div>
          <div className="flex items-center gap-3">
            {counts && (
              <div className="hidden sm:flex items-center gap-2">
                <MiniStat label="Advocates" value={counts.totalAdvocates} />
                <MiniStat label="Users"     value={counts.totalUsers} />
                <MiniStat label="Templates" value={counts.totalTemplates} />
              </div>
            )}
            <div className="flex items-center gap-2 pl-3" style={{ borderLeft: '1px solid #3D4E68' }}>
              <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold"
                style={{ background: 'linear-gradient(135deg,#FF6187,#E8405F)' }}>
                {adminUser?.name?.[0]?.toUpperCase() || 'A'}
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-semibold leading-none" style={{ color: '#F0F4FA' }}>{adminUser?.name || 'Admin'}</p>
                <p className="text-xs mt-0.5" style={{ color: '#A8B8CC' }}>{adminUser?.email || ''}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6" style={{ background: '#EDF0F7' }}>
          {active === 'overview'  && <Overview onNavigate={setActive} />}
          {active === 'advocates' && <AllAdvocates />}
          {active === 'pending'   && <PendingAdvocates />}
          {active === 'verify'    && <VerifyDocuments />}
          {active === 'users'     && <AllUsers />}
        </main>
      </div>
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg"
      style={{ background: 'rgba(255,97,135,0.08)', border: '1px solid rgba(255,97,135,0.15)' }}>
      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: '#FF6187' }} />
      <span className="text-xs" style={{ color: '#8A96A8' }}>{label}</span>
      <span className="text-xs font-bold" style={{ color: '#FF9AB0' }}>{value ?? '—'}</span>
    </div>
  );
}

/* ─── Overview ──────────────────────────────────────────── */
function Overview({ onNavigate }) {
  const dispatch = useDispatch();
  const { counts, countsLoading, countsError } = useSelector(s => s.admin);
  useEffect(() => { if (!counts) dispatch(fetchCounts()); }, [dispatch, counts]);

  if (countsLoading || !counts) return <PageSpinner />;
  if (countsError) return <PageError msg={countsError} />;

  const cards = [
    { label: 'Total Advocates', value: counts.totalAdvocates, nav: 'advocates', grad: 'linear-gradient(135deg,#FF6187,#E8405F)', shadow: 'rgba(255,97,135,0.25)', sub: 'Registered lawyers' },
    { label: 'Total Users',     value: counts.totalUsers,     nav: 'users',      grad: 'linear-gradient(135deg,#E8405F,#C42D4A)', shadow: 'rgba(232,64,95,0.25)',  sub: 'Platform clients' },
    { label: 'Total Templates', value: counts.totalTemplates, nav: null,          grad: 'linear-gradient(135deg,#C42D4A,#A01F38)', shadow: 'rgba(196,45,74,0.25)',   sub: 'Legal documents' },
  ];

  return (
    <div className="space-y-7">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {cards.map(c => (
          <div key={c.label} onClick={() => c.nav && onNavigate(c.nav)}
            className={`relative overflow-hidden rounded-2xl p-6 group transition-all hover:-translate-y-0.5 ${c.nav ? 'cursor-pointer' : ''}`}
            style={{ background: '#F4F6FB', border: '1px solid #C8D0DF', boxShadow: `0 4px 24px ${c.shadow}` }}>
            <div className="relative">
              <div className="flex items-start justify-between mb-4">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center shadow-lg" style={{ background: c.grad }}>
                  <span className="text-white text-base font-black">{c.value ?? 0}</span>
                </div>
                {c.nav && (
                  <span className="flex items-center gap-1 text-xs transition-colors" style={{ color: '#5A6A82' }}
                    onMouseEnter={e => e.currentTarget.style.color = '#FF6187'}
                    onMouseLeave={e => e.currentTarget.style.color = '#5A6A82'}>
                    View all <ArrowIcon />
                  </span>
                )}
              </div>
              <p className="text-3xl font-black" style={{ color: '#1E2A3A' }}>{c.value ?? 0}</p>
              <p className="text-sm font-semibold mt-1" style={{ color: '#1E2A3A' }}>{c.label}</p>
              <p className="text-xs mt-0.5" style={{ color: '#5A6A82' }}>{c.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent users */}
      <div className="rounded-2xl overflow-hidden" style={{ background: '#F4F6FB', border: '1px solid #C8D0DF', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid #C8D0DF' }}>
          <div>
            <p className="font-bold text-sm" style={{ color: '#1E2A3A' }}>Recent Users</p>
            <p className="text-xs mt-0.5" style={{ color: '#5A6A82' }}>{counts.users?.length || 0} registered</p>
          </div>
          <button onClick={() => onNavigate('users')}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all hover:opacity-80"
            style={{ background: 'rgba(255,97,135,0.12)', color: '#FF6187', border: '1px solid rgba(255,97,135,0.25)' }}>
            View all <ArrowIcon />
          </button>
        </div>
        <div>
          {(counts.users || []).slice(0, 6).map((u, i) => (
            <div key={u._id} className="flex items-center gap-4 px-6 py-3.5 transition-colors"
              style={{ borderBottom: i < 5 ? '1px solid #E8ECF4' : 'none' }}
              onMouseEnter={e => e.currentTarget.style.background = '#E4E8F2'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <div className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 text-white"
                style={{ background: `hsl(${(i * 47 + 330) % 360},60%,45%)` }}>
                {u.fullName?.[0]?.toUpperCase() || u.email?.[0]?.toUpperCase() || '?'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: '#1E2A3A' }}>{u.fullName || <span className="italic" style={{ color: '#5A6A82' }}>No name</span>}</p>
                <p className="text-xs truncate" style={{ color: '#5A6A82' }}>{u.email}</p>
              </div>
              <span className="text-xs shrink-0 font-mono" style={{ color: '#5A6A82' }}>{u.mobile}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── All Users ─────────────────────────────────────────── */
function AllUsers() {
  const dispatch = useDispatch();
  const { counts, countsLoading, countsError } = useSelector(s => s.admin);
  const [search, setSearch] = useState('');
  useEffect(() => { if (!counts) dispatch(fetchCounts()); }, [dispatch, counts]);

  if (countsLoading || !counts) return <PageSpinner />;
  if (countsError) return <PageError msg={countsError} />;

  const users = counts.users || [];
  const filtered = users.filter(u =>
    !search ||
    u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.mobile?.includes(search)
  );

  return (
    <div className="space-y-5">
      <SearchBar value={search} onChange={setSearch} placeholder="Search users by name, email, mobile…" count={filtered.length} unit="user" />
      {!filtered.length ? <PageEmpty msg="No users found." /> : (
        <div className="rounded-2xl overflow-hidden" style={{ background: '#F4F6FB', border: '1px solid #C8D0DF', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid #C8D0DF', background: '#E4E8F2' }}>
                {['#', 'User', 'Email', 'Mobile'].map(h => (
                  <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-widest" style={{ color: '#5A6A82' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((u, i) => (
                <tr key={u._id} className="transition-colors"
                  style={{ borderBottom: i < filtered.length - 1 ? '1px solid #E8ECF4' : 'none' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#E4E8F2'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td className="px-5 py-3.5 text-xs font-mono" style={{ color: '#8A96A8' }}>{String(i + 1).padStart(2, '0')}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold text-white shrink-0"
                        style={{ background: `hsl(${(i * 47 + 330) % 360},60%,45%)` }}>
                        {u.fullName?.[0]?.toUpperCase() || u.email?.[0]?.toUpperCase() || '?'}
                      </div>
                      <span className="font-medium" style={{ color: '#1E2A3A' }}>{u.fullName || <span className="italic text-xs" style={{ color: '#5A6A82' }}>No name</span>}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-xs" style={{ color: '#5A6A82' }}>{u.email}</td>
                  <td className="px-5 py-3.5 text-xs font-mono" style={{ color: '#5A6A82' }}>{u.mobile}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ─── All Advocates ─────────────────────────────────────── */
function AllAdvocates() {
  const dispatch = useDispatch();
  const { allAdvocates: data, loading, error } = useSelector(s => s.admin);
  const [search, setSearch] = useState('');
  const [drawer, setDrawer] = useState(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => { dispatch(fetchAllAdvocates()); }, [dispatch]);

  const filtered = data.filter(a =>
    !search ||
    a.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    a.email?.toLowerCase().includes(search.toLowerCase()) ||
    a.mobile?.includes(search) ||
    a.city?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <PageSpinner />;
  if (error) return <PageError msg={error} />;

  return (
    <>
      <DocPreviewModal url={preview} onClose={() => setPreview(null)} />
      <AdvocateDrawer adv={drawer} onClose={() => setDrawer(null)} onPreview={setPreview} />
      <div className="space-y-5">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by name, email, mobile, city…" count={filtered.length} unit="advocate" />
        {!filtered.length ? <PageEmpty msg="No advocates found." /> : (
          <div className="rounded-2xl overflow-hidden" style={{ background: '#F4F6FB', border: '1px solid #C8D0DF', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid #C8D0DF', background: '#E4E8F2' }}>
                  {['Advocate', 'Practice', 'Location', 'Fee', 'Stats', 'Status', ''].map(h => (
                    <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold uppercase tracking-widest whitespace-nowrap" style={{ color: '#5A6A82' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((adv, i) => (
                  <tr key={adv._id} className="transition-colors cursor-pointer" onClick={() => setDrawer(adv)}
                    style={{ borderBottom: i < filtered.length - 1 ? '1px solid #E8ECF4' : 'none' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#E4E8F2'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {adv.profilePicAdvocate
                          ? <img src={`${BASE}/${adv.profilePicAdvocate}`} alt="" className="w-9 h-9 rounded-xl object-cover shrink-0" style={{ border: '1px solid #C8D0DF' }} />
                          : <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white shrink-0"
                              style={{ background: `hsl(${(i * 47 + 330) % 360},60%,45%)` }}>
                              {adv.fullName?.[0]?.toUpperCase()}
                            </div>
                        }
                        <div className="min-w-0">
                          <p className="font-semibold text-sm truncate max-w-[140px]" style={{ color: '#1E2A3A' }}>{adv.fullName}</p>
                          <p className="text-xs truncate max-w-[140px]" style={{ color: '#5A6A82' }}>{adv.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      {adv.practiceAreas?.[0]
                        ? <span className="text-xs px-2.5 py-1 rounded-lg font-medium"
                            style={{ background: 'rgba(255,97,135,0.12)', color: '#FF9AB0', border: '1px solid rgba(255,97,135,0.25)' }}>
                            {adv.practiceAreas[0]}
                          </span>
                        : <span className="text-xs" style={{ color: '#8A96A8' }}>—</span>}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-xs" style={{ color: '#1E2A3A' }}>{adv.city}</p>
                      <p className="text-xs" style={{ color: '#5A6A82' }}>{adv.state}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-mono" style={{ color: '#1E2A3A' }}>
                      {adv.perDocumentFee ? `₹${adv.perDocumentFee.toLocaleString()}` : '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-3 text-xs" style={{ color: '#5A6A82' }}>
                        <span>{adv.totalUsers ?? 0} users</span>
                        <span>{adv.totalTemplates ?? 0} docs</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5"><StatusBadge value={adv.approvalStatus} /></td>
                    <td className="px-5 py-3.5 transition-colors" style={{ color: '#8A96A8' }}
                      onMouseEnter={e => e.currentTarget.style.color = '#FF6187'}
                      onMouseLeave={e => e.currentTarget.style.color = '#9AA4B4'}><ArrowIcon /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

/* ─── Advocate Drawer ───────────────────────────────────── */
function AdvocateDrawer({ adv, onClose, onPreview }) {
  if (!adv) return null;
  const docs = adv.documents || {};
  const docList = [
    { label: 'Aadhaar Front', path: docs.aadhaarFront },
    { label: 'Aadhaar Back',  path: docs.aadhaarBack },
    { label: 'PAN Card',      path: docs.panCard },
    { label: 'Bar Council',   path: docs.barCouncilCertificate },
  ];
  const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

  return (
    <div className="fixed inset-0 z-50 flex" onClick={onClose}
      style={{ background: 'rgba(20,30,50,0.6)', backdropFilter: 'blur(4px)' }}>
      <div className="ml-auto h-full w-full max-w-lg flex flex-col overflow-hidden"
        style={{ background: '#F4F6FB', borderLeft: '1px solid #C8D0DF', boxShadow: '-8px 0 40px rgba(0,0,0,0.12)' }}
        onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="relative px-6 py-6 shrink-0" style={{ borderBottom: '1px solid #C8D0DF', background: '#EDF0F7' }}>
          <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg,rgba(255,97,135,0.12),rgba(232,64,95,0.06))' }} />
          <div className="relative flex items-center gap-4">
            {adv.profilePicAdvocate
              ? <img src={`${BASE}/${adv.profilePicAdvocate}`} alt="" className="w-14 h-14 rounded-2xl object-cover shrink-0 shadow-md" style={{ border: '2px solid #C8D0DF' }} />
              : <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-black text-white shrink-0 shadow-md"
                  style={{ background: 'linear-gradient(135deg,#FF6187,#E8405F)' }}>
                  {adv.fullName?.[0]?.toUpperCase()}
                </div>
            }
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="font-bold text-lg truncate" style={{ color: '#1E2A3A' }}>{adv.fullName}</h2>
                <StatusBadge value={adv.approvalStatus} />
              </div>
              <p className="text-sm truncate" style={{ color: '#5A6A82' }}>{adv.email}</p>
              <p className="text-xs font-mono mt-0.5" style={{ color: '#8A96A8' }}>{adv.mobile}</p>
            </div>
            <button onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-xl transition-all shrink-0"
              style={{ background: '#F4F6FB', border: '1px solid #C8D0DF', color: '#7A8898' }}
              onMouseEnter={e => { e.currentTarget.style.background = '#C8D0DF'; e.currentTarget.style.color = '#FF9AB0'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#EDF0F7'; e.currentTarget.style.color = '#7A8898'; }}>
              <XIcon />
            </button>
          </div>
          {/* Quick stats */}
          <div className="relative flex gap-3 mt-4">
            {[
              { label: 'Users',     value: adv.totalUsers ?? 0 },
              { label: 'Templates', value: adv.totalTemplates ?? 0 },
              { label: 'Fee/Doc',   value: adv.perDocumentFee ? `₹${adv.perDocumentFee.toLocaleString()}` : '—' },
            ].map(s => (
              <div key={s.label} className="flex-1 rounded-xl px-3 py-2.5 text-center"
                style={{ background: '#F4F6FB', border: '1px solid #C8D0DF' }}>
                <p className="font-bold text-sm" style={{ color: '#1E2A3A' }}>{s.value}</p>
                <p className="text-xs mt-0.5" style={{ color: '#8A96A8' }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-auto px-6 py-5 space-y-6">

          <DrawerSection title="Personal">
            <div className="grid grid-cols-2 gap-2.5">
              <DField label="Gender" value={adv.gender} />
              <DField label="Date of Birth" value={adv.dateOfBirth ? new Date(adv.dateOfBirth).toLocaleDateString('en-IN') : null} />
              <DField label="City" value={adv.city} />
              <DField label="State" value={adv.state} />
              <DField label="Pincode" value={adv.pincode} />
              <DField label="Office" value={adv.officeAddress} />
            </div>
          </DrawerSection>

          <DrawerSection title="Professional">
            <div className="grid grid-cols-2 gap-2.5 mb-3">
              <DField label="Bar Council No." value={adv.barCouncilNumber} />
              <DField label="Bar State" value={adv.barCouncilState} />
              <DField label="Enrollment Year" value={adv.yearOfEnrollment} />
              <DField label="Aadhaar" value={adv.aadhaarNumber} />
              <DField label="PAN" value={adv.panNumber} />
            </div>
            {adv.practiceAreas?.length > 0 && (
              <div className="mb-3">
                <p className="text-xs mb-2 uppercase tracking-widest font-semibold" style={{ color: '#5A6A82' }}>Practice Areas</p>
                <div className="flex flex-wrap gap-1.5">
                  {adv.practiceAreas.map(a => <LTag key={a} label={a} color="warm" />)}
                </div>
              </div>
            )}
            {adv.categories?.length > 0 && (
              <div>
                <p className="text-xs mb-2 uppercase tracking-widest font-semibold" style={{ color: '#5A6A82' }}>Categories</p>
                <div className="flex flex-wrap gap-1.5">
                  {adv.categories.map(c => <LTag key={c} label={c} color="gray" />)}
                </div>
              </div>
            )}
          </DrawerSection>

          <DrawerSection title="Availability">
            <div className="flex gap-2 mb-3">
              <DField label="From" value={adv.availableHours?.from} />
              <DField label="To" value={adv.availableHours?.to} />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {days.map(d => (
                <span key={d} className="text-xs px-2.5 py-1 rounded-lg font-medium"
                  style={adv.availableDays?.includes(d)
                    ? { background: 'rgba(255,97,135,0.15)', color: '#FF6187', border: '1px solid rgba(255,97,135,0.3)' }
                    : { background: '#F4F6FB', color: '#9AA4B4', border: '1px solid #C8D0DF' }}>
                  {d.slice(0, 3)}
                </span>
              ))}
            </div>
          </DrawerSection>

          {adv.bankDetails && (
            <DrawerSection title="Bank Details">
              <div className="grid grid-cols-2 gap-2.5">
                <DField label="Account Holder" value={adv.bankDetails.accountHolderName} />
                <DField label="Bank" value={adv.bankDetails.bankName} />
                <DField label="Account No." value={adv.bankDetails.accountNumber} />
                {adv.bankDetails.upiId && <DField label="UPI ID" value={adv.bankDetails.upiId} />}
              </div>
            </DrawerSection>
          )}

          <DrawerSection title="Documents">
            <div className="grid grid-cols-2 gap-3">
              {docList.map(({ label, path }) => {
                const url = path ? `${BASE}/${path}` : null;
                const isPdf = path?.endsWith('.pdf');
                return (
                  <button key={label} onClick={() => url && onPreview(url)} disabled={!url}
                    className="group relative rounded-xl overflow-hidden transition-all"
                    style={{ height: 90, border: url ? '1px solid #C8D0DF' : '1px dashed #C8D0DF', background: '#E4E8F2' }}>
                    {url && !isPdf && <img src={url} alt={label} className="w-full h-full object-cover group-hover:opacity-90 transition-opacity" />}
                    {url && isPdf && <div className="w-full h-full flex items-center justify-center" style={{ color: '#5A6A82' }}><DocIcon /></div>}
                    {!url && <div className="w-full h-full flex items-center justify-center text-xl" style={{ color: '#8A96A8' }}>—</div>}
                    <div className="absolute bottom-0 left-0 right-0 px-2 py-1.5" style={{ background: 'linear-gradient(transparent,rgba(20,30,50,0.6))' }}>
                      <p className="text-white text-xs font-medium truncate">{label}</p>
                    </div>
                    {url && (
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                        style={{ background: 'rgba(255,97,135,0.2)' }}>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-lg text-white shadow"
                          style={{ background: '#FF6187' }}>Preview</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </DrawerSection>

          <DrawerSection title="Status">
            <div className="grid grid-cols-2 gap-2.5">
              <DField label="Document Status" value={adv.documentStatus} />
              <DField label="Approval Status" value={adv.approvalStatus} />
              <DField label="Email Verified" value={adv.isEmailVerified ? 'Yes' : 'No'} />
              <DField label="Mobile Verified" value={adv.isMobileVerified ? 'Yes' : 'No'} />
            </div>
            {adv.rejectionReason && (
              <div className="mt-3 rounded-xl px-3 py-2.5 text-sm"
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}>
                Rejection: {adv.rejectionReason}
              </div>
            )}
          </DrawerSection>
        </div>
      </div>
    </div>
  );
}

/* ─── Pending Advocates ─────────────────────────────────── */
function PendingAdvocates() {
  const dispatch = useDispatch();
  const { pendingAdvocates: data, loading, error } = useSelector(s => s.admin);
  useEffect(() => { dispatch(fetchPendingAdvocates()); }, [dispatch]);

  if (loading) return <PageSpinner />;
  if (error) return <PageError msg={error} />;
  if (!data.length) return <PageEmpty msg="No pending advocate requests." />;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {data.map((adv, i) => (
        <div key={adv._id} className="rounded-2xl overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md"
          style={{ background: '#F4F6FB', border: '1px solid #C8D0DF', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <div className="px-5 py-4 flex items-center gap-3"
            style={{ borderBottom: '1px solid #C8D0DF', background: 'rgba(255,97,135,0.05)' }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white shrink-0"
              style={{ background: `hsl(${(i * 47 + 330) % 360},60%,45%)` }}>
              {adv.fullName?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-sm truncate" style={{ color: '#1E2A3A' }}>{adv.fullName}</p>
              <p className="text-xs truncate" style={{ color: '#5A6A82' }}>{adv.email}</p>
            </div>
            <StatusBadge value={adv.approvalStatus} />
          </div>
          <div className="px-5 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <DField label="Mobile" value={adv.mobile} />
              <DField label="Gender" value={adv.gender} />
              <DField label="City" value={adv.city} />
              <DField label="State" value={adv.state} />
              <DField label="Enrollment" value={adv.yearOfEnrollment} />
              <DField label="Bar State" value={adv.barCouncilState} />
            </div>
            {adv.practiceAreas?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {adv.practiceAreas.map(a => <LTag key={a} label={a} color="warm" />)}
              </div>
            )}
            <StatusBadge value={adv.documentStatus} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Verify Documents ──────────────────────────────────── */
function VerifyDocuments() {
  const dispatch = useDispatch();
  const { pendingAdvocates: advocates, loading, error, verifying, approving, verifiedIds } = useSelector(s => s.admin);
  const [preview, setPreview] = useState(null);
  useEffect(() => { dispatch(fetchPendingAdvocates()); }, [dispatch]);

  if (loading) return <PageSpinner />;
  if (error) return <PageError msg={error} />;
  if (!advocates.length) return <PageEmpty msg="No advocates pending document verification." />;

  return (
    <>
      <DocPreviewModal url={preview} onClose={() => setPreview(null)} />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {advocates.map((adv, i) => {
          const docs = adv.documents || {};
          const isVerified = verifiedIds.includes(adv._id);
          const docList = [
            { label: 'Aadhaar Front', path: docs.aadhaarFront },
            { label: 'Aadhaar Back',  path: docs.aadhaarBack },
            { label: 'PAN Card',      path: docs.panCard },
            { label: 'Bar Council',   path: docs.barCouncilCertificate },
          ];
          return (
            <div key={adv._id} className="rounded-2xl overflow-hidden"
              style={{ background: '#F4F6FB', border: '1px solid #C8D0DF', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
              <div className="px-5 py-4 flex items-center justify-between"
                style={{ borderBottom: '1px solid #C8D0DF', background: 'rgba(255,97,135,0.05)' }}>
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white shrink-0"
                    style={{ background: `hsl(${(i * 47 + 330) % 360},60%,45%)` }}>
                    {adv.fullName?.[0]?.toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate" style={{ color: '#1E2A3A' }}>{adv.fullName}</p>
                    <p className="text-xs truncate" style={{ color: '#5A6A82' }}>{adv.email}</p>
                  </div>
                </div>
                <StatusBadge value={adv.documentStatus} />
              </div>
              <div className="px-5 py-4 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {docList.map(({ label, path }) => {
                    const url = path ? `${BASE}/${path}` : null;
                    const isPdf = path?.endsWith('.pdf');
                    return (
                      <button key={label} onClick={() => url && setPreview(url)} disabled={!url}
                        className="group relative rounded-xl overflow-hidden transition-all"
                        style={{ height: 88, border: url ? '1px solid #C8D0DF' : '1px dashed #C8D0DF', background: '#E4E8F2' }}>
                        {url && !isPdf && <img src={url} alt={label} className="w-full h-full object-cover group-hover:opacity-90 transition-opacity" />}
                        {url && isPdf && <div className="w-full h-full flex items-center justify-center" style={{ color: '#5A6A82' }}><DocIcon /></div>}
                        {!url && <div className="w-full h-full flex items-center justify-center" style={{ color: '#8A96A8' }}>—</div>}
                        <div className="absolute bottom-0 left-0 right-0 px-2 py-1.5" style={{ background: 'linear-gradient(transparent,rgba(20,30,50,0.6))' }}>
                          <p className="text-white text-xs font-medium truncate">{label}</p>
                        </div>
                        {url && (
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                            style={{ background: 'rgba(255,97,135,0.2)' }}>
                            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg text-white"
                              style={{ background: '#FF6187' }}>Preview</span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-2">
                  <DField label="Mobile" value={adv.mobile} />
                  <DField label="Bar No." value={adv.barCouncilNumber} />
                  <DField label="PAN" value={adv.panNumber} />
                </div>
                {!isVerified ? (
                  <button onClick={() => dispatch(verifyAdvocate(adv._id))} disabled={verifying === adv._id}
                    className="w-full py-2.5 rounded-xl text-sm font-semibold transition-all active:scale-95 flex items-center justify-center gap-2"
                    style={{ background: '#F4F6FB', border: '1px solid #C8D0DF', color: '#5A6A82' }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#C8D0DF'; e.currentTarget.style.color = '#1E2A3A'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = '#F4F6FB'; e.currentTarget.style.color = '#5A6A82'; }}>
                    {verifying === adv._id ? <><Spin /> Verifying…</> : '✓ Verify Documents'}
                  </button>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 rounded-xl px-3 py-2.5"
                      style={{ background: 'rgba(255,97,135,0.1)', border: '1px solid rgba(255,97,135,0.25)' }}>
                      <span className="text-sm" style={{ color: '#FF9AB0' }}>✓</span>
                      <span className="text-xs font-medium" style={{ color: '#FF9AB0' }}>Documents verified — ready to approve</span>
                    </div>
                    <button onClick={() => dispatch(approveAdvocate(adv._id))} disabled={approving === adv._id}
                      className="w-full py-2.5 rounded-xl text-sm font-semibold transition-all active:scale-95 flex items-center justify-center gap-2 text-white"
                      style={{ background: 'linear-gradient(135deg,#FF6187,#E8405F)' }}>
                      {approving === adv._id ? <><Spin /> Approving…</> : '✓ Approve Advocate'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

/* ─── Shared small components ───────────────────────────── */
function DrawerSection({ title, children }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#5A6A82' }}>{title}</p>
      {children}
    </div>
  );
}

function DField({ label, value }) {
  return (
    <div className="rounded-xl px-3 py-2.5" style={{ background: '#F4F6FB', border: '1px solid #C8D0DF' }}>
      <p className="text-xs leading-none mb-1" style={{ color: '#8A96A8' }}>{label}</p>
      <p className="text-xs font-medium truncate" style={{ color: '#1E2A3A' }}>{value ?? '—'}</p>
    </div>
  );
}

function LTag({ label, color }) {
  const styles = {
    warm: { background: 'rgba(255,97,135,0.12)', color: '#FF9AB0', border: '1px solid rgba(255,97,135,0.25)' },
    gray: { background: '#F4F6FB', color: '#7A8898', border: '1px solid #C8D0DF' },
  };
  return <span className="text-xs px-2.5 py-1 rounded-lg font-medium" style={styles[color] || styles.gray}>{label}</span>;
}

function StatusBadge({ value }) {
  const map = {
    pending:        { bg: 'rgba(234,179,8,0.12)',  color: '#92700A', border: 'rgba(234,179,8,0.35)' },
    pending_review: { bg: 'rgba(249,115,22,0.12)', color: '#C05A10', border: 'rgba(249,115,22,0.35)' },
    approved:       { bg: 'rgba(34,197,94,0.12)',  color: '#166534', border: 'rgba(34,197,94,0.35)' },
    rejected:       { bg: 'rgba(239,68,68,0.12)',  color: '#991B1B', border: 'rgba(239,68,68,0.35)' },
  };
  const s = map[value] || { bg: '#F4F6FB', color: '#7A8898', border: '#C8D0DF' };
  return (
    <span className="text-xs font-semibold px-2.5 py-1 rounded-lg whitespace-nowrap"
      style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}>
      {value?.replace('_', ' ') || '—'}
    </span>
  );
}

function SearchBar({ value, onChange, placeholder, count, unit }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex-1 max-w-md">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: '#9AA4B4' }}><SearchIcon /></span>
        <input type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl outline-none transition-all"
          style={{ background: '#F4F6FB', border: '1px solid #C8D0DF', color: '#1E2A3A', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}
          onFocus={e => e.target.style.borderColor = '#FF6187'}
          onBlur={e => e.target.style.borderColor = '#C8D0DF'} />
      </div>
      <span className="text-sm" style={{ color: '#5A6A82' }}>{count} {unit}{count !== 1 ? 's' : ''}</span>
    </div>
  );
}

function Spin() {
  return <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>;
}

function PageSpinner() {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-3">
      <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: '#C8D0DF', borderTopColor: '#FF6187' }} />
      <p className="text-sm" style={{ color: '#5A6A82' }}>Loading…</p>
    </div>
  );
}

function PageError({ msg }) {
  return (
    <div className="rounded-2xl px-5 py-4 text-sm"
      style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}>
      {msg}
    </div>
  );
}

function PageEmpty({ msg }) {
  return (
    <div className="rounded-2xl px-6 py-20 text-center"
      style={{ background: '#F4F6FB', border: '1px solid #C8D0DF' }}>
      <p className="text-sm" style={{ color: '#8A96A8' }}>{msg}</p>
    </div>
  );
}
