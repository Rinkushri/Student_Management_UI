import axios from 'axios';

export const BASE_URL = 'https://localhost:44376/api/students';

const http = axios.create({ baseURL: BASE_URL });

// Controller wraps most responses as { res: ... }
const unwrap = (r) => (r.data && r.data.res !== undefined ? r.data.res : r.data);

// Always returns an array, whatever shape the API sends
// (plain list, or StudentDto { studentResDtos, total })
export const toList = (d) => {
  if (Array.isArray(d)) return d;
  if (!d) return [];
  const inner = d.studentResDtos ?? d.items ?? d.data ?? d.res;
  if (Array.isArray(inner)) return inner;
  return typeof d === 'object' ? [d] : [];
};

// Normalises StudentDto { studentResDtos, total } to { items, total }
export const toPage = (d) => {
  const items = toList(d);
  const total = Number(d?.total ?? d?.totalCount ?? items.length) || 0;
  return { items, total };
};

export const api = {
  // ---------- Read: lists ----------
  getAll: () => http.get('/GetStudents').then(unwrap).then(toList),

  // Returns StudentDto { studentResDtos, total }
  getPaged: (pagenumber, pagesize) =>
    http
      .get('/GetStudentByPagination', { params: { pagenumber, pagesize } })
      .then(unwrap)
      .then(toPage),

  // Returns StudentDto { studentResDtos, total }
  search: (searchterm, pagenumber, pagesize) =>
    http
      .get('/SearchStudents', { params: { searchterm, pagenumber, pagesize } })
      .then(unwrap)
      .then(toPage),

  // Controller returns ALL students of the course (no paging), so page them here
  byCourse: async (course, pagenumber, pagesize) => {
    const d = await http
      .get('/GetStudentByDepartment', { params: { course } })
      .then(unwrap);
    const { items, total } = toPage(d);
    const start = (pagenumber - 1) * pagesize;
    return { items: items.slice(start, start + pagesize), total };
  },

  // ---------- Read: single student ----------
  getById: (id) => http.get(`/GetStudentById/${id}`).then(unwrap),
  byEmail: (email) => http.get('/GetStudentByEmail', { params: { email } }).then(unwrap), // object or null
  highestMark: () => http.get('/GetHighestMarkStudent').then(unwrap),

  // ---------- Read: filters / reports (service returns StudentDto) ----------
  byGpaRange: (min, max) =>
    http
      .get('/GetStudentsByGpaRange', { params: { mingpa: min, maxgpa: max } })
      .then(unwrap)
      .then(toList),

  byBirthYear: (year) =>
    http
      .get('/GetStudentsByBirthYear', { params: { birthyear: year } })
      .then(unwrap)
      .then(toList),

  topGpa: (count) =>
    http.get('/top-gpa', { params: { count } }).then(unwrap).then(toList),

  topMarks: (count) =>
    http.get('/GetTopStudentsByMarks', { params: { count } }).then(unwrap).then(toList),

  // Needs the extra controller action shown in the notes below
  byMarksRange: (min, max) =>
    http
      .get('/GetStudentsByMarksRange', { params: { minmarks: min, maxmarks: max } })
      .then(unwrap)
      .then(toList),

  // ---------- Read: stats ----------
  // Controller returns { totalcount: n }
  totalCount: () =>
    http
      .get('/GetTotalStudentCount')
      .then((r) => Number(r.data?.totalcount ?? r.data?.res ?? r.data) || 0),

  // [{ course, studentcount }]
  countByCourse: () => http.get('/GetStudentCountByCourse').then(unwrap).then(toList),

  // [{ course, avarage_gpa }]
  avgGpaByCourse: () => http.get('/average-gpa-by-course').then(unwrap).then(toList),

  // ["Civil", "Computer Science", ...]
  courses: () => http.get('/GetDistinctCourses').then(unwrap).then(toList),

  // ---------- Validation ----------
  // Your controller's IsEmailExists(email) has no "exclude id" option, so when
  // editing, look the student up by email and compare ids instead.
  emailExists: async (email, excludeStudentId) => {
    if (excludeStudentId) {
      const found = await api.byEmail(email);
      return !!found && found.studentId !== excludeStudentId;
    }
    const r = await http.get('/IsEmailExists', { params: { email } });
    return Boolean(r.data?.exists);
  },

  // ---------- Write ----------
  create: (dto) => http.post('/SaveStudent', dto).then(unwrap),
  update: (id, dto) => http.put(`/UpdateStudent/${id}`, dto).then(unwrap),
  remove: (id) => http.delete(`/DeleteStudent/${id}`).then(unwrap),
};

// Handles NotFound("text") string bodies and { message } / ProblemDetails bodies
export const errMsg = (e) => {
  const d = e?.response?.data;
  if (typeof d === 'string' && d) return d;
  return d?.message || d?.title || e?.message || 'Something went wrong';
};