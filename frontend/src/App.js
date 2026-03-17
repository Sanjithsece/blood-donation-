import { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { authAPI, donorAPI, requestAPI } from './api';

// ─── Auth Context ─────────────────────────────────────────────────────────────
const AuthContext = createContext(null);
const useAuth = () => useContext(AuthContext);

function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const u = localStorage.getItem('user');
    return u ? JSON.parse(u) : null;
  });

  const login = (userData) => {
    localStorage.setItem('token', userData.token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

// ─── CSS ─────────────────────────────────────────────────────────────────────
const GlobalCSS = () => (
  <style>{`
    :root {
      --red:     #E8192C;
      --red-dark:#B01020;
      --red-glow:rgba(232,25,44,0.18);
      --bg:      #0D0D0D;
      --bg2:     #141414;
      --bg3:     #1C1C1C;
      --border:  #2A2A2A;
      --text:    #F0EDE8;
      --muted:   #6B6560;
      --accent:  #FF6B6B;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: var(--bg); color: var(--text); font-family: 'DM Sans', sans-serif; min-height: 100vh; }
    h1,h2,h3,h4 { font-family: 'Syne', sans-serif; }
    ::-webkit-scrollbar { width: 5px; } ::-webkit-scrollbar-track { background: var(--bg); } ::-webkit-scrollbar-thumb { background: var(--red); border-radius: 3px; }
    a { color: inherit; text-decoration: none; }

    .btn { font-family: 'Syne', sans-serif; font-size: 13px; font-weight: 700; padding: 10px 20px; border-radius: 6px; cursor: pointer; border: none; transition: all .15s; letter-spacing: .03em; }
    .btn-red { background: var(--red); color: #fff; } .btn-red:hover { background: var(--red-dark); transform: translateY(-1px); }
    .btn-outline { background: transparent; border: 1px solid var(--border); color: var(--text); } .btn-outline:hover { border-color: var(--red); color: var(--red); }
    .btn-ghost { background: var(--bg3); color: var(--text); } .btn-ghost:hover { background: #252525; }

    .card { background: var(--bg2); border: 1px solid var(--border); border-radius: 12px; padding: 20px; }
    .input { width: 100%; background: var(--bg3); border: 1px solid var(--border); color: var(--text); font-family: 'DM Sans', sans-serif; font-size: 13px; padding: 10px 14px; border-radius: 8px; outline: none; transition: border-color .15s; }
    .input:focus { border-color: var(--red); }
    .input::placeholder { color: var(--muted); }
    select.input option { background: var(--bg3); }

    .badge { font-family: 'Syne', sans-serif; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 4px; letter-spacing: .04em; }
    .badge-red    { background: var(--red-glow); color: var(--red); border: 1px solid rgba(232,25,44,.3); }
    .badge-orange { background: rgba(251,146,60,.15); color: #FB923C; border: 1px solid rgba(251,146,60,.3); }
    .badge-green  { background: rgba(52,211,153,.12); color: #34D399; border: 1px solid rgba(52,211,153,.25); }
    .badge-blue   { background: rgba(96,165,250,.12); color: #60A5FA; border: 1px solid rgba(96,165,250,.25); }

    .pulse { animation: pulse 2s ease infinite; }
    @keyframes pulse { 0%,100% { box-shadow: 0 0 0 0 rgba(232,25,44,.4); } 50% { box-shadow: 0 0 0 10px rgba(232,25,44,0); } }

    .fade-in { animation: fadeIn .35s ease both; }
    @keyframes fadeIn { from { opacity:0; transform: translateY(8px); } to { opacity:1; transform: none; } }

    .blood-drop { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; background: var(--red-glow); border-radius: 50% 50% 50% 0; transform: rotate(-45deg); font-size: 16px; border: 1px solid rgba(232,25,44,.3); }
    .blood-drop span { transform: rotate(45deg); }
  `}</style>
);

// ─── Navbar ───────────────────────────────────────────────────────────────────
function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav style={{ background: 'var(--bg2)', borderBottom: '1px solid var(--border)', padding: '0 24px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100 }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 32, height: 32, background: 'var(--red)', borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ transform: 'rotate(45deg)', fontSize: 14 }}>🩸</span>
        </div>
        <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 18, color: '#fff', letterSpacing: '-.02em' }}>BloodLink</span>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {!user ? (
          <>
            <Link to="/requests"><button className="btn btn-ghost" style={{ fontSize: 12 }}>View Requests</button></Link>
            <Link to="/login"><button className="btn btn-outline" style={{ fontSize: 12 }}>Login</button></Link>
            <Link to="/register"><button className="btn btn-red" style={{ fontSize: 12 }}>Register</button></Link>
          </>
        ) : (
          <>
            {user.role === 'hospital' && <Link to="/dashboard/hospital"><button className="btn btn-ghost" style={{ fontSize: 12 }}>Dashboard</button></Link>}
            {user.role === 'donor' && <Link to="/dashboard/donor"><button className="btn btn-ghost" style={{ fontSize: 12 }}>My Profile</button></Link>}
            <Link to="/requests"><button className="btn btn-ghost" style={{ fontSize: 12 }}>Requests</button></Link>
            <div style={{ width: 1, height: 20, background: 'var(--border)' }} />
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>{user.name}</span>
            <button className="btn btn-outline" style={{ fontSize: 11, padding: '6px 12px' }} onClick={() => { logout(); navigate('/'); }}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}

// ─── Home Page ────────────────────────────────────────────────────────────────
function HomePage() {
  const [stats, setStats] = useState(null);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    requestAPI.getStats().then(r => setStats(r.data)).catch(() => {});
    requestAPI.getAll({ urgency: 'critical', status: 'open' }).then(r => setRequests(r.data.slice(0, 3))).catch(() => {});
  }, []);

  return (
    <div className="fade-in">
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, #0D0D0D 0%, #1A0508 50%, #0D0D0D 100%)', borderBottom: '1px solid var(--border)', padding: '80px 24px 60px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '20%', left: '50%', transform: 'translateX(-50%)', width: 400, height: 400, background: 'radial-gradient(circle, rgba(232,25,44,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ fontFamily: 'Syne', fontSize: 11, fontWeight: 700, letterSpacing: '.2em', color: 'var(--red)', marginBottom: 16, textTransform: 'uppercase' }}>
          Tata 1mg × Emergency Platform
        </div>
        <h1 style={{ fontFamily: 'Syne', fontSize: 'clamp(36px,6vw,72px)', fontWeight: 800, lineHeight: 1.05, marginBottom: 20, letterSpacing: '-.03em' }}>
          Every Second <span style={{ color: 'var(--red)' }}>Counts.</span><br />Connect. Donate. Save.
        </h1>
        <p style={{ fontSize: 16, color: 'var(--muted)', maxWidth: 500, margin: '0 auto 36px', lineHeight: 1.7 }}>
          Geo-aware real-time blood donor matching platform. Emergency alerts broadcast to compatible donors near you instantly.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/register"><button className="btn btn-red pulse" style={{ fontSize: 14, padding: '12px 28px' }}>🩸 Register as Donor</button></Link>
          <Link to="/requests"><button className="btn btn-outline" style={{ fontSize: 14, padding: '12px 28px' }}>View Requests</button></Link>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 24px' }}>
        {/* Stats Row */}
        {stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 48 }}>
            {[
              { label: 'Total Requests', val: stats.total,     icon: '📋', color: 'var(--text)' },
              { label: 'Open Requests',  val: stats.open,      icon: '🔓', color: '#60A5FA' },
              { label: 'Critical Now',   val: stats.critical,  icon: '🚨', color: 'var(--red)' },
              { label: 'Fulfilled',      val: stats.fulfilled, icon: '✅', color: '#34D399' },
            ].map((s, i) => (
              <div key={i} className="card fade-in" style={{ animationDelay: `${i * .08}s`, textAlign: 'center' }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
                <div style={{ fontFamily: 'Syne', fontSize: 32, fontWeight: 800, color: s.color }}>{s.val}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Critical Requests */}
        {requests.length > 0 && (
          <div style={{ marginBottom: 48 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <h2 style={{ fontSize: 20, fontWeight: 700 }}>🚨 Critical Requests</h2>
              <Link to="/requests"><span style={{ fontSize: 12, color: 'var(--red)' }}>View all →</span></Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
              {requests.map(r => <RequestCard key={r._id} request={r} />)}
            </div>
          </div>
        )}

        {/* How it works */}
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>How It Works</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
          {[
            { step: '01', title: 'Register', desc: 'Sign up as a donor with your blood group and location', icon: '📝' },
            { step: '02', title: 'Hospital Posts Need', desc: 'Hospital creates an urgent blood request with geo-location', icon: '🏥' },
            { step: '03', title: 'Instant Alerts', desc: 'Compatible donors within radius get emergency notifications', icon: '📡' },
            { step: '04', title: 'Save a Life', desc: 'Donor responds, arrives at hospital, donation confirmed', icon: '❤️' },
          ].map((h, i) => (
            <div key={i} className="card" style={{ position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: 12, right: 14, fontFamily: 'Syne', fontSize: 40, fontWeight: 800, color: 'var(--border)', lineHeight: 1 }}>{h.step}</div>
              <div style={{ fontSize: 24, marginBottom: 10 }}>{h.icon}</div>
              <h3 style={{ fontFamily: 'Syne', fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{h.title}</h3>
              <p style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.6 }}>{h.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Request Card ─────────────────────────────────────────────────────────────
function RequestCard({ request, onRespond }) {
  const { user } = useAuth();
  const urgencyBadge = { critical: 'badge-red', urgent: 'badge-orange', normal: 'badge-green' };
  const urgencyLabel = { critical: '🚨 CRITICAL', urgent: '⚠️ URGENT', normal: 'Normal' };

  const handleRespond = async () => {
    if (!user) return alert('Please login to respond');
    if (user.role !== 'donor') return alert('Only donors can respond');
    try {
      const res = await requestAPI.respond(request._id);
      alert('✅ Response recorded! The hospital will contact you.');
      if (onRespond) onRespond();
    } catch (err) {
      alert(err.response?.data?.message || 'Error responding');
    }
  };

  return (
    <div className="card fade-in" style={{ borderColor: request.urgency === 'critical' ? 'rgba(232,25,44,.3)' : 'var(--border)', position: 'relative' }}>
      {request.urgency === 'critical' && (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'var(--red)', borderRadius: '12px 12px 0 0' }} />
      )}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 44, height: 44, background: 'var(--red-glow)', border: '1px solid rgba(232,25,44,.3)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Syne', fontWeight: 800, fontSize: 15, color: 'var(--red)' }}>
            {request.bloodGroup}
          </div>
          <div>
            <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 14 }}>{request.patientName}</div>
            <div style={{ fontSize: 11, color: 'var(--muted)' }}>{request.hospitalName}</div>
          </div>
        </div>
        <span className={`badge ${urgencyBadge[request.urgency]}`}>{urgencyLabel[request.urgency]}</span>
      </div>
      <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--muted)', marginBottom: 14 }}>
        <span>🩸 {request.units} unit{request.units > 1 ? 's' : ''}</span>
        <span>📍 {request.location?.address || 'Location set'}</span>
        <span>👥 {request.respondedDonors?.length || 0} responded</span>
      </div>
      {request.notes && <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 14, padding: '8px 10px', background: 'var(--bg3)', borderRadius: 6 }}>{request.notes}</p>}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        {user?.role === 'donor' && request.status === 'open' && (
          <button className="btn btn-red" style={{ flex: 1, fontSize: 12 }} onClick={handleRespond}>
            I Can Donate
          </button>
        )}
        <span style={{ fontSize: 10, color: 'var(--muted)', marginLeft: 'auto' }}>
          {new Date(request.createdAt).toLocaleDateString()}
        </span>
      </div>
    </div>
  );
}

// ─── Requests Page ────────────────────────────────────────────────────────────
function RequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ bloodGroup: '', urgency: '', status: 'open' });

  const load = async () => {
    setLoading(true);
    try {
      const res = await requestAPI.getAll(filter);
      setRequests(res.data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, [filter]);

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }} className="fade-in">
      <h1 style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Blood Requests</h1>
      <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 24 }}>Live emergency and urgent blood requirements</p>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 28, flexWrap: 'wrap' }}>
        {['open', 'fulfilled', 'cancelled'].map(s => (
          <button key={s} className={`btn ${filter.status === s ? 'btn-red' : 'btn-ghost'}`} style={{ fontSize: 12, padding: '7px 16px', textTransform: 'capitalize' }}
            onClick={() => setFilter(f => ({ ...f, status: s }))}>{s}</button>
        ))}
        <select className="input" style={{ width: 130 }} value={filter.bloodGroup} onChange={e => setFilter(f => ({ ...f, bloodGroup: e.target.value }))}>
          <option value="">All Groups</option>
          {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(g => <option key={g}>{g}</option>)}
        </select>
        <select className="input" style={{ width: 130 }} value={filter.urgency} onChange={e => setFilter(f => ({ ...f, urgency: e.target.value }))}>
          <option value="">All Urgency</option>
          <option value="critical">Critical</option>
          <option value="urgent">Urgent</option>
          <option value="normal">Normal</option>
        </select>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--muted)' }}>Loading requests...</div>
      ) : requests.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--muted)' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🩸</div>
          <div>No requests found</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
          {requests.map(r => <RequestCard key={r._id} request={r} onRespond={load} />)}
        </div>
      )}
    </div>
  );
}

