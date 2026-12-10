import { Link } from "react-router-dom";

const STATUSES = ["To Do", "In Progress", "Completed"];
const STATUS_CLASS = { "To Do": "badge-todo", "In Progress": "badge-progress", Completed: "badge-done" };
const PRIORITY_CLASS = { Low: "badge-low", Medium: "badge-medium", High: "badge-high" };

// Shows one task. onEdit is optional (the list page uses it).
export default function TaskCard({ task, courseName, onStatusChange, onEdit, onDelete }) {
  return (
    <article className="card">
      <h3 className="card-title">
        <Link to={`/tasks/${task.id}`}>{task.title}</Link>
      </h3>
      <p className="muted">
        {courseName}, due {task.dueDate}
      </p>

      <div className="badges">
        <span className={`badge ${PRIORITY_CLASS[task.priority]}`}>{task.priority}</span>
        <span className={`badge ${STATUS_CLASS[task.status]}`}>{task.status}</span>
      </div>

      {/* Changing the select sends a PATCH through the context */}
      <div className="form-field">
        <label htmlFor={`status-${task.id}`}>Status</label>
        <select
          id={`status-${task.id}`}
          value={task.status}
          onChange={(event) => onStatusChange(task.id, event.target.value)}
        >
          {STATUSES.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </div>

      <div className="card-actions">
        <Link to={`/tasks/${task.id}`} className="btn btn-secondary">View</Link>
        {onEdit && (
          <button type="button" className="btn btn-secondary" onClick={() => onEdit(task)}>
            Edit
          </button>
        )}
        <button type="button" className="btn btn-danger" onClick={() => onDelete(task)}>
          Delete
        </button>
      </div>
    </article>
  );
}
