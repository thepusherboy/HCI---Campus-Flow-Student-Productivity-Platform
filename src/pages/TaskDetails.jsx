import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTasks } from "../context/TasksContext";
import { useCourses } from "../context/CoursesContext";
import TaskForm from "../components/tasks/TaskForm";
import ConfirmModal from "../components/ConfirmModal";
import { Loader, ErrorMessage } from "../components/StateViews";

const STATUSES = ["To Do", "In Progress", "Completed"];

export default function TaskDetails() {
  const { taskId } = useParams(); // a string from the URL
  const navigate = useNavigate();
  const {
    tasks,
    loading,
    error,
    updateTask,
    updateTaskStatus,
    deleteTask,
    refresh,
  } = useTasks();
  const { courses } = useCourses();

  const [editing, setEditing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");

  // Success messages disappear on their own after a few seconds
  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(""), 4000);
    return () => clearTimeout(timer);
  }, [success]);

  if (loading) return <Loader />;
  if (error) return <ErrorMessage message={error} onRetry={refresh} />;

  // Convert the URL id to a number before comparing
  const task = tasks.find((t) => t.id === Number(taskId));

  if (!task) {
    return (
      <div className="empty-box">
        <p>This task does not exist.</p>
        <Link to="/tasks" className="btn btn-primary">
          Back to tasks
        </Link>
      </div>
    );
  }

  const course = courses.find((c) => c.id === task.courseId);

  async function handleSave(data) {
    await updateTask(task.id, data);
    setSuccess("Task updated.");
    setEditing(false);
  }

  async function handleStatusChange(event) {
    setActionError("");
    setSuccess("");
    try {
      await updateTaskStatus(task.id, event.target.value);
      setSuccess("Task status updated.");
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function handleConfirmDelete() {
    setActionError("");
    try {
      await deleteTask(task.id);
      navigate("/tasks", { state: { success: "Task deleted." } });
    } catch (err) {
      setActionError(err.message);
      setConfirmOpen(false);
    }
  }

  if (editing) {
    return (
      <>
        <Link to="/tasks" className="btn btn-primary flex-start">
          Back to tasks
        </Link>
        <TaskForm
          initialValues={task}
          courses={courses}
          onSubmit={handleSave}
          onCancel={() => setEditing(false)}
        />
      </>
    );
  }

  return (
    <>
      <Link to="/tasks" className="btn btn-primary flex-start">
        Back to tasks
      </Link>

      <section className="card">
        <h1 className="page-title">{task.title}</h1>
        <p>{task.description || "No description."}</p>

        <dl className="details">
          <dt>Course</dt>
          <dd>
            {course ? (
              <Link to={`/courses/${course.id}`}>{course.name}</Link>
            ) : (
              "No course"
            )}
          </dd>
          <dt>Due date</dt>
          <dd>{task.dueDate}</dd>
          <dt>Priority</dt>
          <dd>{task.priority}</dd>
          <dt>Last updated</dt>
          <dd>{new Date(task.updatedAt).toLocaleString()}</dd>
        </dl>

        <div className="form-field">
          <label htmlFor="details-status">Status</label>
          <select
            id="details-status"
            value={task.status}
            onChange={handleStatusChange}
          >
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {success && (
          <p className="form-success" role="status">
            {success}
          </p>
        )}
        {actionError && (
          <p className="form-error" role="alert">
            {actionError}
          </p>
        )}

        <div className="card-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setEditing(true)}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => setConfirmOpen(true)}
          >
            Delete
          </button>
        </div>
      </section>

      <ConfirmModal
        open={confirmOpen}
        title="Delete task"
        message={`Delete "${task.title}"?`}
        confirmText="Delete task"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