// ─── Login Page ───────────────────────────────────────────────────────────────
function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('donor');
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = role === 'hospital'
        ? await authAPI.loginHospital(form)
        : await authAPI.loginDonor(form);
      login(res.data);
      navigate(role === 'hospital' ? '/dashboard/hospital' : '/dashboard/donor');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 60px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="card fade-in" style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>🩸</div>
          <h1 style={{ fontFamily: 'Syne', fontSize: 24, fontWeight: 800 }}>Welcome back</h1>
          <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>Sign in to BloodLink</p>
        </div>

        <div style={{ display: 'flex', background: 'var(--bg3)', borderRadius: 8, padding: 4, marginBottom: 20 }}>
          {['donor', 'hospital'].map(r => (
            <button key={r} onClick={() => setRole(r)} style={{ flex: 1, padding: '8px', borderRadius: 6, border: 'none', cursor: 'pointer', fontFamily: 'Syne', fontWeight: 700, fontSize: 12, textTransform: 'capitalize', background: role === r ? 'var(--red)' : 'transparent', color: role === r ? '#fff' : 'var(--muted)', transition: 'all .15s' }}>{r}</button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <input className="input" type="email" placeholder="Email address" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
          <input className="input" type="password" placeholder="Password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
          {error && <div style={{ fontSize: 12, color: 'var(--red)', background: 'var(--red-glow)', padding: '8px 12px', borderRadius: 6 }}>{error}</div>}
          <button className="btn btn-red" type="submit" disabled={loading} style={{ width: '100%', padding: 12, fontSize: 14 }}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 18, fontSize: 12, color: 'var(--muted)' }}>
          Don't have an account? <Link to="/register" style={{ color: 'var(--red)' }}>Register</Link>
        </p>
      </div>
    </div>
  );
}

