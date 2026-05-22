import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Avatar, Card, Badge, Spinner, StatCard, ProgressBar, ScoreDots, Button, Logo, G, GL } from '../components/ui';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const revenueData = [
  { mes: 'Nov', ingresos: 4200 }, { mes: 'Dic', ingresos: 6800 },
  { mes: 'Ene', ingresos: 8100 }, { mes: 'Feb', ingresos: 9400 },
  { mes: 'Mar', ingresos: 11200 }, { mes: 'Abr', ingresos: 13489 },
];

export default function CoachDashboard() {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState('dashboard');
  const [space, setSpace] = useState(null);
  const [stats, setStats] = useState(null);
  const [members, setMembers] = useState([]);
  const [modules, setModules] = useState([]);
  const [checkins, setCheckins] = useState(null);
  const [feed, setFeed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newPost, setNewPost] = useState('');
  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const s = await api.getMySpace().catch(() => null);
      setSpace(s);
      if (s) {
        const [st, mem, mods, ci, posts] = await Promise.all([
          api.getMemberStats().catch(() => null),
          api.getMembers().catch(() => []),
          api.getModules(s._id).catch(() => []),
          api.getCheckins(s._id).catch(() => null),
          api.getFeed(s._id).catch(() => []),
        ]);
        setStats(st); setMembers(mem); setModules(mods);
        setCheckins(ci); setFeed(posts);
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePost = async () => {
    if (!newPost.trim() || !space) return;
    setPosting(true);
    try {
      const post = await api.createPost(space._id, { content: newPost });
      setFeed(prev => [post, ...prev]);
      setNewPost('');
    } catch (e) { alert(e.message); }
    setPosting(false);
  };

  const handleAddModule = async () => {
    if (!newModuleTitle.trim() || !space) return;
    try {
      const mod = await api.createModule(space._id, { title: newModuleTitle });
      setModules(prev => [...prev, mod]);
      setNewModuleTitle('');
    } catch (e) { alert(e.message); }
  };

  const handleLike = async (postId) => {
    try {
      await api.likePost(postId);
      setFeed(prev => prev.map(p => p._id === postId ? { ...p, likes: p.likes?.length > 0 ? [] : [user.id] } : p));
    } catch (e) {}
  };

  const TABS = [
    { key: 'dashboard', label: 'Panel' },
    { key: 'checkins', label: 'Check-ins' },
    { key: 'comunidad', label: 'Comunidad' },
    { key: 'miembros', label: 'Miembros' },
    { key: 'contenido', label: 'Contenido' },
    { key: 'config', label: 'Config' },
  ];

  if (loading) return <div style={{ background: '#F7F6F3', minHeight: '100vh' }}><Spinner /></div>;

  return (
    <div style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif", minHeight: '100vh', background: '#F7F6F3', color: '#1a1a1a' }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Serif+Display&display=swap" rel="stylesheet" />

      {/* Top nav */}
      <div style={{ background: 'white', borderBottom: '1px solid #E8E6E0', padding: '0 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 56, position: 'sticky', top: 0, zIndex: 100 }}>
        <Logo />
        <div style={{ display: 'flex', gap: 4, overflowX: 'auto' }}>
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)} style={{
              padding: '6px 14px', borderRadius: 8, border: 'none', cursor: 'pointer',
              fontSize: 13, fontFamily: 'inherit', whiteSpace: 'nowrap',
              background: tab === t.key ? GL : 'transparent',
              color: tab === t.key ? G : '#888', fontWeight: tab === t.key ? 600 : 400,
            }}>{t.label}</button>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Avatar name={user?.name} size={32} />
          <button onClick={logout} style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer', fontSize: 13 }}>Salir</button>
        </div>
      </div>

      <div style={{ maxWidth: 960, margin: '0 auto', padding: '1.5rem 1rem' }}>

        {/* No space yet */}
        {!space && tab === 'dashboard' && (
          <CreateSpacePrompt onCreated={loadData} />
        )}

        {/* DASHBOARD */}
        {tab === 'dashboard' && space && (
          <>
            <div style={{ marginBottom: 20 }}>
              <h2 style={{ fontSize: 22, fontWeight: 600, margin: '0 0 4px' }}>Buen día, {user?.name?.split(' ')[0]} 👋</h2>
              <p style={{ color: '#888', fontSize: 14, margin: 0 }}>
                Tu espacio: <a href={`/s/${space.slug}`} target="_blank" rel="noreferrer" style={{ color: G }}>allum.app/{space.slug}</a>
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10, marginBottom: 20 }}>
              <StatCard label="Ingresos este mes" value={`$${stats?.mrr?.toLocaleString() || 0}`} sub="MRR recurrente" />
              <StatCard label="Miembros activos" value={stats?.totalMembers || 0} sub={`+${stats?.newThisMonth || 0} nuevos`} />
              <StatCard label="Retención" value={`${stats?.retentionRate || 100}%`} sub="este mes" />
              <StatCard label="En riesgo" value={stats?.atRisk || 0} sub="sin actividad" alert={(stats?.atRisk || 0) > 0} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Card>
                <p style={{ fontWeight: 600, fontSize: 15, margin: '0 0 16px' }}>Ingresos últimos 6 meses</p>
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={revenueData}>
                    <defs>
                      <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={G} stopOpacity={0.15} />
                        <stop offset="95%" stopColor={G} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="mes" tick={{ fontSize: 11, fill: '#888' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#888' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
                    <Tooltip formatter={v => [`$${v.toLocaleString()}`, 'Ingresos']} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
                    <Area type="monotone" dataKey="ingresos" stroke={G} strokeWidth={2} fill="url(#cg)" />
                  </AreaChart>
                </ResponsiveContainer>
              </Card>
              <Card>
                <p style={{ fontWeight: 600, fontSize: 15, margin: '0 0 14px' }}>Check-ins recientes</p>
                {checkins?.checkins?.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {checkins.checkins.slice(0, 4).map((c, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Avatar name={c.userName} size={30} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: 13, fontWeight: 500, margin: 0 }}>{c.userName}</p>
                          <p style={{ fontSize: 11, color: '#aaa', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.comment || 'Sin comentario'}</p>
                        </div>
                        <ScoreDots score={c.score} />
                      </div>
                    ))}
                  </div>
                ) : <p style={{ color: '#aaa', fontSize: 13 }}>Todavía no hay check-ins esta semana</p>}
              </Card>
            </div>
          </>
        )}

        {/* CHECK-INS */}
        {tab === 'checkins' && space && (
          <>
            <h2 style={{ fontSize: 22, fontWeight: 600, margin: '0 0 4px' }}>Check-ins semanales</h2>
            <p style={{ color: '#888', fontSize: 14, margin: '0 0 20px' }}>
              {checkins?.stats?.total || 0} respuestas · Promedio: {checkins?.stats?.avg || 0}/5
            </p>
            {checkins?.checkins?.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {checkins.checkins.map((c, i) => (
                  <Card key={i} border={c.score <= 2 ? '#FEE2E2' : undefined}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                      <Avatar name={c.userName} size={38} />
                      <div style={{ flex: 1 }}>
                        <p style={{ fontWeight: 600, fontSize: 14, margin: 0 }}>{c.userName}</p>
                        <p style={{ fontSize: 12, color: '#aaa', margin: 0 }}>{new Date(c.createdAt).toLocaleDateString('es')}</p>
                      </div>
                      <ScoreDots score={c.score} size={12} />
                    </div>
                    {c.comment && (
                      <p style={{ fontSize: 14, color: '#555', background: '#F7F6F3', borderRadius: 8, padding: '10px 12px', margin: '0 0 10px', lineHeight: 1.5, fontStyle: 'italic' }}>
                        "{c.comment}"
                      </p>
                    )}
                    {c.score <= 2 && (
                      <Button size="sm" style={{ marginTop: 4 }}>Escribirle a {c.userName.split(' ')[0]} →</Button>
                    )}
                  </Card>
                ))}
              </div>
            ) : <Card><p style={{ color: '#aaa', textAlign: 'center', padding: '1rem' }}>No hay check-ins esta semana todavía</p></Card>}
          </>
        )}

        {/* COMUNIDAD */}
        {tab === 'comunidad' && space && (
          <>
            <h2 style={{ fontSize: 22, fontWeight: 600, margin: '0 0 20px' }}>Comunidad</h2>
            <Card style={{ marginBottom: 14 }}>
              <textarea value={newPost} onChange={e => setNewPost(e.target.value)}
                placeholder="Publicá algo para tu comunidad..."
                style={{ width: '100%', border: 'none', outline: 'none', resize: 'none', fontSize: 14, fontFamily: 'inherit', height: 80, boxSizing: 'border-box' }} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #E8E6E0', paddingTop: 10, marginTop: 8 }}>
                <Button onClick={handlePost} disabled={posting || !newPost.trim()} size="sm">
                  {posting ? 'Publicando...' : 'Publicar'}
                </Button>
              </div>
            </Card>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {feed.length === 0 && <Card><p style={{ color: '#aaa', textAlign: 'center', padding: '1rem' }}>Todavía no hay posts en la comunidad</p></Card>}
              {feed.map(post => (
                <PostCard key={post._id} post={post} onLike={handleLike} />
              ))}
            </div>
          </>
        )}

        {/* MIEMBROS */}
        {tab === 'miembros' && space && (
          <>
            <div style={{ marginBottom: 20 }}>
              <h2 style={{ fontSize: 22, fontWeight: 600, margin: '0 0 4px' }}>Miembros</h2>
              <p style={{ color: '#888', fontSize: 14, margin: 0 }}>{members.length} registrados</p>
            </div>
            {members.length === 0 ? (
              <Card><p style={{ color: '#aaa', textAlign: 'center', padding: '1rem' }}>Todavía no hay miembros. Compartí tu link: <strong>allum.app/{space.slug}</strong></p></Card>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {members.map(m => (
                  <Card key={m._id} border={m.status === 'risk' ? '#FEE2E2' : undefined}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <Avatar name={m.name} size={44} color={m.status === 'risk' ? '#FEE2E2' : GL} textColor={m.status === 'risk' ? '#A32D2D' : G} />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <p style={{ fontWeight: 600, fontSize: 15, margin: 0 }}>{m.name}</p>
                          {m.status === 'risk' && <Badge color="#A32D2D" bg="#FEE2E2">⚠ En riesgo</Badge>}
                        </div>
                        <p style={{ fontSize: 12, color: '#aaa', margin: '0 0 6px' }}>{m.email}</p>
                        <ProgressBar value={m.progress || 0} />
                        <p style={{ fontSize: 11, color: '#888', margin: '4px 0 0' }}>{m.progress || 0}% del programa · Racha: {m.streak || 0} semanas 🔥</p>
                      </div>
                      {m.status === 'risk' && <Button size="sm">Escribirle</Button>}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}

        {/* CONTENIDO */}
        {tab === 'contenido' && space && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div>
                <h2 style={{ fontSize: 22, fontWeight: 600, margin: '0 0 4px' }}>Contenido</h2>
                <p style={{ color: '#888', fontSize: 14, margin: 0 }}>{modules.length} módulos</p>
              </div>
            </div>
            <Card style={{ marginBottom: 14 }}>
              <p style={{ fontWeight: 500, fontSize: 14, margin: '0 0 10px' }}>+ Agregar módulo</p>
              <div style={{ display: 'flex', gap: 8 }}>
                <input value={newModuleTitle} onChange={e => setNewModuleTitle(e.target.value)}
                  placeholder="Ej: Semana 1 — Base y activación"
                  onKeyDown={e => e.key === 'Enter' && handleAddModule()}
                  style={{ flex: 1, padding: '10px 14px', border: '1px solid #E8E6E0', borderRadius: 10, fontSize: 14, outline: 'none', fontFamily: 'inherit' }} />
                <Button onClick={handleAddModule} size="sm">Agregar</Button>
              </div>
            </Card>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {modules.length === 0 && <Card><p style={{ color: '#aaa', textAlign: 'center', padding: '1rem' }}>Todavía no agregaste módulos</p></Card>}
              {modules.map((mod, i) => (
                <Card key={mod._id}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: GL, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>🎬</div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 600, fontSize: 15, margin: 0 }}>{mod.title}</p>
                      <p style={{ fontSize: 12, color: '#888', margin: '2px 0 0' }}>Módulo {i + 1}</p>
                    </div>
                    <Button size="sm" variant="outline">Editar</Button>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}

        {/* CONFIG */}
        {tab === 'config' && (
          <SpaceConfig space={space} onUpdated={loadData} />
        )}
      </div>
    </div>
  );
}

function PostCard({ post, onLike }) {
  const isVictory = post.type === 'victory';
  return (
    <Card border={isVictory ? '#FDE68A' : undefined} style={{ background: isVictory ? '#FFFBF0' : 'white' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <div style={{ width: 36, height: 36, borderRadius: '50%', background: isVictory ? '#FDE68A' : GL, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: isVictory ? 20 : 14, fontWeight: 600, color: G, flexShrink: 0 }}>
          {isVictory ? '🏆' : <Avatar name={post.authorName} size={36} />}
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <p style={{ fontWeight: 600, fontSize: 14, margin: 0 }}>{isVictory ? 'Victoria automática' : post.authorName}</p>
            {post.role === 'coach' && <Badge>Coach</Badge>}
            {isVictory && <Badge color="#92400E" bg="#FDE68A">Auto ✨</Badge>}
          </div>
          <p style={{ fontSize: 12, color: '#aaa', margin: 0 }}>{new Date(post.createdAt).toLocaleDateString('es')}</p>
        </div>
      </div>
      <p style={{ fontSize: 14, color: '#444', lineHeight: 1.6, margin: '0 0 12px' }}>{post.content}</p>
      <button onClick={() => onLike(post._id)} style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: 'none', cursor: 'pointer', color: '#888', fontSize: 13, fontFamily: 'inherit' }}>
        ♡ {post.likes?.length || 0}
      </button>
    </Card>
  );
}

function CreateSpacePrompt({ onCreated }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('47');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async () => {
    if (!name || !price) return setError('Completá nombre y precio');
    setLoading(true);
    try {
      await api.createSpace({ name, description, price: parseFloat(price), currency: 'USD' });
      onCreated();
    } catch (e) { setError(e.message); }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: 500, margin: '2rem auto' }}>
      <div style={{ background: 'white', borderRadius: 20, padding: '2rem', border: '1px solid #E8E6E0' }}>
        <h2 style={{ margin: '0 0 6px', fontSize: 22 }}>Creá tu espacio 🌱</h2>
        <p style={{ color: '#888', fontSize: 14, margin: '0 0 1.5rem' }}>En 2 minutos tenés tu plataforma lista</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={{ fontSize: 12, color: '#888', fontWeight: 500, display: 'block', marginBottom: 5 }}>Nombre de tu programa</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Ej: Fitness Total 90 Días"
              style={{ width: '100%', padding: '10px 14px', border: '1px solid #E8E6E0', borderRadius: 10, fontSize: 14, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }} />
          </div>
          <div>
            <label style={{ fontSize: 12, color: '#888', fontWeight: 500, display: 'block', marginBottom: 5 }}>Descripción breve</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Describí qué van a lograr tus alumnos..."
              style={{ width: '100%', padding: '10px 14px', border: '1px solid #E8E6E0', borderRadius: 10, fontSize: 14, outline: 'none', fontFamily: 'inherit', height: 80, resize: 'none', boxSizing: 'border-box' }} />
          </div>
          <div>
            <label style={{ fontSize: 12, color: '#888', fontWeight: 500, display: 'block', marginBottom: 5 }}>Precio mensual (USD)</label>
            <input value={price} onChange={e => setPrice(e.target.value)} type="number" placeholder="47"
              style={{ width: '100%', padding: '10px 14px', border: '1px solid #E8E6E0', borderRadius: 10, fontSize: 14, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }} />
          </div>
        </div>
        {error && <p style={{ color: '#A32D2D', fontSize: 13, marginBottom: '1rem' }}>{error}</p>}
        <Button onClick={handleCreate} size="full" disabled={loading}>
          {loading ? 'Creando...' : 'Crear mi espacio →'}
        </Button>
      </div>
    </div>
  );
}

function SpaceConfig({ space, onUpdated }) {
  const [name, setName] = useState(space?.name || '');
  const [description, setDescription] = useState(space?.description || '');
  const [price, setPrice] = useState(space?.price || 47);
  const [autoVictories, setAutoVictories] = useState(space?.autoVictories ?? true);
  const [autoCheckin, setAutoCheckin] = useState(space?.autoCheckin ?? true);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    try {
      await api.updateSpace({ name, description, price: parseFloat(price), autoVictories, autoCheckin });
      setSaved(true);
      onUpdated();
      setTimeout(() => setSaved(false), 2000);
    } catch (e) { alert(e.message); }
  };

  const Toggle = ({ value, onChange, label, sub }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', background: '#F7F6F3', borderRadius: 10 }}>
      <div>
        <p style={{ fontSize: 14, fontWeight: 500, margin: 0 }}>{label}</p>
        <p style={{ fontSize: 12, color: '#888', margin: 0 }}>{sub}</p>
      </div>
      <div onClick={() => onChange(!value)} style={{ width: 44, height: 24, borderRadius: 12, background: value ? G : '#E8E6E0', position: 'relative', cursor: 'pointer', transition: 'background 0.2s' }}>
        <div style={{ position: 'absolute', top: 3, left: value ? 22 : 3, width: 18, height: 18, borderRadius: '50%', background: 'white', transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
      </div>
    </div>
  );

  if (!space) return <Card><p style={{ color: '#aaa', textAlign: 'center', padding: '1rem' }}>Primero creá tu espacio desde el panel principal</p></Card>;

  return (
    <div style={{ maxWidth: 600 }}>
      <h2 style={{ fontSize: 22, fontWeight: 600, margin: '0 0 20px' }}>Configuración</h2>
      <Card style={{ marginBottom: 14 }}>
        <p style={{ fontWeight: 600, fontSize: 15, margin: '0 0 16px' }}>Tu espacio</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { label: 'Nombre', value: name, set: setName, placeholder: 'Nombre del programa' },
            { label: 'Descripción', value: description, set: setDescription, placeholder: 'Descripción breve' },
            { label: 'Precio mensual (USD)', value: price, set: setPrice, placeholder: '47', type: 'number' },
          ].map(f => (
            <div key={f.label}>
              <label style={{ fontSize: 12, color: '#888', fontWeight: 500, display: 'block', marginBottom: 5 }}>{f.label}</label>
              <input value={f.value} onChange={e => f.set(e.target.value)} type={f.type || 'text'} placeholder={f.placeholder}
                style={{ width: '100%', padding: '10px 14px', border: '1px solid #E8E6E0', borderRadius: 10, fontSize: 14, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }} />
            </div>
          ))}
          <Toggle value={autoVictories} onChange={setAutoVictories} label="Victorias automáticas" sub="Publicar cuando un alumno completa un módulo" />
          <Toggle value={autoCheckin} onChange={setAutoCheckin} label="Check-in dominical" sub="Enviar encuesta automática cada domingo" />
          <Button onClick={handleSave} size="full">
            {saved ? '✓ Guardado' : 'Guardar cambios'}
          </Button>
        </div>
      </Card>
      <Card>
        <p style={{ fontWeight: 600, fontSize: 15, margin: '0 0 16px' }}>Métodos de pago</p>
        {[
          { name: 'MercadoPago', status: 'Conectado', color: G },
          { name: 'Stripe', status: 'Conectado', color: G },
          { name: 'PayU', status: 'Próximamente', color: '#aaa' },
        ].map((p, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < 2 ? '1px solid #F0EEE8' : 'none' }}>
            <span style={{ fontSize: 14, fontWeight: 500 }}>{p.name}</span>
            <Badge color={p.color} bg={p.color === G ? GL : '#F0EEE8'}>{p.status}</Badge>
          </div>
        ))}
      </Card>
    </div>
  );
}
