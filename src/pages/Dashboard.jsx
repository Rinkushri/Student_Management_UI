import { useEffect, useState } from 'react';
import { api, errMsg } from '../api.js';

// Handles both camelCase and the lowercase/typo property names from your DTOs
const cName = (x) => x.course ?? x.Course ?? 'Unassigned';
const cCount = (x) => x.studentCount ?? x.studentcount ?? 0;
const cAvg = (x) => x.averageGpa ?? x.avarage_gpa ?? x.avarageGpa ?? 0;

export default function Dashboard() {
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState([]);
  const [avgs, setAvgs] = useState([]);
  const [top, setTop] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.totalCount(), api.countByCourse(), api.avgGpaByCourse(), api.topGpa(3)])
      .then(([t, c, a, tp]) => { setTotal(t); setCounts(c); setAvgs(a); setTop(tp); })
      .catch((e) => setError(errMsg(e)));
  }, []);

  const max = Math.max(1, ...counts.map(cCount));
  const bestAvg = avgs.length ? Math.max(...avgs.map(cAvg)) : 0;

  return (
    <>
      <h2>Dashboard</h2>
      {error && <div className="alert error">{error}</div>}
      <div className="cards">
        <div className="stat"><span>Total students</span><b>{total}</b></div>
        <div className="stat"><span>Courses</span><b>{counts.length}</b></div>
        <div className="stat"><span>Highest course avg GPA</span><b>{Number(bestAvg).toFixed(2)}</b></div>
      </div>

      <div className="grid2">
        <section className="panel">
          <h3>Students per course</h3>
          {counts.map((c) => (
            <div className="bar-row" key={cName(c)}>
              <span>{cName(c)}</span>
              <div className="bar"><i style={{ width: `${(cCount(c) / max) * 100}%` }} /></div>
              <b>{cCount(c)}</b>
            </div>
          ))}
        </section>

        <section className="panel">
          <h3>Average GPA per course</h3>
          {avgs.map((a) => (
            <div className="bar-row" key={cName(a)}>
              <span>{cName(a)}</span>
              <div className="bar green"><i style={{ width: `${(cAvg(a) / 10) * 100}%` }} /></div>
              <b>{Number(cAvg(a)).toFixed(2)}</b>
            </div>
          ))}
        </section>
      </div>

      <section className="panel">
        <h3>🏆 Top 3 by GPA</h3>
        <table>
          <thead><tr><th>#</th><th>Name</th><th>Course</th><th>GPA</th></tr></thead>
          <tbody>
            {top.map((s, i) => (
              <tr key={s.studentId}><td>{i + 1}</td><td>{s.firstName} {s.lastName}</td><td>{s.course}</td><td>{s.gpa}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