// ─── Register Page ────────────────────────────────────────────────────────────
function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('donor');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', bloodGroup: 'O+', address: '', lat: '13.0827', lng: '80.2707' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = role === 'hospital'
        ? await authAPI.registerHospital(form)
        : await authAPI.registerDonor(form);
      login(res.data);
      navigate(role === 'hospital' ? '/dashboard/hospital' : '/dashboard/donor');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
    setLoading(false);
  };

  const f = form;
  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <div style={{ minHeight: 'calc(100vh - 60px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="card fade-in" style={{ width: '100%', maxWidth: 460 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <h1 style={{ fontFamily: 'Syne', fontSize: 24, fontWeight: 800 }}>Create Account</h1>
          <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>Join BloodLink today</p>
        </div>

        <div style={{ display: 'flex', background: 'var(--bg3)', borderRadius: 8, padding: 4, marginBottom: 20 }}>
          {['donor', 'hospital'].map(r => (
            <button key={r} onClick={() => setRole(r)} style={{ flex: 1, padding: '8px', borderRadius: 6, border: 'none', cursor: 'pointer', fontFamily: 'Syne', fontWeight: 700, fontSize: 12, textTransform: 'capitalize', background: role === r ? 'var(--red)' : 'transparent', color: role === r ? '#fff' : 'var(--muted)', transition: 'all .15s' }}>{r}</button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input className="input" placeholder="Full name" value={f.name} onChange={set('name')} required />
          <input className="input" type="email" placeholder="Email address" value={f.email} onChange={set('email')} required />
          <input className="input" type="password" placeholder="Password (min 6 chars)" value={f.password} onChange={set('password')} required minLength={6} />
          <input className="input" placeholder="Phone number" value={f.phone} onChange={set('phone')} required />
          <input className="input" placeholder="Address / City" value={f.address} onChange={set('address')} required />

          {role === 'donor' && (
            <select className="input" value={f.bloodGroup} onChange={set('bloodGroup')} required>
              {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(g => <option key={g}>{g}</option>)}
            </select>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <input className="input" placeholder="Latitude (e.g. 13.08)" value={f.lat} onChange={set('lat')} required />
            <input className="input" placeholder="Longitude (e.g. 80.27)" value={f.lng} onChange={set('lng')} required />
          </div>
          <p style={{ fontSize: 11, color: 'var(--muted)' }}>📍 Use Google Maps to find your coordinates</p>

          {error && <div style={{ fontSize: 12, color: 'var(--red)', background: 'var(--red-glow)', padding: '8px 12px', borderRadius: 6 }}>{error}</div>}
          <button className="btn btn-red" type="submit" disabled={loading} style={{ width: '100%', padding: 12, fontSize: 14, marginTop: 4 }}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 12, color: 'var(--muted)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--red)' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

// ─── Donor Dashboard ──────────────────────────────────────────────────────────
function DonorDashboard() {
  const { user } = useAuth();
  const [nearbyRequests, setNearbyRequests] = useState([]);
  const [profile, setProfile] = useState(null);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    donorAPI.getProfile().then(r => { setProfile(r.data); setAvailable(r.data.isAvailable); }).catch(() => {});
    requestAPI.getAll({ status: 'open' }).then(r => setNearbyRequests(r.data.slice(0, 6))).catch(() => {});
  }, []);

  const toggleAvailability = async () => {
    try {
      await donorAPI.updateProfile({ isAvailable: !available });
      setAvailable(!available);
    } catch {}
  };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }} className="fade-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800 }}>👋 Hey, {user?.name}</h1>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 4 }}>
            Blood Group: <span style={{ color: 'var(--red)', fontWeight: 700 }}>{user?.bloodGroup}</span>
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>Available to donate</span>
          <div onClick={toggleAvailability} style={{ width: 48, height: 26, background: available ? 'var(--red)' : 'var(--bg3)', borderRadius: 13, cursor: 'pointer', position: 'relative', transition: 'background .2s', border: '1px solid var(--border)' }}>
            <div style={{ position: 'absolute', top: 3, left: available ? 24 : 3, width: 18, height: 18, background: '#fff', borderRadius: '50%', transition: 'left .2s' }} />
          </div>
        </div>
      </div>

      {/* Status Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 36 }}>
        {[
          { label: 'Status', val: available ? 'Available' : 'Unavailable', color: available ? '#34D399' : 'var(--muted)', icon: available ? '✅' : '⏸️' },
          { label: 'Blood Group', val: user?.bloodGroup || '—', color: 'var(--red)', icon: '🩸' },
          { label: 'Donations', val: profile?.donationCount || 0, color: 'var(--text)', icon: '🏅' },
          { label: 'Open Requests', val: nearbyRequests.length, color: '#60A5FA', icon: '📋' },
        ].map((s, i) => (
          <div key={i} className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontFamily: 'Syne', fontSize: 24, fontWeight: 800, color: s.color }}>{s.val}</div>
            <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <h2 style={{ fontFamily: 'Syne', fontSize: 18, fontWeight: 700, marginBottom: 16 }}>🚨 Open Blood Requests</h2>
      {nearbyRequests.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>No open requests right now</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
          {nearbyRequests.map(r => <RequestCard key={r._id} request={r} />)}
        </div>
      )}
    </div>
  );
}

// ─── Hospital Dashboard ───────────────────────────────────────────────────────
function HospitalDashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ patientName: '', bloodGroup: 'O+', units: 1, urgency: 'urgent', neededBy: '', notes: '', lat: '13.0827', lng: '80.2707', address: '' });
  const [creating, setCreating] = useState(false);
  const [lastAlert, setLastAlert] = useState(null);

  const loadRequests = async () => {
    try { const r = await requestAPI.getHospital(); setRequests(r.data); } catch {}
  };

  useEffect(() => { loadRequests(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await requestAPI.create(form);
      setLastAlert(res.data);
      setShowForm(false);
      loadRequests();
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating request');
    }
    setCreating(false);
  };

  const handleStatus = async (id, status) => {
    try { await requestAPI.updateStatus(id, status); loadRequests(); } catch {}
  };

  const urgencyColor = { critical: 'var(--red)', urgent: '#FB923C', normal: '#34D399' };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }} className="fade-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800 }}>🏥 {user?.name}</h1>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 4 }}>Hospital Dashboard — Manage blood requests</p>
        </div>
        <button className="btn btn-red pulse" onClick={() => setShowForm(!showForm)} style={{ fontSize: 13 }}>
          {showForm ? '✕ Cancel' : '+ New Blood Request'}
        </button>
      </div>

      {/* Alert result */}
      {lastAlert && (
        <div className="card fade-in" style={{ borderColor: '#34D399', marginBottom: 24, background: 'rgba(52,211,153,.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 24 }}>📡</span>
            <div>
              <div style={{ fontFamily: 'Syne', fontWeight: 700, color: '#34D399' }}>Emergency Alert Broadcast!</div>
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                Alerts sent to <strong style={{ color: 'var(--text)' }}>{lastAlert.alertsSent}</strong> compatible nearby donors within broadcast radius.
              </div>
            </div>
            <button className="btn btn-ghost" style={{ marginLeft: 'auto', fontSize: 11 }} onClick={() => setLastAlert(null)}>✕</button>
          </div>
        </div>
      )}

      {/* Create Request Form */}
      {showForm && (
        <div className="card fade-in" style={{ marginBottom: 28, borderColor: 'rgba(232,25,44,.3)' }}>
          <h2 style={{ fontFamily: 'Syne', fontSize: 16, fontWeight: 700, marginBottom: 18 }}>🩸 Create Blood Request</h2>
          <form onSubmit={handleCreate}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12, marginBottom: 12 }}>
              <input className="input" placeholder="Patient Name" value={form.patientName} onChange={e => setForm(f => ({ ...f, patientName: e.target.value }))} required />
              <select className="input" value={form.bloodGroup} onChange={e => setForm(f => ({ ...f, bloodGroup: e.target.value }))}>
                {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(g => <option key={g}>{g}</option>)}
              </select>
              <input className="input" type="number" placeholder="Units needed" min={1} value={form.units} onChange={e => setForm(f => ({ ...f, units: e.target.value }))} required />
              <select className="input" value={form.urgency} onChange={e => setForm(f => ({ ...f, urgency: e.target.value }))}>
                <option value="critical">🚨 Critical</option>
                <option value="urgent">⚠️ Urgent</option>
                <option value="normal">Normal</option>
              </select>
              <input className="input" type="datetime-local" value={form.neededBy} onChange={e => setForm(f => ({ ...f, neededBy: e.target.value }))} />
              <input className="input" placeholder="Hospital Address" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
              <input className="input" placeholder="Latitude" value={form.lat} onChange={e => setForm(f => ({ ...f, lat: e.target.value }))} />
              <input className="input" placeholder="Longitude" value={form.lng} onChange={e => setForm(f => ({ ...f, lng: e.target.value }))} />
            </div>
            <textarea className="input" placeholder="Additional notes (optional)" style={{ height: 70, resize: 'vertical' }} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
            <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
              <button className="btn btn-red" type="submit" disabled={creating} style={{ fontSize: 13 }}>
                {creating ? 'Broadcasting...' : '📡 Post & Broadcast Alerts'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Requests Table */}
      <h2 style={{ fontFamily: 'Syne', fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Your Blood Requests ({requests.length})</h2>
      {requests.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48, color: 'var(--muted)' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
          <div>No requests yet. Create your first blood request above.</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {requests.map(r => (
            <div key={r._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ width: 44, height: 44, background: 'var(--red-glow)', border: '1px solid rgba(232,25,44,.3)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Syne', fontWeight: 800, fontSize: 14, color: 'var(--red)', flexShrink: 0 }}>
                {r.bloodGroup}
              </div>
              <div style={{ flex: 1, minWidth: 140 }}>
                <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 14 }}>{r.patientName}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>{r.units} unit(s) · {new Date(r.createdAt).toLocaleDateString()}</div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, color: urgencyColor[r.urgency], fontWeight: 600 }}>{r.urgency.toUpperCase()}</span>
                <span className={`badge ${r.status === 'open' ? 'badge-blue' : r.status === 'fulfilled' ? 'badge-green' : 'badge-red'}`}>{r.status}</span>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>👥 {r.respondedDonors?.length || 0}</span>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>📡 {r.alertsSent || 0} alerted</span>
              </div>
              {r.status === 'open' && (
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-ghost" style={{ fontSize: 11, padding: '5px 10px' }} onClick={() => handleStatus(r._id, 'fulfilled')}>✅ Fulfilled</button>
                  <button className="btn btn-outline" style={{ fontSize: 11, padding: '5px 10px' }} onClick={() => handleStatus(r._id, 'cancelled')}>✕ Cancel</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
function ProtectedRoute({ children, role }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <GlobalCSS />
        <Navbar />
        <Routes>
          <Route path="/"                   element={<HomePage />} />
          <Route path="/requests"           element={<RequestsPage />} />
          <Route path="/login"              element={<LoginPage />} />
          <Route path="/register"           element={<RegisterPage />} />
          <Route path="/dashboard/donor"    element={<ProtectedRoute role="donor"><DonorDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/hospital" element={<ProtectedRoute role="hospital"><HospitalDashboard /></ProtectedRoute>} />
          <Route path="*"                   element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
