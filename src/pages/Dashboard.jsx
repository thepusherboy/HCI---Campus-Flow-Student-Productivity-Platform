import { useEffect, useState } from "react";
import client from "../api/client";
import { Loader, ErrorMessage, EmptyState } from "../components/StateViews";

const STATUSES = ["To Do", "In Progress", "Completed"];

function getToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// Stage 1: Dashboard only. It reads courses and tasks from the mock API
// (GET with Axios) and shows totals, status statistics, upcoming deadlines
// and recently updated tasks. Managing courses/tasks comes in later stages.
export default function Dashboard() {
  const [courses, setCourses] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [coursesResponse, tasksResponse] = await Promise.all([
        client.get("/courses"),
        client.get("/tasks"),
      ]);
      setCourses(coursesResponse.data);
      setTasks(tasksResponse.data);
    } catch {
      setError("Could not load the dashboard. Is the mock API running?");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (loading) return <Loader />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;

  function getCourseName(courseId) {
    const course = courses.find((c) => c.id === courseId);
    return course ? course.name : "No course";
  }

  const statusCounts = STATUSES.map((status) => ({
    status,
    count: tasks.filter((task) => task.status === status).length,
  }));

  const today = getToday();
  const upcoming = tasks
    .filter((task) => task.status !== "Completed" && task.dueDate >= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  const recent = [...tasks]
    .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""))
    .slice(0, 5);

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
      </div>

      <section className="stat-grid" aria-label="Statistics">
        <div className="stat-card">
          <span className="stat-value">{courses.length}</span>
          <span className="stat-label">Courses</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{tasks.length}</span>
          <span className="stat-label">Tasks</span>
        </div>
        {statusCounts.map((item) => (
          <div key={item.status} className="stat-card">
            <span className="stat-value">{item.count}</span>
            <span className="stat-label">{item.status}</span>
          </div>
        ))}
      </section>

      <div className="grid grid-2">
        <section className="card">
          <h2 className="card-title">Upcoming deadlines</h2>
          {upcoming.length === 0 ? (
            <EmptyState message="No upcoming deadlines. You are all caught up." />
          ) : (
            <ul className="simple-list">
              {upcoming.map((task) => (
                <li key={task.id}>
                  <span>{task.title}</span>
                  <span className="muted">
                    {getCourseName(task.courseId)}, due {task.dueDate}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <h2 className="card-title">Recently updated</h2>
          {recent.length === 0 ? (
            <EmptyState message="No tasks yet." />
          ) : (
            <ul className="simple-list">
              {recent.map((task) => (
                <li key={task.id}>
                  <span>{task.title}</span>
                  <span className="muted">
                    {task.status}, updated{" "}
                    {task.updatedAt && !Number.isNaN(Date.parse(task.updatedAt))
                      ? new Date(task.updatedAt).toLocaleString()
                      : "-"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
