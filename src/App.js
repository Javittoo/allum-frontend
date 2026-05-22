import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import CoachDashboard from './pages/CoachDashboard';
import MemberDashboard from './pages/MemberDashboard';
import PublicSpace from './pages/PublicSpace';
import { Spinner } from './components/ui';

function AppRouter() {
  const { user, loading } = useAuth();
  const [route, setRoute] = useState(() => {
    // Check if URL has a space slug: /s/slug
    const path = window.location.pathname;
    const match = path.match(/^\/s\/(.+)/);
    if (match) return { type: 'public', slug: match[1] };
    return { type: 'home' };
  });

  useEffect(() => {
    // Listen for hash changes (used for auth redirect)
    const handleHash = () => {
      if (window.location.hash === '#auth') setRoute({ type: 'auth' });
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#F7F6F3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Spinner />
    </div>
  );

  // Public space page
  if (route.type === 'public') {
    return (
      <PublicSpace
        slug={route.slug}
        onJoined={() => {
          if (user) setRoute({ type: 'home' });
          else setRoute({ type: 'auth' });
        }}
      />
    );
  }

  // Not logged in
  if (!user) {
    return <AuthPage onSuccess={() => setRoute({ type: 'home' })} />;
  }

  // Coach
  if (user.role === 'coach') {
    return <CoachDashboard />;
  }

  // Member
  return <MemberDashboard />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
}
