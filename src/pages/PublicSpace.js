import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Logo, Button, Badge, Spinner, G, GL } from '../components/ui';

export default function PublicSpace({ slug, onJoined }) {
  const { user } = useAuth();
  const [space, setSpace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getPublicSpace(slug)
      .then(setSpace)
      .catch(() => setError('Espacio no encontrado'))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleJoin = async (method) => {
    if (!user) {
      window.location.hash = '#auth';
      return;
    }
    setJoining(true);
    try {
      await api.joinSpace(space._id);
      localStorage.setItem('allum_space_id', space._id);
      onJoined?.();
    } catch (e) {
      if (e.message.includes('Ya sos miembro')) {
        localStorage.setItem('allum_space_id', space._id);
        onJoined?.();
      } else {
        setError(e.message);
      }
    }
    setJoining(false);
  };

  if (loading) return <div style={{ background: '#F7F6F3', minHeight: '100vh' }}><Spinner /></div>;
  if (error) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F7F6F3' }}>
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: 48 }}>😕</p>
        <p style={{ fontWeight: 600, fontSize: 18 }}>Espacio no encontrado</p>
        <p style={{ color: '#888' }}>El link puede estar mal o el espacio fue eliminado</p>
      </div>
    </div>
  );

  const includes = [
    'Programa completo en video con acceso inmediato',
    'Comunidad privada activa con retos semanales',
    'Check-ins de progreso cada semana',
    'Tabla de posiciones y sistema de puntos',
    'Victorias automáticas celebradas por la comunidad',
  ];

  return (
    <div style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif", minHeight: '100vh', background: '#F7F6F3', color: '#1a1a1a' }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Serif+Display&display=swap" rel="stylesheet" />

      <div style={{ background: 'white', borderBottom: '1px solid #E8E6E0', padding: '0 1.5rem', height: 56, display: 'flex', alignItems: 'center' }}>
        <Logo />
      </div>

      <div style={{ maxWidth: 480, margin: '0 auto', padding: '2rem 1rem' }}>
        <div style={{ background: 'white', borderRadius: 20, overflow: 'hidden', border: '1px solid #E8E6E0' }}>

          {/* Header */}
          <div style={{ background: `linear-gradient(135deg, ${G} 0%, #1D9E75 100%)`, padding: '2.5rem 1.5rem', textAlign: 'center' }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', margin: '0 auto 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 600, color: 'white' }}>
              {space.coach?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <h1 style={{ color: 'white', margin: 0, fontSize: 24, fontWeight: 600 }}>{space.coach?.name}</h1>
            <p style={{ color: 'rgba(255,255,255,0.8)', margin: '4px 0 12px', fontSize: 14 }}>Coach · Allum</p>
            <span style={{ background: 'rgba(255,255,255,0.2)', color: 'white', fontSize: 12, padding: '4px 12px', borderRadius: 20 }}>
              {space.membersCount} miembros activos
            </span>
          </div>

          <div style={{ padding: '1.5rem' }}>
            <h2 style={{ fontSize: 20, fontWeight: 600, margin: '0 0 8px' }}>{space.name}</h2>
            {space.description && (
              <p style={{ color: '#555', lineHeight: 1.6, fontSize: 15, margin: '0 0 1.5rem' }}>{space.description}</p>
            )}

            {/* Includes */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: '1.5rem' }}>
              {includes.map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 14, color: '#333' }}>
                  <div style={{ width: 22, height: 22, borderRadius: '50%', background: GL, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                    <svg width="12" height="12" viewBox="0 0 12 12"><path d="M2 6l3 3 5-5" stroke={G} strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </div>
                  {item}
                </div>
              ))}
            </div>

            {/* Price */}
            <div style={{ background: '#F7F6F3', borderRadius: 14, padding: '1.25rem', textAlign: 'center', marginBottom: '1rem' }}>
              <p style={{ fontSize: 12, color: '#888', margin: '0 0 4px' }}>membresía mensual</p>
              <p style={{ fontSize: 36, fontWeight: 600, color: '#1a1a1a', margin: '0 0 4px' }}>
                ${space.price} <span style={{ fontSize: 16, color: '#888', fontWeight: 400 }}>{space.currency}/mes</span>
              </p>
              <p style={{ fontSize: 12, color: '#aaa', margin: 0 }}>Cancelá cuando quieras · Sin contratos</p>
            </div>

            {/* Buttons */}
            {error && (
              <div style={{ background: '#FEE2E2', color: '#A32D2D', padding: '10px 14px', borderRadius: 10, fontSize: 13, marginBottom: 12 }}>
                {error}
              </div>
            )}
            <button onClick={() => handleJoin('mercadopago')} disabled={joining} style={{
              width: '100%', background: G, color: 'white', border: 'none', borderRadius: 12,
              padding: '14px', fontSize: 16, fontWeight: 600, cursor: joining ? 'not-allowed' : 'pointer',
              marginBottom: 10, fontFamily: 'inherit', opacity: joining ? 0.7 : 1,
            }}>
              {joining ? 'Uniéndome...' : 'Unirme con MercadoPago'}
            </button>
            <button onClick={() => handleJoin('stripe')} disabled={joining} style={{
              width: '100%', background: 'white', color: G, border: `1.5px solid ${G}`,
              borderRadius: 12, padding: '13px', fontSize: 15, fontWeight: 500,
              cursor: joining ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
            }}>
              Unirme con tarjeta (Stripe)
            </button>
            <p style={{ textAlign: 'center', fontSize: 12, color: '#aaa', marginTop: 12 }}>
              🔒 Pago seguro · Datos protegidos
            </p>
          </div>
        </div>

        <p style={{ textAlign: 'center', fontSize: 12, color: '#ccc', marginTop: 16 }}>
          Powered by <span style={{ fontFamily: "'DM Serif Display', serif", color: G }}>Allum</span>
        </p>
      </div>
    </div>
  );
}
