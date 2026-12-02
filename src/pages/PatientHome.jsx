 import { CalendarDays, ChevronRight, UserCircle, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import welcomeIllustration from '../assets/patient-welcome.svg';

const shortcuts = [
  {
    to: '/appointments',
    title: 'Mis citas',
    description: 'Consulta tus citas y revisa tu agenda.',
    icon: CalendarDays,
  },
  {
    to: '/dentists',
    title: 'Odontólogos',
    description: 'Conoce al equipo clínico de NovaDent.',
    icon: UserRound,
  },
  {
    to: '/profile',
    title: 'Mi perfil',
    description: 'Revisa y actualiza tus datos personales.',
    icon: UserCircle,
  },
];

export default function PatientHome() {
  const { user } = useAuth();
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'bienvenido';

  return (
    <div className="patient-home">
      <section className="patient-welcome surface">
        <div className="patient-welcome-copy">
          <span className="eyebrow">TU ESPACIO NOVADENT</span>
          <h1>¡Hola, {firstName}!</h1>
          <p>Nos alegra tenerte aquí. ¿Qué te gustaría hacer hoy?</p>
        </div>
        <img
          className="patient-welcome-image"
          src={welcomeIllustration}
          alt="Ilustración dental de bienvenida"
        />
      </section>

      <section className="patient-shortcuts" aria-labelledby="patient-shortcuts-title">
        <div className="patient-shortcuts-heading">
          <h2 id="patient-shortcuts-title">¿A dónde quieres ir?</h2>
          <p>Elige una opción para continuar.</p>
        </div>
        <div className="patient-shortcuts-grid">
          {shortcuts.map(({ to, title, description, icon: Icon }) => (
            <Link className="patient-shortcut surface" key={to} to={to}>
              <span className="patient-shortcut-icon"><Icon size={20} /></span>
              <span className="patient-shortcut-copy">
                <strong>{title}</strong>
                <small>{description}</small>
              </span>
              <ChevronRight className="patient-shortcut-arrow" size={18} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
