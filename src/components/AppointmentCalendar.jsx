import Calendar from 'react-calendar';

export default function AppointmentCalendar({ value, onChange, occupiedDates = [] }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const appointmentsPerDay = new Map();
  occupiedDates.forEach((value) => {
    const key = new Date(value).toDateString();
    appointmentsPerDay.set(key, (appointmentsPerDay.get(key) ?? 0) + 1);
  });

  return (
    <div className="appointment-calendar">
      <Calendar
        locale="es-CO"
        value={value ? new Date(`${value}T12:00:00`) : null}
        onChange={(date) => onChange(date.toISOString().slice(0, 10))}
        minDate={today}
        tileDisabled={({ date }) => (appointmentsPerDay.get(date.toDateString()) ?? 0) >= 16}
      />
    </div>
  );
}
