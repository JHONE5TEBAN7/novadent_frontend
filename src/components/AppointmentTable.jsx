import { Fragment, useState } from 'react';
import { Ban, CheckCircle2, Clock3, MoreVertical, Pencil } from 'lucide-react';

const dateFormatter = new Intl.DateTimeFormat('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
const timeFormatter = new Intl.DateTimeFormat('es-CO', { hour: '2-digit', minute: '2-digit' });

function displayStatus(appointment, readOnly) {
  const isExpired = readOnly &&
    appointment.status === 'Pendiente' &&
    new Date(appointment.date).getTime() < Date.now();
  return isExpired ? 'Expirada' : appointment.status;
}

export default function AppointmentTable({ appointments, patientName, patientPhone, dentistName, onEdit, onCancel, onMarkAttended, updatingAppointmentId, canManage, canStatus, canCancel, readOnly = false }) {
  const [contactAppointmentId, setContactAppointmentId] = useState(null);

  return (
    <div className="table-wrap"><table className="data-table"><thead><tr><th>Paciente</th><th>Odontólogo</th><th>Fecha y hora</th><th>Motivo</th><th>Estado</th>{!readOnly && <th>Acciones</th>}</tr></thead><tbody>
      {appointments.map((appointment) => {
        const status = displayStatus(appointment, readOnly);
        const statusClass = status.toLowerCase().replace(/\s+/g, '-');
        const patient = patientName(appointment.patientId);
        const phone = patientPhone(appointment.patientId);
        const contactOpen = contactAppointmentId === appointment.id;
        const canMarkAttended = canStatus &&
          appointment.status !== 'Atendida' &&
          appointment.status !== 'Cancelada';
        const showActions = !readOnly || canStatus;
        return (
          <Fragment key={appointment.id}>
            <tr>
              <td><div className="person-cell"><span className="person-avatar">{patient.slice(0, 1)}</span><span className="person-name">{patient}</span></div></td>
              <td>{dentistName(appointment.dentistId)}</td>
              <td><span className="date-cell"><strong>{dateFormatter.format(new Date(appointment.date))}</strong><small><Clock3 size={12} />{timeFormatter.format(new Date(appointment.date))}</small></span></td>
              <td>{appointment.reason}</td>
              <td><span className={`status-pill status-${statusClass}`}>{status}</span></td>
              {showActions && <td><div className="row-actions">
                {(canManage || canStatus) && <button className={`icon-button ${contactOpen ? 'is-active' : ''}`} type="button" title="Ver contacto del paciente" aria-label={`${contactOpen ? 'Ocultar' : 'Ver'} contacto de ${patient}`} aria-expanded={contactOpen} onClick={() => setContactAppointmentId(contactOpen ? null : appointment.id)}><MoreVertical size={18} /></button>}
                {!readOnly && (canManage || canStatus) && <button className="icon-button" type="button" title="Editar cita" onClick={() => onEdit(appointment)}><Pencil size={16} /></button>}
                {canMarkAttended && <button className="icon-button appointment-attend-button" type="button" title="Marcar cita como atendida" aria-label={`Marcar la cita de ${patient} como atendida`} disabled={updatingAppointmentId === appointment.id} onClick={() => onMarkAttended(appointment)}><CheckCircle2 size={17} /></button>}
                {!readOnly && (canManage || canCancel) && <button className="icon-button danger" type="button" title="Cancelar cita" disabled={appointment.status === 'Cancelada' || updatingAppointmentId === appointment.id} onClick={() => onCancel(appointment)}><Ban size={16} /></button>}
              </div></td>}
            </tr>
            {contactOpen && (canManage || canStatus) && <tr className="appointment-contact-row"><td colSpan={6}><div className="appointment-contact-card"><div><strong>{patient}</strong><span>Contacto para confirmar la cita</span></div>{phone ? <span className="appointment-contact-phone">{phone}</span> : <span className="appointment-contact-missing">No hay teléfono registrado</span>}</div></td></tr>}
          </Fragment>
        );
      })}
    </tbody></table></div>
  );
}
