import { Search } from 'lucide-react';

export default function AppointmentFilters({ search, onSearch, filter, onFilter, role }) {
  const placeholder = role === 'PACIENTE'
    ? 'Buscar por odontólogo o fecha'
    : role === 'ODONTOLOGO'
      ? 'Buscar por paciente, documento o fecha'
      : 'Buscar por paciente, documento, odontólogo o fecha';

  return (
    <div className="table-tools">
      <label className="search-box"><Search size={16} /><input value={search} onChange={(event) => onSearch(event.target.value)} placeholder={placeholder} aria-label={placeholder} /></label>
      <select className="filter-select" value={filter} onChange={(event) => onFilter(event.target.value)} aria-label="Filtrar por estado">
        <option>Todas</option><option>Confirmada</option><option>Pendiente</option><option>Atendida</option><option>Cancelada</option>
      </select>
    </div>
  );
}
