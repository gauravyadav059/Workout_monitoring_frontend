import { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import { AuthScreen } from './features/auth';
import { DashboardScreen } from './features/dashboard';
import { PlanScreen } from './features/workout-plan';
import { DietScreen } from './features/diet-plan';
import { LogScreen } from './features/workout-log';
import { ReportScreen } from './features/health-report';
import { ProfileScreen } from './features/profile';
import { apiClient } from './services/api';
import './styles/index.css';

const App = () => {
  const [currentView, setCurrentView] = useState('auth');
  const [needsProfileSetup, setNeedsProfileSetup] = useState(false);

  const checkProfileCompleteness = async () => {
    const isSignupSetup = localStorage.getItem('needs_profile_setup') === 'true';
    if (isSignupSetup) return true;

    try {
      const data = await apiClient.get('/updateProfile/profile');
      const hasDietPreference = data.dite_preference;
      const hasFocus = data.fitnessFocus;
      if (!data.age || !data.gender || !data.height || !data.weight || !data.address || !hasDietPreference || !hasFocus) {
        return true;
      }
      return false;
    } catch {
      const localAge = localStorage.getItem('profile_age');
      const localGender = localStorage.getItem('profile_gender');
      const localHeight = localStorage.getItem('profile_height');
      const localWeight = localStorage.getItem('profile_weight');
      const localAddress = localStorage.getItem('profile_address');
      const localDiet = localStorage.getItem('profile_diet');
      const localFocus = localStorage.getItem('profile_focus');

      if (!localAge || !localGender || !localHeight || !localWeight || !localAddress || !localDiet || !localFocus) {
        return true;
      }
      return false;
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      const authStatus = localStorage.getItem('user_authenticated');
      if (authStatus === 'true') {
        const needsSetup = await checkProfileCompleteness();
        if (needsSetup) {
          localStorage.setItem('needs_profile_setup', 'true');
          setNeedsProfileSetup(true);
          setCurrentView('profile');
        } else {
          localStorage.setItem('needs_profile_setup', 'false');
          setNeedsProfileSetup(false);
          setCurrentView('home');
        }
      } else {
        setCurrentView('auth');
      }
    };
    initAuth();
  }, []);

  const handleLoginSuccess = async () => {
    const needsSetup = await checkProfileCompleteness();
    if (needsSetup) {
      localStorage.setItem('needs_profile_setup', 'true');
      setNeedsProfileSetup(true);
      setCurrentView('profile');
    } else {
      localStorage.setItem('needs_profile_setup', 'false');
      setNeedsProfileSetup(false);
      setCurrentView('home');
    }
  };

  const handleViewChange = (viewId) => {
    if (viewId === 'auth') {
      localStorage.clear();
      setNeedsProfileSetup(false);
    }
    // Prevent navigating away if profile setup is required
    if (needsProfileSetup && viewId !== 'profile' && viewId !== 'auth') {
      return;
    }
    setCurrentView(viewId);
  };

  const renderView = () => {
    switch (currentView) {
      case 'home':
        return <DashboardScreen onViewChange={handleViewChange} />;
      case 'plan':
        return <PlanScreen onViewChange={handleViewChange} />;
      case 'diet':
        return <DietScreen />;
      case 'log':
        return <LogScreen />;
      case 'report':
        return <ReportScreen />;
      case 'profile':
        return <ProfileScreen onViewChange={handleViewChange} onProfileComplete={() => setNeedsProfileSetup(false)} />;
      default:
        return <DashboardScreen onViewChange={handleViewChange} />;
    }
  };

  if (currentView === 'auth') {
    return (
      <ThemeProvider>
        <AuthScreen onLoginSuccess={handleLoginSuccess} />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <Layout currentView={currentView} onViewChange={handleViewChange} needsProfileSetup={needsProfileSetup}>
        {renderView()}
      </Layout>
    </ThemeProvider>
  );
};

export default App;
