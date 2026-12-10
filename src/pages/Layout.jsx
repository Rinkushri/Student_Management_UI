import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">🎓 <span>StudentHub</span></div>
        <nav>
          <NavLink end to="/">📊 Dashboard</NavLink>
          <NavLink to="/students">👩‍🎓 Students</NavLink>
          <NavLink to="/reports">📈 Reports</NavLink>
        </nav>
        <div className="user">
          <div className="avatar">{user[0].toUpperCase()}</div>
          <div><strong>{user}</strong><br /><small>Administrator</small></div>
          <button className="btn ghost" onClick={() => { logout(); nav('/login'); }}>Logout</button>
        </div>
      </aside>
      <main className="content"><Outlet /></main>
    </div>
  );
}
