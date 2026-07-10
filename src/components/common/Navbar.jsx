import { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import {
  Barbell,
  House,
  CalendarCheck,
  AppleLogo,
  Notebook,
  ChartLineUp,
  User,
  Sun,
  Moon,
  SignOut,
  Lock
} from '@phosphor-icons/react';

const Navbar = ({ currentView, onViewChange, needsProfileSetup }) => {
  const { theme, toggleTheme } = useTheme();
  const [rotate, setRotate] = useState(false);

  const handleThemeClick = () => {
    setRotate(true);
    toggleTheme();
    setTimeout(() => setRotate(false), 300);
  };

  const navItems = [
    { id: 'home', label: 'Home', icon: House },
    { id: 'plan', label: 'Plan', icon: CalendarCheck },
    { id: 'diet', label: 'Diet Plan', icon: AppleLogo },
    { id: 'log', label: 'Log', icon: Notebook },
    { id: 'report', label: 'Report', icon: ChartLineUp },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <nav className="navbar glass-panel">
      <div className="logo" style={{ cursor: needsProfileSetup ? 'default' : 'pointer', gap: 1 }} onClick={needsProfileSetup ? null : () => onViewChange('home')}>
        <Barbell weight="fill" /> Workout<span>Monitoring</span>
      </div>
      <ul className="nav-links">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isLocked = needsProfileSetup && item.id !== 'profile';
          return (
            <li
              key={item.id}
              className={`nav-item ${currentView === item.id ? 'active' : ''} ${isLocked ? 'locked' : ''}`}
              onClick={isLocked ? null : () => onViewChange(item.id)}
              title={isLocked ? "Complete your profile to unlock" : ""}
            >
              <Icon weight={currentView === item.id ? 'fill' : 'regular'} /> {item.label}
              {isLocked && <Lock className="lock-icon" weight="fill" size={14} />}
            </li>
          );
        })}
      </ul>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <div
          id="theme-toggle"
          style={{
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem',
            transition: 'transform 0.3s',
            transform: rotate ? 'rotate(360deg)' : 'rotate(0deg)'
          }}
          onClick={handleThemeClick}
          title="Toggle Light/Dark Theme"
        >
          {theme === 'light' ? (
            <Moon weight="fill" className="text-purple" />
          ) : (
            <Sun weight="fill" className="text-gold" />
          )}
        </div>
        <div
          className="logout"
          onClick={() => onViewChange('auth')}
          style={{ cursor: 'pointer' }}
        >
          <SignOut /> Logout
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
