import { useCallback, useEffect, useState } from 'react';
import { api, errMsg } from '../api.js';

const empty = { firstName: '', lastName: '', email: '', dateOfBirth: '', course: '', gpa: '', totalMarks: '' };

function StudentForm({ student, courses, onClose, onSaved }) {
  const editing = !!student;
  const [f, setF] = useState(editing ? { ...student, dateOfBirth: (student.dateOfBirth || '').slice(0, 10) } : empty);
  const [err, setErr] = useState('');
  const [emailErr, setEmailErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const checkEmail = async () => {
    if (!f.email) return setEmailErr('');
    try {
      const exists = await api.emailExists(f.email, editing ? student.studentId : undefined);
      setEmailErr((exists?.exists ?? exists) ? 'This email already exists' : '');
    } catch { /* ignore, server validates too */ }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (emailErr) return;
    setBusy(true); setErr('');
    const dto = {
      firstName: f.firstName.trim(), lastName: f.lastName.trim(), email: f.email.trim(),
      dateOfBirth: f.dateOfBirth || null, course: f.course || null,
      gpa: f.gpa === '' ? null : Number(f.gpa),
      totalMarks: f.totalMarks === '' ? null : Number(f.totalMarks),
    };
    try {
      if (editing) await api.update(student.studentId, dto); else await api.create(dto);
      onSaved(editing ? 'Student updated' : 'Student added');
    } catch (e2) { setErr(errMsg(e2)); } finally { setBusy(false); }
  };

  return (
    <div className="modal-bg" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h3>{editing ? 'Edit student' : 'Add student'}</h3>
        <div className="form-grid">
          <div><label>First name</label><input required value={f.firstName} onChange={set('firstName')} /></div>
          <div><label>Last name</label><input required value={f.lastName} onChange={set('lastName')} /></div>
          <div className="span2">
            <label>Email</label>
            <input required type="email" value={f.email} onChange={set('email')} onBlur={checkEmail} />
            {emailErr && <small className="err">{emailErr}</small>}
          </div>
          <div><label>Date of birth</label><input type="date" value={f.dateOfBirth} onChange={set('dateOfBirth')} /></div>
          <div>
            <label>Course</label>
            <input list="course-list" value={f.course || ''} onChange={set('course')} />
            <datalist id="course-list">{courses.map((c) => <option key={c} value={c} />)}</datalist>
          </div>
          <div><label>GPA</label><input type="number" step="0.01" min="0" max="10" value={f.gpa ?? ''} onChange={set('gpa')} /></div>
          <div><label>Total marks</label><input type="number" min="0" value={f.totalMarks ?? ''} onChange={set('totalMarks')} /></div>
        </div>
        {err && <div className="alert error">{err}</div>}
        <div className="actions">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy || !!emailErr}>{busy ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </div>
  );
}

export default function Students() {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(5);
  const [q, setQ] = useState('');
  const [term, setTerm] = useState('');
  const [course, setCourse] = useState('');
  const [courses, setCourses] = useState([]);
  const [modal, setModal] = useState(null); // null | 'new' | student
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  const flash = (text, type = 'ok') => { setMsg({ text, type }); setTimeout(() => setMsg(null), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = term ? await api.search(term, page, size)
        : course ? await api.byCourse(course, page, size)
        : await api.getPaged(page, size);
      setRows(r.items); setTotal(r.total);
    } catch (e) { flash(errMsg(e), 'error'); } finally { setLoading(false); }
  }, [term, course, page, size]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { api.courses().then(setCourses).catch(() => {}); }, [rows.length]);

  const pages = Math.max(1, Math.ceil(total / size));

  const remove = async (s) => {
    if (!window.confirm(`Delete ${s.firstName} ${s.lastName}?`)) return;
    try { await api.remove(s.studentId); flash('Student deleted'); if (rows.length === 1 && page > 1) setPage(page - 1); else load(); }
    catch (e) { flash(errMsg(e), 'error'); }
  };

  return (
    <>
      <div className="head">
        <h2>Students</h2>
        <button className="btn primary" onClick={() => setModal('new')}>＋ Add student</button>
      </div>
      {msg && <div className={`alert ${msg.type === 'error' ? 'error' : 'ok'}`}>{msg.text}</div>}

      <section className="panel">
        <form className="toolbar" onSubmit={(e) => { e.preventDefault(); setPage(1); setCourse(''); setTerm(q.trim()); }}>
          <input placeholder="Search by name or email…" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn">Search</button>
          <select value={course} onChange={(e) => { setPage(1); setTerm(''); setQ(''); setCourse(e.target.value); }}>
            <option value="">All courses</option>
            {courses.map((c) => <option key={c}>{c}</option>)}
          </select>
          {(term || course) && <button type="button" className="btn ghost" onClick={() => { setQ(''); setTerm(''); setCourse(''); setPage(1); }}>Clear</button>}
        </form>

        <div className="table-wrap">
          <table>
            <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>DOB</th><th>Course</th><th>GPA</th><th>Marks</th><th></th></tr></thead>
            <tbody>
              {loading && <tr><td colSpan="8" className="center">Loading…</td></tr>}
              {!loading && rows.length === 0 && <tr><td colSpan="8" className="center">No students found</td></tr>}
              {!loading && rows.map((s) => (
                <tr key={s.studentId}>
                  <td>{s.studentId}</td>
                  <td><b>{s.firstName} {s.lastName}</b></td>
                  <td>{s.email}</td>
                  <td>{s.dateOfBirth ? s.dateOfBirth.slice(0, 10) : '—'}</td>
                  <td><span className="chip">{s.course || '—'}</span></td>
                  <td>{s.gpa ?? '—'}</td>
                  <td>{s.totalMarks ?? '—'}</td>
                  <td className="row-actions">
                    <button className="btn small" onClick={() => setModal(s)}>Edit</button>
                    <button className="btn small danger" onClick={() => remove(s)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pager">
          <span className="muted">{total} students</span>
          <div>
            <select value={size} onChange={(e) => { setPage(1); setSize(Number(e.target.value)); }}>
              {[5, 10, 20, 50].map((n) => <option key={n} value={n}>{n} / page</option>)}
            </select>
            <button className="btn small" disabled={page <= 1} onClick={() => setPage(page - 1)}>‹ Prev</button>
            <span className="pageno">Page {page} of {pages}</span>
            <button className="btn small" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next ›</button>
          </div>
        </div>
      </section>

      {modal && (
        <StudentForm
          student={modal === 'new' ? null : modal}
          courses={courses}
          onClose={() => setModal(null)}
          onSaved={(m) => { setModal(null); flash(m); load(); }}
        />
      )}
    </>
  );
}
