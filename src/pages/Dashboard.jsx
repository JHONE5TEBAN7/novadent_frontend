import { useEffect, useState } from 'react';
import { ArrowUpRight, CalendarPlus, CalendarCheck2, Clock3, UsersRound, UserRound, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard.jsx';
import Button from '../components/Button.jsx';
import { appointmentService } from '../services/appointmentService.js';
import { patientService } from '../services/patientService.js';
import { dentistService } from '../services/dentistService.js';
import { useAuth } from '../context/AuthContext.jsx';

const weekday = new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState({ appointments: [], patients: [], dentists: [] });
  const [loadError, setLoadError] = useState('');
  const [dataLoaded, setDataLoaded] = useState(false);
  const normalizedRole = String(user?.role ?? '').trim().toLowerCase();
  const role = {
    administrador: 'admin',
    odontologo: 'doctor',
    recepcionista: 'receptionist',
    paciente: 'patient',
  }[normalizedRole] ?? normalizedRole;
  const isDoctor = role === 'doctor';

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const [appointments, patients, dentists] = await Promise.all([
          appointmentService.list(),
          patientService.list(),
          dentistService.list(),
        ]);

        if (![appointments, patients, dentists].every(Array.isArray)) {
          throw new Error('Las rutas de citas, pacientes y odontólogos deben responder un arreglo JSON.');
        }

        if (active) {
          setData({ appointments, patients, dentists });
          setDataLoaded(true);
        }
      } catch (error) {
        if (active) {
          setLoadError(error instanceof Error ? error.message : 'Error desconocido al cargar los datos.');
        }
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const dentist = data.dentists.find((item) =>
    user?.dentistId != null && String(item.id) === String(user.dentistId)
  ) ?? data.dentists.find((item) =>
    user?.email && item.email?.trim().toLowerCase() === user.email.trim().toLowerCase()
  );
  const dentistId = dentist?.id ?? user?.dentistId;
  const dentistLinkMissing = dataLoaded && !loadError && isDoctor && dentistId == null;
  const scopedAppointments = isDoctor
    ? data.appointments.filter((item) =>
      dentistId != null && String(item.dentistId) === String(dentistId)
    )
    : data.appointments;
  const now = new Date();
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);
  const tomorrowStart = new Date(todayStart);
  tomorrowStart.setDate(tomorrowStart.getDate() + 1);
  const upcoming = scopedAppointments
    .filter((item) => new Date(item.date) >= now && item.status !== 'Cancelada')
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  const todayUpcoming = upcoming.filter((item) => new Date(item.date) < tomorrowStart);
  const pending = upcoming.filter((item) => item.status === 'Pendiente').length;
  const appointmentCount = scopedAppointments.length;
  const byId = (items) => Object.fromEntries(items.map((item) => [item.id, item.name]));
  const patientNames = byId(data.patients);
  const dentistNames = byId(data.dentists);
  const doctorPatientCount = new Set(scopedAppointments
    .filter((item) => item.patientId != null)
    .map((item) => String(item.patientId))).size;
  const metrics = isDoctor
    ? [
      { label: 'Citas de hoy', value: todayUpcoming.length, detail: 'Pendientes en tu agenda', icon: CalendarCheck2, tone: 'sky' },
      { label: 'Próximas citas', value: upcoming.length, detail: 'Citas aún por atender', icon: Clock3, tone: 'mint' },
      { label: 'Pacientes en agenda', value: doctorPatientCount, detail: 'Con citas registradas', icon: UsersRound, tone: 'blue' },
      { label: 'Por confirmar', value: pending, detail: 'Requieren confirmación', icon: Clock3, tone: 'peach' },
    ]
    : [
      { label: 'Total de pacientes', value: data.patients.length, detail: 'Pacientes registrados', icon: UsersRound, tone: 'sky' },
      { label: 'Odontólogos', value: data.dentists.length, detail: 'Equipo clínico activo', icon: UserRound, tone: 'mint' },
      { label: 'Citas programadas', value: appointmentCount, detail: 'En toda la agenda', icon: CalendarCheck2, tone: 'blue' },
      { label: 'Citas pendientes', value: scopedAppointments.filter((item) => item.status === 'Pendiente').length, detail: 'Requieren confirmación', icon: Clock3, tone: 'peach' },
    ];
  const firstName = user?.name?.trim().split(/\s+/)[0] || '';
  const appointmentList = isDoctor && todayUpcoming.length ? todayUpcoming : upcoming;
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const appointmentPath = '/appointments';
  const patientsPath = '/patients';
  const quickLinks = role === 'admin'
    ? [
      { to: '/patients', label: 'Registrar paciente', icon: UsersRound },
      { to: '/appointments', label: 'Ver agenda', icon: CalendarCheck2 },
      { to: '/dentists', label: 'Ver equipo clínico', icon: UserRound },
    ]
    : role === 'receptionist'
      ? [
        { to: '/patients', label: 'Registrar paciente', icon: UsersRound },
        { to: '/appointments', label: 'Ver agenda', icon: CalendarCheck2 },
      ]
      : role === 'doctor'
        ? [
          { to: '/appointments', label: 'Ver mis citas', icon: CalendarCheck2 },
          { to: '/patients', label: 'Ver mis pacientes', icon: UsersRound },
        ]
        : [];

  return (
    <>
      <div className="page-heading dashboard-heading"><div><span className="eyebrow">{weekday.format(new Date()).toUpperCase()}</span><h1>{isDoctor ? `Hola, ${firstName}` : 'Hola, qué bueno verte'} <span className="wave" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><path d="M16.5 12.5c2.6-.8 4.8.8 7.5.8s4.9-1.6 7.5-.8c4.2 1.3 5.2 5.4 3.8 9.2-1.2 3.3-3.1 5.4-4.1 9.6-.6 2.4-1.5 4-2.8 4-1.5 0-1.9-2.1-2.7-5-.5-1.8-1-2.5-1.7-2.5s-1.2.7-1.7 2.5c-.8 2.9-1.2 5-2.7 5-1.3 0-2.2-1.6-2.8-4-1-4.2-2.9-6.3-4.1-9.6-1.4-3.8-.4-7.9 3.8-9.2Z" fill="currentColor"/><path d="M19 18.5h10M24 13v11" stroke="var(--page-bg)" strokeLinecap="round" strokeWidth="2.5"/></svg></span></h1><p>{isDoctor ? `Esta es tu agenda clínica${dentist?.name ? `, ${dentist.name}` : ''}.` : 'Este es el resumen de tu clínica para hoy.'}</p></div><Link to="/appointments"><Button icon={CalendarPlus}>{isDoctor ? 'Ver mis citas' : 'Agendar una cita'}</Button></Link></div>
      {loadError && <p className="form-alert" role="alert">No se pudo cargar el resumen: {loadError}</p>}
      {dentistLinkMissing && <p className="form-alert" role="alert">Tu usuario de doctor aún no está vinculado a un perfil de odontólogo. Pide al administrador que revise la asociación de tu cuenta.</p>}
      <section className="metrics-grid" aria-label="Resumen de la clínica">
        {metrics.map(({ label, value, detail, icon: Icon, tone }, index) => {
          const to = isDoctor
            ? [
              `${appointmentPath}?day=${todayKey}`,
              appointmentPath,
              patientsPath,
              `${appointmentPath}?status=Pendiente`,
            ][index]
            : role === 'admin'
              ? [patientsPath, '/dentists', appointmentPath, `${appointmentPath}?status=Pendiente`][index]
              : role === 'receptionist'
                ? [patientsPath, null, appointmentPath, `${appointmentPath}?status=Pendiente`][index]
                : null;
          const content = (
            <>
              <div className={`metric-icon metric-${tone}`}><Icon size={19} /></div>
              <div className="metric-value">{value}</div>
              <div className="metric-label">{label}</div>
              <div className="metric-detail">{detail}</div>
              {to && <span className="metric-arrow"><ArrowUpRight size={16} /></span>}
            </>
          );
          return to
            ? <Link className="metric-card metric-card-link surface" key={label} to={to} aria-label={`${label}: ${value}. Abrir detalles`}>
              {content}
            </Link>
            : <article className="metric-card surface" key={label}>{content}</article>;
        })}
      </section>
      <section className="dashboard-lower">
        <div className="surface agenda-panel"><header className="panel-heading"><div><h2 className="section-title">{isDoctor && todayUpcoming.length ? 'Citas de hoy' : 'Próximas citas'}</h2><p>{isDoctor ? 'Tus pacientes y horarios programados' : 'Lo que viene en tu agenda'}</p></div><Link className="subtle-link" to="/appointments">{isDoctor ? 'Ver mis citas' : 'Ver agenda'} <ArrowUpRight size={15} /></Link></header>
          {appointmentList.length ? <div className="upcoming-list">{appointmentList.slice(0, 4).map((appointment) => <AppointmentCard key={appointment.id} appointment={appointment} patientName={patientNames[appointment.patientId]} dentistName={dentistNames[appointment.dentistId]} />)}</div> : <div className="empty-state">{isDoctor ? 'No tienes citas próximas en tu agenda.' : 'No hay citas próximas en la agenda.'}</div>}
        </div>
        <aside className="dashboard-aside">
          <div className="welcome-card"><div className="welcome-icon"><Sparkles size={18} /></div><span className="eyebrow">{isDoctor ? 'TU AGENDA CLÍNICA' : 'TU CLÍNICA, EN ORDEN'}</span><h2>{isDoctor ? <>Cada paciente,<br />una atención cercana.</> : <>Un día a la vez,<br />una sonrisa a la vez.</>}</h2><p>{isDoctor ? 'Consulta tus próximas citas y organiza la atención de tus pacientes.' : 'La agenda está lista para ayudarte a coordinar cada atención.'}</p><div className="welcome-foot"><span><i /> Sistema operativo</span><span>NovaDent</span></div></div>
          <div className="quick-card surface"><h3 className="section-title">Accesos rápidos</h3>{quickLinks.map(({ to, label, icon: Icon }) => <Link key={to} to={to}><Icon size={17} /><span>{label}</span><ArrowUpRight size={15} /></Link>)}</div>
        </aside>
      </section>
    </>
  );
}