import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import Sidebar from './components/Sidebar.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Appointments from './pages/Appointments.jsx';
import Patients from './pages/Patients.jsx';
import Dentists from './pages/Dentists.jsx';
import NotFound from './pages/NotFound.jsx';
import Profile from './pages/Profile.jsx';
import Users from './pages/Users.jsx';
import AccessDenied from './pages/AccessDenied.jsx';
import PatientHome from './pages/PatientHome.jsx';

const routeRoles = {
  '/dashboard': ['admin', 'doctor', 'receptionist'],
  '/appointments': ['admin', 'doctor', 'receptionist', 'patient'],
  '/patients': ['admin', 'doctor', 'receptionist'],
  '/dentists': ['admin', 'patient'],
  '/profile': ['patient'],
  '/users': ['admin'],
};

function normalizeRole(role) {
  const value = String(role ?? '').trim().toLowerCase();
  return {
    administrador: 'admin',
    odontologo: 'doctor',
    recepcionista: 'receptionist',
    paciente: 'patient',
  }[value] ?? value;
}

function RoleRoute({ allowed, children }) {
  const { user } = useAuth();
  const role = normalizeRole(user?.role);
  if (!allowed.includes(role)) return <AccessDenied />;
  return children;
}

function ProtectedLayout() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <Navbar />
        <main className="page-content">
          <Routes>
            <Route path="/" element={normalizeRole(user.role) === 'patient' ? <PatientHome /> : <Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<RoleRoute allowed={routeRoles['/dashboard']}><Dashboard /></RoleRoute>} />
            <Route path="/appointments" element={<RoleRoute allowed={routeRoles['/appointments']}><Appointments /></RoleRoute>} />
            <Route path="/patients" element={<RoleRoute allowed={routeRoles['/patients']}><Patients /></RoleRoute>} />
            <Route path="/dentists" element={<RoleRoute allowed={routeRoles['/dentists']}><Dentists /></RoleRoute>} />
            <Route path="/profile" element={<RoleRoute allowed={routeRoles['/profile']}><Profile /></RoleRoute>} />
            <Route path="/users" element={<RoleRoute allowed={routeRoles['/users']}><Users /></RoleRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const { user } = useAuth();
  const isPatient = normalizeRole(user?.role) === 'patient';

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={isPatient ? '/' : '/dashboard'} replace /> : <Login />} />
      <Route path="/*" element={<ProtectedLayout />} />
    </Routes>
  );
}