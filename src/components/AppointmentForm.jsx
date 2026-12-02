import { useMemo, useState } from 'react';
import { CalendarDays, CalendarPlus, Clock3, Stethoscope, UserRound } from 'lucide-react';
import Button from './Button.jsx';
import Input from './Input.jsx';
import AppointmentCalendar from './AppointmentCalendar.jsx';

const timeSlots = ['08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30','12:00','14:00','14:30','15:00','15:30','16:00','16:30','17:00'];

export default function AppointmentForm({ form, setForm, onSubmit, onClose, editing, patients, dentists, appointments, error, isPatient, isDentist }) {
  const [selectedDate, setSelectedDate] = useState(form.date ? form.date.slice(0, 10) : '');
  const occupied = useMemo(() => appointments.filter((item) =>
    (!editing || String(item.id) !== String(editing.id)) &&
    item.status !== 'Cancelada' &&
    (String(item.dentistId) === String(form.dentistId) ||
      (form.patientId && String(item.patientId) === String(form.patientId)))
  ), [appointments, editing, form.dentistId, form.patientId]);

  const availableSlots = timeSlots.filter((time) => {
    if (!selectedDate) return false;
    const candidate = new Date(`${selectedDate}T${time}:00`).getTime();
    return candidate > Date.now() && !occupied.some((item) => new Date(item.date).getTime() === candidate);
  });

  const selectedTime = form.date?.slice(0, 10) === selectedDate ? form.date.slice(11, 16) : '';
  const selectedDateLabel = selectedDate
    ? new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
      .format(new Date(`${selectedDate}T12:00:00`))
    : '';
  const canBook = Boolean(form.dentistId && selectedDate && selectedTime && (isPatient || form.patientId));

  function changeDate(date) {
    setSelectedDate(date);
    setForm((current) => ({ ...current, date: '' }));
  }

  function changeProvider(event) {
    setForm((current) => ({ ...current, dentistId: event.target.value, date: '' }));
    setSelectedDate('');
  }

  function changePatient(event) {
    setForm((current) => ({ ...current, patientId: event.target.value, date: '' }));
    setSelectedDate('');
  }

  function changeTime(time) {
    setForm((current) => ({ ...current, date: `${selectedDate}T${time}` }));
  }

  return (
    <form className="entity-form appointment-form" onSubmit={onSubmit}>
      <section className="appointment-form-section">
        <div className="appointment-step-heading">
          <span className="appointment-step-number">1</span>
          <div><h3>{isPatient ? 'Elige tu odontólogo' : 'Selecciona paciente y odontólogo'}</h3><p>{isPatient ? 'Selecciona el profesional que atenderá tu consulta.' : 'Elige quién recibirá la atención y con quién deseas atenderte.'}</p></div>
        </div>
        <div className={`appointment-party-grid ${isPatient ? 'is-single' : ''}`}>
          {!isPatient && (
            <label className="field">
              <span className="field-label"><UserRound size={14} /> Paciente</span>
              <select className="field-control" required disabled={isDentist && !editing} value={form.patientId} onChange={changePatient}>
                <option value="" disabled>Selecciona un paciente</option>
                {patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.name}</option>)}
              </select>
            </label>
          )}
          {isDentist ? (
            <Input id="appointment-dentist" label="Odontólogo" value={dentists.find((item) => String(item.id) === String(form.dentistId))?.name ?? 'Mi agenda'} disabled />
          ) : (
            <label className="field">
              <span className="field-label"><Stethoscope size={14} /> Odontólogo</span>
              <select className="field-control" required value={form.dentistId} onChange={changeProvider}>
                <option value="" disabled>Selecciona un odontólogo</option>
                {dentists.map((dentist) => <option key={dentist.id} value={dentist.id}>{dentist.name} · {dentist.specialty}</option>)}
              </select>
            </label>
          )}
        </div>
      </section>

      <section className="appointment-form-section">
        <div className="appointment-step-heading">
          <span className="appointment-step-number">2</span>
          <div><h3>Selecciona fecha y hora</h3><p>Consulta la disponibilidad y elige el horario que mejor te convenga.</p></div>
        </div>
        <div className="appointment-schedule-grid">
          <div className="appointment-calendar-field">
            <span className="field-label"><CalendarDays size={14} /> Fecha de la cita</span>
            <AppointmentCalendar value={selectedDate} onChange={changeDate} occupiedDates={occupied.map((item) => item.date)} />
          </div>
          <div className="appointment-times-panel">
            <div className="appointment-times-heading">
              <span className="field-label"><Clock3 size={14} /> Horarios disponibles</span>
              {selectedDateLabel && <small>{selectedDateLabel}</small>}
            </div>
            {!selectedDate ? (
              <div className="appointment-time-message">Selecciona un día en el calendario para ver los horarios.</div>
            ) : availableSlots.length ? (
              <div className="appointment-time-grid">
                {availableSlots.map((time) => (
                  <button
                    key={time}
                    className={`appointment-time-option ${selectedTime === time ? 'is-selected' : ''}`}
                    type="button"
                    aria-pressed={selectedTime === time}
                    onClick={() => changeTime(time)}
                  >{time}</button>
                ))}
              </div>
            ) : (
              <div className="appointment-time-message">No hay horarios disponibles para este día. Elige otra fecha.</div>
            )}
          </div>
        </div>
      </section>

      <section className="appointment-form-section appointment-reason-section">
        <div className="appointment-step-heading">
          <span className="appointment-step-number">3</span>
          <div><h3>Detalles de la consulta</h3><p>Cuéntanos brevemente el motivo de tu visita.</p></div>
        </div>
        <div className="appointment-details-grid">
          <Input id="appointment-reason" label="Motivo de consulta" placeholder="Ej. Control de ortodoncia" value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} required />
          {!isPatient && (
            <label className="field">
              <span className="field-label">Estado</span>
              <select className="field-control" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                <option>Pendiente</option><option>Confirmada</option><option>Atendida</option><option>Cancelada</option>
              </select>
            </label>
          )}
        </div>
      </section>

      {error && <p className="form-alert" role="alert">{error}</p>}
      <div className="modal-actions appointment-form-actions">
        <Button variant="secondary" type="button" onClick={onClose}>Cancelar</Button>
        <Button type="submit" icon={CalendarPlus} disabled={!canBook}>{editing ? 'Guardar cambios' : 'Confirmar cita'}</Button>
      </div>
    </form>
  );
}
