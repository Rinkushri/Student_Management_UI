import { useState } from 'react';
import { api, errMsg } from '../api.js';

const reports = [
  { id: 'topGpa', label: 'Top students by GPA', fields: [{ k: 'n', label: 'How many?', def: 5 }] },
  { id: 'topMarks', label: 'Top students by marks', fields: [{ k: 'n', label: 'How many?', def: 5 }] },
  { id: 'birthYear', label: 'Students by birth year', fields: [{ k: 'year', label: 'Year', def: 2003 }] },
  { id: 'gpaRange', label: 'GPA range', fields: [{ k: 'min', label: 'Min GPA', def: 7.5, step: '0.01' }, { k: 'max', label: 'Max GPA', def: 9, step: '0.01' }] },
  { id: 'marksRange', label: 'Total marks range', fields: [{ k: 'min', label: 'Min marks', def: 350 }, { k: 'max', label: 'Max marks', def: 450 }] },
  { id: 'byEmail', label: 'Find by email', fields: [{ k: 'email', label: 'Email', def: '', type: 'email' }] },
];

export default function Reports() {
  const [type, setType] = useState(reports[0].id);
  const rep = reports.find((r) => r.id === type);
  const [vals, setVals] = useState({});
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');

  const val = (f) => vals[`${type}.${f.k}`] ?? f.def;
  const setVal = (f, v) => setVals({ ...vals, [`${type}.${f.k}`]: v });

  const run = async (e) => {
    e.preventDefault(); setError(''); setRows(null);
    const v = Object.fromEntries(rep.fields.map((f) => [f.k, val(f)]));
    try {
      let r;
      if (type === 'topGpa') r = await api.topGpa(v.n);
      if (type === 'topMarks') r = await api.topMarks(v.n);
      if (type === 'birthYear') r = await api.byBirthYear(v.year);
      if (type === 'gpaRange') r = await api.byGpaRange(v.min, v.max);
      if (type === 'marksRange') r = await api.byMarksRange(v.min, v.max);
      if (type === 'byEmail') r = await api.byEmail(v.email);
      setRows(Array.isArray(r) ? r : r ? [r] : []);
    } catch (e2) { setError(errMsg(e2)); }
  };

  return (
    <>
      <h2>Reports</h2>
      <section className="panel">
        <form className="toolbar" onSubmit={run}>
          <select value={type} onChange={(e) => { setType(e.target.value); setRows(null); setError(''); }}>
            {reports.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
          </select>
          {rep.fields.map((f) => (
            <label className="inline" key={f.k}>{f.label}
              <input type={f.type || 'number'} step={f.step} value={val(f)} onChange={(e) => setVal(f, e.target.value)} />
            </label>
          ))}
          <button className="btn primary">Run</button>
        </form>
        {error && <div className="alert error">{error}</div>}
        {rows && (
          <div className="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>DOB</th><th>Course</th><th>GPA</th><th>Marks</th></tr></thead>
              <tbody>
                {rows.length === 0 && <tr><td colSpan="7" className="center">No results</td></tr>}
                {rows.map((s) => (
                  <tr key={s.studentId}>
                    <td>{s.studentId}</td><td><b>{s.firstName} {s.lastName}</b></td><td>{s.email}</td>
                    <td>{s.dateOfBirth ? s.dateOfBirth.slice(0, 10) : '—'}</td>
                    <td><span className="chip">{s.course || '—'}</span></td><td>{s.gpa ?? '—'}</td><td>{s.totalMarks ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
