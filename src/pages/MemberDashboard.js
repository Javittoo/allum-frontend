import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Avatar, Card, Badge, Spinner, ProgressBar, ScoreDots, Button, Logo, G, GL } from '../components/ui';

export default function MemberDashboard() {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState('comunidad');
  const [space, setSpace] = useState(null);
  const [membership, setMembership] = useState(null);
  const [modules, setModules] = useState([]);
  const [feed, setFeed] = useState([]);
  const [ranking, setRanking] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkinStep, setCheckinStep] = useState(0); // 0=banner 1=score 2=comment 3=done
  const [checkinScore, setCheckinScore] = useState(0);
  const [checkinComment, setCheckinComment] = useState('');
  const [submittingCheckin, setSubmittingCheckin] = useState(false);
  const [likedPosts, setLikedPosts] = useState({});
  const [newPost, setNewPost] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // For demo: find first available space (in real app, member picks from joined spaces)
      // We'll try to get the space from localStorage or use a default
      const savedSpaceId = localStorage.getItem('allum_space_id');
      if (savedSpaceId) {
        const [mods, posts, rank] = await Promise.all([
          api.getModules(savedSpaceId).catch(() => []),
          api.getFeed(savedSpaceId).catch(() => []),
          api.getRanking(savedSpaceId).catch(() => []),
        ]);
        setModules(mods); setFeed(posts); setRanking(rank);
      }
    } finally { setLoading(false); }
  };

  const handleCheckin = async () => {
    if (!checkinScore || submittingCheckin) return;
    const spaceId = localStorage.getItem('allum_space_id');
    if (!spaceId) return;
    setSubmittingCheckin(true);
    try {
      await api.submitCheckin(spaceId, { score: checkinScore, comment: checkinComment });
      setCheckinStep(3);
      setTimeout(() => setCheckinStep(-1), 2000); // hide banner
    } catch (e) {
      if (e.message.includes('ya enviaste')) setCheckinStep(-1);
      else alert(e.message);
    }
    setSubmittingCheckin(false);
  };

  const handleLike = async (postId) => {
    const spaceId = localStorage.getItem('allum_space_id');
    if (!spaceId) return;
    try {
      await api.likePost(postId);
      setLikedPosts(prev => ({ ...prev, [postId]: !prev[postId] }));
      setFeed(prev => prev.map(p => p._id === postId ? {
        ...p, likes: likedPosts[postId] ? (p.likes || []).filter(id => id !== user?.id) : [...(p.likes || []), user?.id]
      } : p));
    } catch (e) {}
  };

  const handlePost = async () => {
    const spaceId = localStorage.getItem('allum_space_id');
    if (!spaceId || !newPost.trim()) return;
    try {
      const post = await api.createPost(spaceId, { content: newPost });
      setFeed(prev => [post, ...prev]);
      setNewPost('');
    } catch (e) { alert(e.message); }
  };

  const handleCompleteModule = async (moduleId) => {
    try {
      const result = await api.completeModule(moduleId);
      setModules(prev => prev.map(m => m._id === moduleId ? { ...m, completed: true } : m));
      await loadData(); // refresh feed for auto-victory
      alert(`¡Módulo completado! Progreso: ${result.progress}%`);
    } catch (e) { alert(e.message); }
  };

  const TABS = [
    { key: 'comunidad', label: '👥 Comunidad' },
    { key: 'contenido', label: '▶️ Contenido' },
    { key: 'perfil', label: '👤 Perfil' },
  ];

  const myRank = ranking.find(r => r.userId === user?.id);

  if (loading) return <div style={{ background: '#F7F6F3', minHeight: '100vh' }}><Spinner /></div>;

  return (
    <div style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif", minHeight: '100vh', background: '#F7F6F3', color: '#1a1a1a', paddingBottom: 80 }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Serif+Display&display=swap" rel="stylesheet" />

      <div style={{ background: 'white', borderBottom: '1px solid #E8E6E0', padding: '0 1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 56, position: 'sticky', top: 0, zIndex: 100 }}>
        <Logo />
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Avatar name={user?.name} size={30} />
          <button onClick={logout} style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer', fontSize: 13 }}>Salir</button>
        </div>
      </div>

      <div style={{ maxWidth: 480, margin: '0 auto' }}>

        {/* CHECK-IN BANNER */}
        {checkinStep >= 0 && checkinStep < 3 && tab === 'comunidad' && (
          <div style={{ margin: '1rem', background: 'white', borderRadius: 16, border: `1.5px solid ${G}`, overflow: 'hidden' }}>
            {checkinStep === 0 && (
              <div style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: GL, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>📋</div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, fontSize: 14, margin: 0 }}>Check-in de la semana</p>
                  <p style={{ fontSize: 12, color: '#888', margin: '2px 0 0' }}>¿Cómo te fue? Tarda 30 segundos.</p>
                </div>
                <Button size="sm" onClick={() => setCheckinStep(1)}>Completar</Button>
              </div>
            )}
            {checkinStep === 1 && (
              <div style={{ padding: '1.5rem' }}>
                <p style={{ fontWeight: 600, fontSize: 15, margin: '0 0 4px' }}>¿Cómo te sentiste esta semana?</p>
                <p style={{ fontSize: 13, color: '#888', margin: '0 0 16px' }}>Del 1 (mal) al 5 (excelente)</p>
                <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                  {[1,2,3,4,5].map(n => (
                    <button key={n} onClick={() => setCheckinScore(n)} style={{
                      flex: 1, padding: '12px 0', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit',
                      border: `1.5px solid ${checkinScore === n ? G : '#E8E6E0'}`,
                      background: checkinScore === n ? GL : 'white',
                      color: checkinScore === n ? G : '#888', fontSize: 18, fontWeight: 600,
                    }}>{n}</button>
                  ))}
                </div>
                <Button size="full" onClick={() => checkinScore > 0 && setCheckinStep(2)} disabled={checkinScore === 0}>Siguiente →</Button>
              </div>
            )}
            {checkinStep === 2 && (
              <div style={{ padding: '1.5rem' }}>
                <p style={{ fontWeight: 600, fontSize: 15, margin: '0 0 4px' }}>¿Pudiste entrenar esta semana?</p>
                <textarea value={checkinComment} onChange={e => setCheckinComment(e.target.value)}
                  placeholder="Contanos brevemente... (opcional)"
                  style={{ width: '100%', height: 80, border: '1px solid #E8E6E0', borderRadius: 10, padding: '10px 12px', fontSize: 13, resize: 'none', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', marginBottom: 12 }} />
                <Button size="full" onClick={handleCheckin} disabled={submittingCheckin}>
                  {submittingCheckin ? 'Enviando...' : 'Enviar check-in ✓'}
                </Button>
              </div>
            )}
            {checkinStep === 3 && (
              <div style={{ padding: '1.5rem', textAlign: 'center' }}>
                <div style={{ fontSize: 48 }}>🎉</div>
                <p style={{ fontWeight: 600, fontSize: 16, margin: '8px 0 4px' }}>¡Check-in enviado!</p>
                <p style={{ fontSize: 13, color: '#888', margin: 0 }}>Tu coach ya puede ver tu respuesta.</p>
              </div>
            )}
          </div>
        )}

        {tab === 'comunidad' && (
          <div style={{ padding: '0 1rem 1rem' }}>
            {/* Ranking */}
            {ranking.length > 0 && (
              <Card style={{ marginBottom: 14, overflow: 'hidden', padding: 0 }}>
                <div style={{ background: '#1a1a1a', padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11, margin: '0 0 2px', textTransform: 'uppercase' }}>Reto semanal</p>
                    <p style={{ color: 'white', fontWeight: 600, fontSize: 15, margin: 0 }}>4 entrenamientos en 7 días</p>
                  </div>
                  <span style={{ background: 'rgba(255,255,255,0.15)', color: 'white', fontSize: 12, padding: '4px 10px', borderRadius: 20 }}>3 días restantes</span>
                </div>
                <div style={{ padding: '1rem 1.25rem' }}>
                  {ranking.slice(0, 5).map((r, i) => (
                    <div key={r.userId} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 10, background: r.userId === user?.id ? GL : 'transparent', border: r.userId === user?.id ? `1px solid ${G}` : '1px solid transparent', marginBottom: 4 }}>
                      <span style={{ fontSize: i < 3 ? 18 : 13, width: 24, textAlign: 'center' }}>
                        {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i+1}.`}
                      </span>
                      <Avatar name={r.name} size={28} />
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: 13, margin: 0, fontWeight: r.userId === user?.id ? 600 : 400, color: r.userId === user?.id ? G : '#333' }}>
                          {r.name} {r.userId === user?.id && '(vos)'}
                        </p>
                        <p style={{ fontSize: 11, color: '#aaa', margin: 0 }}>🔥 {r.streak} semanas</p>
                      </div>
                      <p style={{ fontSize: 14, fontWeight: 600, margin: 0, color: i === 0 ? '#F59E0B' : '#333' }}>{r.points} pts</p>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Post input */}
            <Card style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <Avatar name={user?.name} size={32} />
                <textarea value={newPost} onChange={e => setNewPost(e.target.value)}
                  placeholder="Compartí algo con la comunidad..."
                  style={{ flex: 1, border: 'none', outline: 'none', resize: 'none', fontSize: 14, fontFamily: 'inherit', height: 60, background: 'transparent' }} />
              </div>
              {newPost.trim() && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                  <Button size="sm" onClick={handlePost}>Publicar</Button>
                </div>
              )}
            </Card>

            {/* Feed */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {feed.length === 0 && <Card><p style={{ color: '#aaa', textAlign: 'center', padding: '1rem' }}>La comunidad está esperando el primer post 👋</p></Card>}
              {feed.map(post => {
                const isVictory = post.type === 'victory';
                return (
                  <Card key={post._id} border={isVictory ? '#FDE68A' : undefined} style={{ background: isVictory ? '#FFFBF0' : 'white' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: isVictory ? '#FDE68A' : GL, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: isVictory ? 18 : 14, fontWeight: 600, color: G, flexShrink: 0 }}>
                        {isVictory ? '🏆' : (post.authorName || '?').split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()}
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
                    <button onClick={() => handleLike(post._id)} style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: 'none', cursor: 'pointer', color: likedPosts[post._id] ? '#E24B4A' : '#888', fontSize: 13, fontFamily: 'inherit' }}>
                      {likedPosts[post._id] ? '♥' : '♡'} {post.likes?.length || 0}
                    </button>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'contenido' && (
          <div style={{ padding: '1.5rem 1rem' }}>
            <h2 style={{ fontSize: 20, fontWeight: 600, margin: '0 0 4px' }}>Tu programa</h2>
            <p style={{ color: '#888', fontSize: 14, margin: '0 0 16px' }}>{modules.filter(m => m.completed).length} de {modules.length} módulos completados</p>
            {modules.length > 0 && (
              <ProgressBar value={(modules.filter(m => m.completed).length / modules.length) * 100} style={{ marginBottom: 20 }} />
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {modules.length === 0 && <Card><p style={{ color: '#aaa', textAlign: 'center', padding: '1rem' }}>Tu coach todavía no subió contenido</p></Card>}
              {modules.map((mod, i) => (
                <Card key={mod._id} border={mod.completed ? undefined : undefined}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: mod.completed ? GL : '#F0EEE8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {mod.completed
                        ? <svg width="18" height="18" viewBox="0 0 18 18"><path d="M4 9l4 4 6-7" stroke={G} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        : <svg width="18" height="18" viewBox="0 0 18 18"><polygon points="6,4 14,9 6,14" fill={G} /></svg>
                      }
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 500, fontSize: 14, margin: 0 }}>{mod.title}</p>
                      <p style={{ fontSize: 12, color: '#888', margin: '2px 0 0' }}>Módulo {i + 1}</p>
                    </div>
                    {mod.completed
                      ? <Badge>✓ Lista</Badge>
                      : <Button size="sm" onClick={() => handleCompleteModule(mod._id)}>Completar</Button>
                    }
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {tab === 'perfil' && (
          <div style={{ padding: '1.5rem 1rem' }}>
            <Card style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 14 }}>
              <Avatar name={user?.name} size={52} />
              <div>
                <p style={{ fontWeight: 600, fontSize: 16, margin: 0 }}>{user?.name}</p>
                <p style={{ color: '#888', fontSize: 13, margin: '2px 0 6px' }}>{user?.email}</p>
                {myRank && (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Badge>🔥 Racha: {myRank.streak} sem</Badge>
                    <Badge color="#534AB7" bg="#EEEDFE">Puesto #{myRank.pos}</Badge>
                  </div>
                )}
              </div>
            </Card>
            <Card>
              <p style={{ fontWeight: 500, fontSize: 14, margin: '0 0 12px' }}>Tu progreso</p>
              <ProgressBar value={myRank?.progress || 0} />
              <p style={{ fontSize: 13, color: '#888', margin: '6px 0 0' }}>{myRank?.progress || 0}% del programa · {myRank?.points || 0} puntos acumulados</p>
            </Card>
          </div>
        )}
      </div>

      {/* Bottom nav */}
      <div style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 480, background: 'white', borderTop: '1px solid #E8E6E0', display: 'flex', justifyContent: 'space-around', padding: '10px 0 16px' }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, background: 'none', border: 'none', cursor: 'pointer', color: tab === t.key ? G : '#aaa' }}>
            <span style={{ fontSize: 20 }}>{t.label.split(' ')[0]}</span>
            <span style={{ fontSize: 10, fontWeight: tab === t.key ? 600 : 400 }}>{t.label.split(' ')[1]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
