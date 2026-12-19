import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const pages = ['Overview', 'Assignments', 'Courses'];
const blank = { title: '', course: '', dueDate: '', completed: false };

function currentPage() {
  return pages.find((page) => location.hash === '#' + page.toLowerCase()) ?? 'Overview';
}

async function api(path, method = 'GET', data) {
  const response = await fetch('/api/' + path, {
    method,
    headers: data ? { 'Content-Type': 'application/json' } : undefined,
    body: data ? JSON.stringify(data) : undefined,
  });
  if (response.status === 400) throw new Error('Check that all required fields are filled in.');
  if (response.status === 404) throw new Error('This item could not be found. Reload the page.');
  if (response.status === 409) throw new Error('A course with that name already exists.');
  if (!response.ok) throw new Error('Could not reach CampusFlow. Check that the backend is running.');
  if (response.status !== 204) return response.json();
}

function dayLabel(date) {
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    .format(new Date(date + 'T00:00:00'));
}

function todayDate() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part) => String(part).padStart(2, '0')).join('-');
}

function courseKey(name) {
  return name.trim().toLowerCase();
}

function AssignmentList({ items, status, onEdit, onDelete, busy }) {
  if (!items.length) return <p className="empty">No assignments to display.</p>;
  return (
    <ul className="assignments">
      {items.map((item) => (
        <li key={item.id}>
          <div className="item-main"><strong>{item.title}</strong><span>{item.course}</span></div>
          <time dateTime={item.dueDate}>{dayLabel(item.dueDate)}</time>
          <span className={'status ' + status(item).toLowerCase()}>{status(item)}</span>
          {onEdit && <div className="row-actions">
            <button type="button" disabled={busy} onClick={() => onEdit(item)}>Edit</button>
            <button type="button" disabled={busy} onClick={() => onDelete(item)}>Delete</button>
          </div>}
        </li>
      ))}
    </ul>
  );
}

