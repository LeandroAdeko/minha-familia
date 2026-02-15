import React, { useState, useEffect } from 'react';
import GenealogyTree from './components/tree/GenealogyTree';
import AuthPage from './components/auth/AuthPage';
import OnboardingPage from './components/auth/OnboardingPage';
import styled from 'styled-components';
import { subscribeToAuthChanges } from './firebase/auth';
import { setupUserTree } from './firebase/db';
import { ToastProvider } from './contexts/ToastContext';

const AppContainer = styled.div`
  width: 100vw;
  height: 100vh;
  margin: 0;
  padding: 0;
  overflow: hidden;
  background-color: var(--app-bg);
`;

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('🔥 App useEffect starting...');
    
    // Fallback timeout to prevent infinite loading
    const timeoutId = setTimeout(() => {
      console.warn('⚠️ Auth timeout - forcing loading to false');
      setLoading(false);
    }, 3000);
    
    try {
      const unsubscribe = subscribeToAuthChanges(async (currentUser) => {
        console.log('👤 Auth state changed:', currentUser ? 'User logged in' : 'No user');
        clearTimeout(timeoutId);
        
        try {
          if (currentUser) {
            console.log('🌳 Setting up user tree...');
            const userData = await setupUserTree(currentUser);
            console.log('✅ User data:', userData);
            setUser({ ...currentUser, ...userData });
          } else {
            console.log('❌ No user - showing auth page');
            setUser(null);
          }
        } catch (error) {
          console.error("❌ Auth initialization error:", error);
          setUser(currentUser); 
        } finally {
          setLoading(false);
          console.log('✅ Loading complete');
        }
      });
      
      return () => {
        clearTimeout(timeoutId);
        unsubscribe();
      };
    } catch (error) {
      console.error('❌ Fatal error in useEffect:', error);
      clearTimeout(timeoutId);
      setLoading(false);
    }
  }, []);

  const handleOnboardingComplete = (updatedUser) => {
    setUser(updatedUser);
  };

  if (loading) {
    return (
      <AppContainer style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'var(--primary)', fontWeight: 'bold' }}>Carregando...</div>
      </AppContainer>
    );
  }

  // Determine view based on user state
  let view;
  if (!user) {
    view = <AuthPage onLoginSuccess={(u) => setUser(u)} />;
  } else if (!user.root_person_id && !user.current_tree_id) {
    // New user with no tree and no profile
    view = <OnboardingPage user={user} onComplete={handleOnboardingComplete} />;
  } else {
    // User with a tree (might be missing a profile if deleted)
    view = <GenealogyTree user={user} onProfileCreated={handleOnboardingComplete} />;
  }

  return (
    <ToastProvider>
      <AppContainer>
        <h1 style={{ position: 'fixed', top: 0, left: 0, zIndex: 9999, background: 'red', color: 'white', fontSize: '10px' }}>APP MOUNTED</h1>
        {view}
      </AppContainer>
    </ToastProvider>
  );
}

export default App;
