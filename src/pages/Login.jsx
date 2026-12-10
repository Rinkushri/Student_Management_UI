import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [error, setError] = useState('');
  if (user) return <Navigate to="/" replace />;

  const submit = (e) => {
    e.preventDefault();
    if (login(id, pw)) nav('/');
    else setError('Invalid login ID or password');
  };

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={submit}>
        <div className="logo">🎓</div>
        <h1>Student Management</h1>
        <p className="muted">Sign in to continue</p>
        <label>Login ID</label>
        <input value={id} onChange={(e) => setId(e.target.value)} placeholder="Enter login ID" autoFocus />
        <label>Password</label>
        <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Enter password" />
        {error && <div className="alert error">{error}</div>}
        <button className="btn primary full" type="submit">Sign in</button>
      </form>
    </div>
  );
}
