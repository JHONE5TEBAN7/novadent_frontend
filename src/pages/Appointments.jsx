import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Plus, RotateCcw } from 'lucide-react';
import Button from '../components/Button.jsx';
import Modal from '../components/Modal.jsx';
import AppointmentFilters from '../components/AppointmentFilters.jsx';
import AppointmentTable from '../components/AppointmentTable.jsx';
import AppointmentForm from '../components/AppointmentForm.jsx';
import DoctorAppointmentDateFilter from '../components/DoctorAppointmentDateFilter.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { appointmentService } from '../services/appointmentService.js';
import { patientService } from '../services/patientService.js';
import { dentistService } from '../services/dentistService.js';

const emptyForm = { patientId: '', dentistId: '', date: '', status: 'Pendiente', reason: '' };

function dateKey(value) {
  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function Appointments() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const rawRole = String(user?.role ?? '').trim().toUpperCase();
  const role = {
    ADMIN: 'ADMINISTRADOR',
    DOCTOR: 'ODONTOLOGO',
    RECEPTIONIST: 'RECEPCIONISTA',
    PATIENT: 'PACIENTE',
  }[rawRole] ?? rawRole;
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [dentists, setDentists] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState(() => {
    const status = searchParams.get('status');
    return ['Confirmada', 'Pendiente', 'Atendida', 'Cancelada'].includes(status) ? status : 'Todas';
  });
  const [appointmentView, setAppointmentView] = useState('upcoming');
  const [selectedDay, setSelectedDay] = useState(() => {
    const day = searchParams.get('day');
    return /^\d{4}-\d{2}-\d{2}$/.test(day ?? '') ? day : '';
  });
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [updatingAppointmentId, setUpdatingAppointmentId] = useState(null);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [dataLoadError, setDataLoadError] = useState('');

  async function loadData() {
    const [nextAppointments, nextPatients, nextDentists] = await Promise.all([appointmentService.list(), patientService.list(), dentistService.list()]);
    setAppointments(nextAppointments.sort((a, b) => new Date(a.date) - new Date(b.date)));
    setPatients(nextPatients);
    setDentists(nextDentists);
  }

  useEffect(() => {
    let active = true;
    loadData()
      .then(() => {
        if (active) setDataLoaded(true);
      })
      .catch((loadError) => {
        if (active) {
          setDataLoadError(loadError instanceof Error ? loadError.message : 'No se pudieron cargar las citas.');
        }
      });
    return () => { active = false; };
  }, []);

  function patientName(id) { return patients.find((item) => item.id === id)?.name ?? 'Paciente eliminado'; }
  function patientDocument(id) { return patients.find((item) => String(item.id) === String(id))?.document ?? ''; }
  function patientPhone(id) { return patients.find((item) => item.id === id)?.phone ?? ''; }
  function dentistName(id) { return dentists.find((item) => item.id === id)?.name ?? 'Sin asignar'; }

  function openForm(appointment = null) {
    setEditing(appointment);
    setError('');
    if (appointment) {
      setForm({ ...appointment, date: new Date(appointment.date).toISOString().slice(0, 16) });
    } else {
      setForm(getNewForm());
    }
    setFormOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    const patientId = role === 'PACIENTE' ? currentPatientId : form.patientId;
    if (!patientId) return setError('No encontramos tu perfil de paciente. Verifica que tu cuenta esté asociada a un paciente.');
    if (!form.dentistId) return setError('Selecciona un odontólogo.');
    if (!form.date || new Date(form.date) < new Date()) return setError('Selecciona una fecha y hora futuras.');
    if (!form.reason.trim()) return setError('Escribe el motivo de consulta.');
    const payload = {
      ...form,
      patientId,
      status: form.status || 'Pendiente',
      reason: form.reason.trim(),
      date: new Date(form.date).toISOString(),
    };
    try {
      if (editing) await appointmentService.update(editing.id, payload);
      else await appointmentService.create(payload);
      closeForm();
      await loadData();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'No fue posible guardar la cita.');
    }
  }

  async function cancelAppointment(appointment) {
    if (appointment.status === 'Cancelada' || !window.confirm(`¿Cancelar la cita de ${patientName(appointment.patientId)}?`)) return;
    setActionError('');
    setUpdatingAppointmentId(appointment.id);
    try {
      await appointmentService.update(appointment.id, { status: 'Cancelada' });
      await loadData();
    } catch (requestError) {
      setActionError(requestError instanceof Error ? requestError.message : 'No se pudo cancelar la cita.');
    } finally {
      setUpdatingAppointmentId(null);
    }
  }

  async function markAppointmentAttended(appointment) {
    setActionError('');
    setUpdatingAppointmentId(appointment.id);
    try {
      await appointmentService.update(appointment.id, { status: 'Atendida' });
      await loadData();
    } catch (requestError) {
      setActionError(requestError instanceof Error ? requestError.message : 'No se pudo marcar la cita como atendida.');
    } finally {
      setUpdatingAppointmentId(null);
    }
  }

  const currentPatient = patients.find((patient) =>
    user?.patientId != null && String(patient.id) === String(user.patientId)
  ) ?? patients.find((patient) =>
    user?.email && patient.email?.trim().toLowerCase() === user.email.trim().toLowerCase()
  );
  const currentPatientId = currentPatient?.id ?? user?.patientId;
  const currentDentist = dentists.find((dentist) =>
    user?.dentistId != null && String(dentist.id) === String(user.dentistId)
  ) ?? dentists.find((dentist) =>
    user?.email && dentist.email?.trim().toLowerCase() === user.email.trim().toLowerCase()
  );
  const currentDentistId = currentDentist?.id ?? user?.dentistId;
  const doctorPatientIds = new Set([
    ...(user?.patientIds ?? []).map(String),
    ...appointments
      .filter((appointment) => currentDentistId != null && String(appointment.dentistId) === String(currentDentistId))
      .map((appointment) => String(appointment.patientId)),
  ]);
  const roleAppointments = appointments.filter((appointment) => {
    if (role === 'PACIENTE') {
      return currentPatientId != null &&
        appointment.patientId != null &&
        String(appointment.patientId) === String(currentPatientId);
    }
    if (role === 'ODONTOLOGO') {
      return currentDentistId != null && String(appointment.dentistId) === String(currentDentistId);
    }
    return true;
  });
  const filtered = roleAppointments.filter((appointment) => {
    const date = new Date(appointment.date);
    const dateText = date.toLocaleDateString('es-CO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const searchableText = [
      role === 'PACIENTE' ? '' : patientName(appointment.patientId),
      role === 'PACIENTE' ? '' : patientDocument(appointment.patientId),
      role === 'ODONTOLOGO' ? '' : dentistName(appointment.dentistId),
      dateText,
      date.toISOString().slice(0, 10),
    ].join(' ').toLowerCase();
    const matchesText = searchableText.includes(search.trim().toLowerCase());
    const matchesDay = role !== 'ODONTOLOGO' || !selectedDay || dateKey(appointment.date) === selectedDay;
    return matchesText && matchesDay && (filter === 'Todas' || appointment.status === filter);
  });
  const now = Date.now();
  const isUpcoming = (appointment) =>
    appointment.status !== 'Cancelada' && new Date(appointment.date).getTime() >= now;
  const upcomingAppointments = filtered
    .filter(isUpcoming)
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  const historyAppointments = filtered
    .filter((appointment) => !isUpcoming(appointment))
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  const canManage = ['ADMINISTRADOR', 'RECEPCIONISTA'].includes(role);
  const canStatus = role === 'ODONTOLOGO';
  const canCancel = role === 'PACIENTE';
  const formPatients = role === 'ODONTOLOGO'
    ? patients.filter((patient) => doctorPatientIds.has(String(patient.id)))
    : patients;
  const canCreateAppointment = ['ADMINISTRADOR', 'RECEPCIONISTA', 'PACIENTE'].includes(role);

  function getNewForm() {
    return {
      ...emptyForm,
      patientId: role === 'PACIENTE' ? currentPatientId ?? '' : (role === 'ODONTOLOGO' ? (formPatients[0]?.id ?? '') : (patients[0]?.id ?? '')),
      dentistId: role === 'ODONTOLOGO' ? currentDentistId ?? '' : '',
    };
  }

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
    setForm(getNewForm());
    setError('');
  }

  function renderAppointmentSection(title, items, emptyMessage, readOnly = false) {
    return (
      <section className="surface table-panel appointment-list-panel">
        <div className="table-toolbar">
          <div className="toolbar-title"><h2 className="section-title">{title}</h2><span className="count-badge">{items.length}</span></div>
        </div>
        {items.length
          ? <AppointmentTable appointments={items} patientName={patientName} patientPhone={patientPhone} dentistName={dentistName} onEdit={openForm} onCancel={cancelAppointment} onMarkAttended={markAppointmentAttended} updatingAppointmentId={updatingAppointmentId} canManage={canManage} canStatus={canStatus} canCancel={canCancel} readOnly={readOnly} />
          : <div className="empty-state">{emptyMessage}</div>}
      </section>
    );
  }

  return (
    <>
      <div className="page-heading"><div><span className="eyebrow">AGENDA CLÍNICA</span><h1>{role === 'PACIENTE' ? 'Mis citas' : role === 'ODONTOLOGO' ? 'Mis citas' : 'Citas'}</h1><p>{role === 'ODONTOLOGO' ? `Agenda de ${currentDentist?.name ?? user?.name ?? 'tu perfil de odontólogo'}.` : 'Organiza y da seguimiento a las atenciones de tu clínica.'}</p></div>{canCreateAppointment && <Button icon={Plus} onClick={() => openForm()} disabled={!patients.length || !dentists.length}>{role === 'PACIENTE' ? 'Agendar mi cita' : 'Nueva cita'}</Button>}</div>
      {dataLoadError && <p className="form-alert" role="alert">No se pudieron cargar las citas: {dataLoadError}</p>}
      {dataLoaded && role === 'ODONTOLOGO' && currentDentistId == null && <p className="form-alert" role="alert">Tu usuario de doctor aún no está vinculado a un perfil de odontólogo. Pide al administrador que revise la asociación de tu cuenta.</p>}
      {actionError && <p className="form-alert" role="alert">{actionError}</p>}
      <div className={`appointment-page-tools ${role === 'ODONTOLOGO' ? 'doctor-appointment-tools' : ''}`}>
        <AppointmentFilters search={search} onSearch={setSearch} filter={filter} onFilter={setFilter} role={role} />
        {role === 'ODONTOLOGO' && <div className="appointment-day-filter">
          <DoctorAppointmentDateFilter value={selectedDay} onChange={(day) => { setSelectedDay(day); setAppointmentView('upcoming'); }} />
          {selectedDay && <button className="appointment-show-all" type="button" onClick={() => setSelectedDay('')}><RotateCcw size={14} /> Ver todas</button>}
        </div>}
      </div>
      {role === 'PACIENTE' ? (
        <div className="appointment-list-stack">
          {renderAppointmentSection('Próximas citas', upcomingAppointments, 'No tienes próximas citas.')}
          {renderAppointmentSection('Historial de citas', historyAppointments, 'Tus citas anteriores aparecerán aquí.', true)}
        </div>
      ) : role === 'ODONTOLOGO' && selectedDay ? (
        renderAppointmentSection(
          `Citas del ${new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${selectedDay}T12:00:00`))}`,
          filtered.sort((a, b) => new Date(a.date) - new Date(b.date)),
          'No tienes citas agendadas para este día.',
          new Date(`${selectedDay}T23:59:59`).getTime() < Date.now()
        )
      ) : (
        <>
          <div className="appointment-view-tabs" role="group" aria-label="Sección de citas">
            <button type="button" aria-pressed={appointmentView === 'upcoming'} className={appointmentView === 'upcoming' ? 'is-active' : ''} onClick={() => setAppointmentView('upcoming')}>Próximas <span>{upcomingAppointments.length}</span></button>
            <button type="button" aria-pressed={appointmentView === 'history'} className={appointmentView === 'history' ? 'is-active' : ''} onClick={() => setAppointmentView('history')}>Historial <span>{historyAppointments.length}</span></button>
          </div>
          {appointmentView === 'upcoming'
            ? renderAppointmentSection('Próximas citas', upcomingAppointments, 'No hay próximas citas para este filtro.')
            : renderAppointmentSection('Historial de citas', historyAppointments, 'No hay citas anteriores para este filtro.', true)}
        </>
      )}
      {formOpen && <Modal title={editing ? 'Editar cita' : 'Agendar una cita'} onClose={closeForm} wide>
        <AppointmentForm form={form} setForm={setForm} onSubmit={handleSubmit} onClose={closeForm} editing={editing} patients={formPatients} dentists={dentists} appointments={appointments} error={error} isPatient={role === 'PACIENTE'} isDentist={role === 'ODONTOLOGO'} />
      </Modal>}
    </>
  );
}
