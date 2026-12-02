import { useEffect, useState } from 'react';
import { Info, UserRound } from 'lucide-react';
import PhoneInput, { isPossiblePhoneNumber } from 'react-phone-number-input';
import { useAuth } from '../context/AuthContext.jsx';
import { profileService } from '../services/profileService.js';
import Input from '../components/Input.jsx';
import Button from '../components/Button.jsx';

export default function Profile() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: '', phone: '', email: '' });
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const displayName = form.name || user?.name || 'Paciente';
  const initials = displayName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const profile = await profileService.get(user?.patientId);
        if (active && profile) {
          setForm({
            name: profile.name ?? '',
            phone: profile.phone ?? '',
            email: profile.email ?? '',
          });
        } else if (active) {
          setError('No se encontró la información del perfil.');
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      }
    }

    load();
    return () => { active = false; };
  }, [user?.patientId]);

  async function save(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    if (!isPossiblePhoneNumber(form.phone)) return setError('Ingresa un teléfono válido.');
    try {
      await profileService.update(user.patientId, form);
      setNotice('Tus datos fueron actualizados.');
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <>
      <div className="page-heading">
        <div><span className="eyebrow">CUENTA PERSONAL</span><h1>Mi perfil</h1><p>Administra la información de contacto de tu cuenta.</p></div>
      </div>
      <section className="profile-layout" aria-label="Información del perfil">
        <aside className="surface profile-identity">
          <div className="profile-identity-avatar" aria-hidden="true">{initials || <UserRound size={28} />}</div>
          <span className="eyebrow">PERFIL DE PACIENTE</span>
          <h2>{displayName}</h2>
          <p>Tu información de contacto te ayuda a mantener tus datos al día.</p>
          <div className="profile-identity-note"><Info size={17} /><span>Actualiza tu teléfono o correo si cambian para que la clínica tenga tus datos correctos.</span></div>
        </aside>
        <section className="surface profile-panel">
          <div className="profile-form-heading"><span className="eyebrow">INFORMACIÓN PERSONAL</span><h2>Datos de contacto</h2><p>Edita y guarda tus datos cuando lo necesites.</p></div>
          <form className="profile-form" onSubmit={save}>
            <Input id="profile-name" label="Nombre completo" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            <label className="field"><span className="field-label">Teléfono</span><PhoneInput international defaultCountry="CO" countryCallingCodeEditable={false} value={form.phone} onChange={(phone) => setForm({ ...form, phone: phone ?? '' })} /></label>
            <Input id="profile-email" label="Correo electrónico" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
            {error && <p className="form-alert" role="alert">{error}</p>}
            {notice && <p className="form-notice" role="status">{notice}</p>}
            <div className="profile-form-actions"><Button type="submit">Guardar datos</Button></div>
          </form>
        </section>
      </section>
    </>
  );
}
