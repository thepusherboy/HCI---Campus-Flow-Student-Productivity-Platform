import { Link } from "react-router-dom";
import { useTasks } from "../context/TasksContext";
import { useCourses } from "../context/CoursesContext";
import { Loader, ErrorMessage, EmptyState } from "../components/StateViews";

const STATUSES = ["To Do", "In Progress", "Completed"];

// Today's date as "YYYY-MM-DD" (local time), the same format as dueDate
function getToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export default function Dashboard() {
  const {
    tasks,
    loading: tasksLoading,
    error: tasksError,
    refresh: refreshTasks,
  } = useTasks();
  const {
    courses,
    loading: coursesLoading,
    error: coursesError,
    refresh: refreshCourses,
  } = useCourses();

  if (tasksLoading || coursesLoading) return <Loader />;

  if (tasksError || coursesError) {
    return (
      <ErrorMessage
        message={tasksError || coursesError}
        onRetry={() => {
          refreshTasks();
          refreshCourses();
        }}
      />
    );
  }

  // Find the course name of a task
  function getCourseName(courseId) {
    const course = courses.find((c) => c.id === courseId);
    return course ? course.name : "No course";
  }

  // Count the tasks of each status
  const statusCounts = STATUSES.map((status) => ({
    status,
    count: tasks.filter((task) => task.status === status).length,
  }));

  // Not completed, due today or later, earliest first, max 5
  const today = getToday();
  const upcoming = tasks
    .filter((task) => task.status !== "Completed" && task.dueDate >= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  // Newest updatedAt first, max 5 (copy first so the state is not changed)
  const recent = [...tasks]
    .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""))
    .slice(0, 5);

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <div className="header-actions">
          <Link to="/courses" className="btn btn-secondary">
            Go to courses
          </Link>
          <Link to="/tasks" className="btn btn-primary">
            Go to tasks
          </Link>
        </div>
      </div>

      {/* Totals and statistics by status */}
      <section className="stat-grid" aria-label="Statistics">
        <Link to="/courses" className="stat-card">
          <span className="stat-value">{courses.length}</span>
          <span className="stat-label">Courses</span>
        </Link>
        <Link to="/tasks" className="stat-card">
          <span className="stat-value">{tasks.length}</span>
          <span className="stat-label">Tasks</span>
        </Link>
        {statusCounts.map((item) => (
          <div key={item.status} className="stat-card">
            <span className="stat-value">{item.count}</span>
            <span className="stat-label">{item.status}</span>
          </div>
        ))}
      </section>

      <div className="grid grid-2">
        {/* Upcoming deadlines */}
        <section className="card">
          <h2 className="card-title">Upcoming deadlines</h2>
          {upcoming.length === 0 ? (
            <EmptyState message="No upcoming deadlines. You are all caught up." />
          ) : (
            <ul className="simple-list">
              {upcoming.map((task) => (
                <li key={task.id}>
                  <Link to={`/tasks/${task.id}`}>{task.title}</Link>
                  <span className="muted">
                    {getCourseName(task.courseId)}, due {task.dueDate}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recently updated tasks */}
        <section className="card">
          <h2 className="card-title">Recently updated</h2>
          {recent.length === 0 ? (
            <EmptyState message="No tasks yet. Add your first task from the Tasks page." />
          ) : (
            <ul className="simple-list">
              {recent.map((task) => (
                <li key={task.id}>
                  <Link to={`/tasks/${task.id}`}>{task.title}</Link>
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
