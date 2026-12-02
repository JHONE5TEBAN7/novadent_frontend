import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user } = useAuth();
  const [theme, setTheme] = useState(() => localStorage.getItem('novadent:theme') || 'light');
  const displayName = user?.name?.replace(/[._-]/g, ' ') || 'Administración';
  const role = String(user?.role ?? '').trim().toLowerCase();
  const roleLabels = {
    administrador: 'Administrador',
    admin: 'Administrador',
    odontologo: 'Odontólogo',
    doctor: 'Odontólogo',
    recepcionista: 'Recepcionista',
    receptionist: 'Recepcionista',
    paciente: 'Paciente',
    patient: 'Paciente',
  };
  const displayRole = roleLabels[role] ?? (role ? role.replace(/[_-]/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()) : 'Rol no definido');
  const isDark = theme === 'dark';

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('novadent:theme', theme);
  }, [theme]);

  return (
    <header className="topbar">
      <div className="topbar-actions">
        <button className="theme-toggle icon-button" type="button" aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'} aria-pressed={isDark} title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'} onClick={() => setTheme(isDark ? 'light' : 'dark')}>
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <div className="topbar-divider" />
        <div className="profile-chip"><span className="profile-avatar">{displayName.slice(0, 1).toUpperCase()}</span><span className="profile-copy"><strong>{displayName}</strong><small>{displayRole}</small></span></div>
      </div>
    </header>
  );
}