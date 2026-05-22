import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Logo, Input, Button, G, GL } from '../components/ui';

export default function AuthPage({ onSuccess }) {
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('coach');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();

  const submit = async () => {
    setError(''); setLoading(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password, role);
      }
      onSuccess?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#F7F6F3', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Logo size={32} />
          <p style={{ color: '#888', fontSize: 14, margin: '8px 0 0' }}>
            {mode === 'login' ? 'Bienvenido de vuelta' : 'Creá tu cuenta gratis'}
          </p>
        </div>

        <div style={{ background: 'white', borderRadius: 20, padding: '2rem', border: '1px solid #E8E6E0' }}>
          {mode === 'register' && (
            <>
              <div style={{ display: 'flex', gap: 8, marginBottom: '1.5rem' }}>
                {['coach', 'member'].map(r => (
                  <button key={r} onClick={() => setRole(r)} style={{
                    flex: 1, padding: '10px', borderRadius: 10, cursor: 'pointer',
                    border: `1.5px solid ${role === r ? G : '#E8E6E0'}`,
                    background: role === r ? GL : 'white',
                    color: role === r ? G : '#888', fontSize: 13, fontWeight: 500,
                    fontFamily: 'inherit',
                  }}>
                    {r === 'coach' ? '🎯 Soy coach' : '💪 Soy alumno'}
                  </button>
                ))}
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <Input label="Tu nombre" value={name} onChange={setName} placeholder="Mari González" />
              </div>
            </>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
            <Input label="Email" type="email" value={email} onChange={setEmail} placeholder="tu@email.com" />
            <Input label="Contraseña" type="password" value={password} onChange={setPassword} placeholder="Mínimo 6 caracteres" />
          </div>

          {error && (
            <div style={{ background: '#FEE2E2', color: '#A32D2D', padding: '10px 14px', borderRadius: 10, fontSize: 13, marginBottom: '1rem' }}>
              {error}
            </div>
          )}

          <Button onClick={submit} size="full" disabled={loading}>
            {loading ? 'Cargando...' : mode === 'login' ? 'Entrar a Allum' : 'Crear cuenta'}
          </Button>

          <p style={{ textAlign: 'center', fontSize: 13, color: '#888', marginTop: '1.25rem' }}>
            {mode === 'login' ? '¿No tenés cuenta?' : '¿Ya tenés cuenta?'}{' '}
            <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
              style={{ background: 'none', border: 'none', color: G, cursor: 'pointer', fontWeight: 500, fontSize: 13 }}>
              {mode === 'login' ? 'Registrate gratis' : 'Iniciar sesión'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}