function App() {
  const [page, setPage] = useState(currentPage);
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [courseName, setCourseName] = useState('');
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All statuses');
  const [courseFilter, setCourseFilter] = useState('');
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setBusy(true);
    setError('');
    try {
      const [assignmentData, courseData] = await Promise.all([api('assignments'), api('courses')]);
      setAssignments(assignmentData);
      setCourses(courseData);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    function navigate() { setPage(currentPage()); }
    window.addEventListener('hashchange', navigate);
    load();
    return () => window.removeEventListener('hashchange', navigate);
  }, []);

  const today = todayDate();
  function status(item) {
    if (item.completed) return 'Complete';
    if (item.dueDate < today) return 'Overdue';
    return 'Open';
  }

  const completed = assignments.filter((item) => item.completed).length;
  const overdue = assignments.filter((item) => status(item) === 'Overdue').length;
  const dueToday = assignments.filter((item) => !item.completed && item.dueDate === today).length;
  const progress = assignments.length ? Math.round(100 * completed / assignments.length) : 0;
  const upcoming = assignments.filter((item) => !item.completed).slice(0, 5);
  const courseNames = [...new Map([...courses.map((course) => course.name), ...assignments.map((item) => item.course)]
    .map((name) => [courseKey(name), name])).values()].sort((a, b) => a.localeCompare(b));
  const visible = assignments.filter((item) =>
    (filter === 'All statuses' || status(item) === filter) &&
    (!courseFilter || courseKey(item.course) === courseKey(courseFilter)) &&
    (item.title + ' ' + item.course).toLowerCase().includes(query.trim().toLowerCase())
  );

  async function perform(action) {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setForm(blank);
    setEditingId(null);
  }

  function edit(item) {
    setEditingId(item.id);
    setForm({ title: item.title, course: item.course, dueDate: item.dueDate, completed: item.completed });
    document.getElementById('assignment-title')?.focus();
  }

  function saveAssignment(event) {
    event.preventDefault();
    perform(async () => {
      const saved = editingId === null
        ? await api('assignments', 'POST', form)
        : await api('assignments/' + editingId, 'PUT', form);
      setAssignments((items) => [...items.filter((item) => item.id !== saved.id), saved]
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.id - b.id));
      reset();
    });
  }

  function removeAssignment(item) {
    if (!window.confirm('Delete "' + item.title + '"?')) return;
    perform(async () => {
      await api('assignments/' + item.id, 'DELETE');
      setAssignments((items) => items.filter((entry) => entry.id !== item.id));
      if (editingId === item.id) reset();
    });
  }

  function saveCourse(event) {
    event.preventDefault();
    perform(async () => {
      const course = await api('courses', 'POST', { name: courseName });
      setCourses((items) => [...items, course].sort((a, b) => a.name.localeCompare(b.name)));
      setCourseName('');
    });
  }

  return (
    <div className="shell">
      <aside>
        <a href="#overview" className="brand"><span aria-hidden="true">CF</span> CampusFlow</a>
        <nav aria-label="Workspace">
          {pages.map((name, index) => (
            <a key={name} href={'#' + name.toLowerCase()} aria-current={page === name ? 'page' : undefined}>
              <span aria-hidden="true">{['◈', '☷', '▤'][index]}</span>{name}
            </a>
          ))}
        </nav>
      </aside>
      <main>
        <header className="top"><h1>{page}</h1><span>{dayLabel(today)}</span></header>
        {error && <div className="error" role="alert">{error} <button type="button" disabled={busy} onClick={load}>Reload data</button></div>}
        {busy && <p role="status" className="loading">Working…</p>}

        {page === 'Overview' && <>
          <section className="hero">
            <div><h2>Assignment progress</h2><p>{completed} of {assignments.length} assignments complete</p>
              <a className="action" href="#assignments">Manage assignments →</a></div>
            <div className="progress-ring" style={{ '--progress': progress + '%' }}>
              <div><strong>{progress}%</strong><span>Complete</span></div>
            </div>
          </section>
          <div className="stats" aria-label="Assignment totals">
            <div><span>Open</span><strong>{assignments.length - completed}</strong></div>
            <div><span>Due today</span><strong>{dueToday}</strong></div>
            <div><span>Overdue</span><strong>{overdue}</strong></div>
            <div><span>Courses</span><strong>{courses.length}</strong></div>
          </div>
          <section className="panel">
            <div className="section-head"><h2>Next deadlines</h2><a href="#assignments">All assignments →</a></div>
            <AssignmentList items={upcoming} status={status} />
          </section>
        </>}

        {page === 'Assignments' && <div className="workbench">
          <section className="panel">
            <div className="section-head"><h2>Assignment list</h2><span>{visible.length} shown</span></div>
            <div className="filters">
              <input type="search" aria-label="Search assignments" placeholder="Search assignments" value={query} onChange={(event) => setQuery(event.target.value)} />
              <select aria-label="Filter by status" value={filter} onChange={(event) => setFilter(event.target.value)}>
                {['All statuses', 'Open', 'Overdue', 'Complete'].map((text) => <option key={text}>{text}</option>)}
              </select>
              <select aria-label="Filter by course" value={courseFilter} onChange={(event) => setCourseFilter(event.target.value)}>
                <option value="">All courses</option>
                {courseNames.map((name) => <option key={name}>{name}</option>)}
              </select>
            </div>
            <AssignmentList items={visible} status={status} onEdit={edit} onDelete={removeAssignment} busy={busy} />
          </section>
          <form className="panel" onSubmit={saveAssignment}>
            <h2>{editingId === null ? 'New assignment' : 'Edit assignment'}</h2>
            <label>Title<input id="assignment-title" required maxLength={120} value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
            <label>Course<input required list="course-names" maxLength={80} value={form.course}
              onChange={(event) => setForm({ ...form, course: event.target.value })} /></label>
            <datalist id="course-names">{courseNames.map((name) => <option key={name} value={name} />)}</datalist>
            <label>Due date<input required type="date" value={form.dueDate}
              onChange={(event) => setForm({ ...form, dueDate: event.target.value })} /></label>
            <label className="check"><input type="checkbox" checked={form.completed}
              onChange={(event) => setForm({ ...form, completed: event.target.checked })} /> Completed</label>
            <div className="row-actions">
              <button className="action" disabled={busy}>{editingId === null ? 'Add assignment' : 'Save changes'}</button>
              {editingId !== null && <button type="button" disabled={busy} onClick={reset}>Cancel</button>}
            </div>
          </form>
        </div>}

        {page === 'Courses' && <div className="workbench">
          <section className="panel">
            <div className="section-head"><h2>Your courses</h2><span>{courses.length} saved</span></div>
            {courses.length === 0 && <p className="empty">Add your first course to see its assignment progress here.</p>}
            <div className="course-grid">
              {courses.map((course) => {
                const items = assignments.filter((item) => courseKey(item.course) === courseKey(course.name));
                const done = items.filter((item) => item.completed).length;
                return <article key={course.id}>
                  <h3>{course.name}</h3>
                  <p>{done} of {items.length} assignments complete</p>
                  <progress aria-label={course.name + ' progress'} value={done} max={items.length || 1} />
                  <a href="#assignments" onClick={() => { setQuery(''); setFilter('All statuses'); setCourseFilter(courseNames.find((name) => courseKey(name) === courseKey(course.name)) ?? ''); }}>View assignments →</a>
                </article>;
              })}
            </div>
          </section>
          <form className="panel" onSubmit={saveCourse}>
            <h2>New course</h2>
            <label>Course name<input required maxLength={80} value={courseName}
              onChange={(event) => setCourseName(event.target.value)} /></label>
            <button className="action" disabled={busy}>Add course</button>
          </form>
        </div>}
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
