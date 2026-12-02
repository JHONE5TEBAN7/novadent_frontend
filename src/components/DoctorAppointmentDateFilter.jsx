import { useEffect, useRef, useState } from 'react';
import Calendar from 'react-calendar';
import { CalendarDays, ChevronDown } from 'lucide-react';

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function DoctorAppointmentDateFilter({ value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const selectedDate = value ? new Date(`${value}T12:00:00`) : null;
  const dateLabel = selectedDate
    ? new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'long', year: 'numeric' }).format(selectedDate)
    : 'Seleccionar fecha';

  useEffect(() => {
    function handlePointerDown(event) {
      if (!containerRef.current?.contains(event.target)) setIsOpen(false);
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') setIsOpen(false);
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  function selectDate(date) {
    onChange(toDateKey(date));
    setIsOpen(false);
  }

  return (
    <div className="doctor-date-filter" ref={containerRef}>
      <button
        className={`doctor-date-trigger ${value ? 'has-date' : ''}`}
        type="button"
        aria-label={value ? `Fecha seleccionada: ${dateLabel}` : 'Seleccionar fecha para filtrar citas'}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <CalendarDays size={18} aria-hidden="true" />
        <span className="doctor-date-trigger-copy">
          <small>Ver citas por día</small>
          <strong>{dateLabel}</strong>
        </span>
        <ChevronDown className={isOpen ? 'is-open' : ''} size={16} aria-hidden="true" />
      </button>
      {isOpen && (
        <div className="doctor-date-popover" role="dialog" aria-label="Seleccionar día de citas">
          <div className="doctor-date-popover-heading">
            <div><strong>Selecciona un día</strong><span>Consulta las citas de esa fecha</span></div>
            <button type="button" onClick={() => selectDate(new Date())}>Hoy</button>
          </div>
          <Calendar
            locale="es-CO"
            value={selectedDate}
            onChange={selectDate}
            calendarType="iso8601"
          />
        </div>
      )}
    </div>
  );
}
