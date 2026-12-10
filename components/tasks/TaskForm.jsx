import { useState } from "react";
import useAutoFocus from "../../hooks/useAutoFocus";

const EMPTY_TASK = { title: "", description: "", courseId: "", dueDate: "", priority: "Medium", status: "To Do" };

// Format a Date as "YYYY-MM-DD" (local time), like the date input value
function formatDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// Form to add or edit a task. initialValues is empty when adding.
export default function TaskForm({ initialValues, courses, onSubmit, onCancel }) {
  const [values, setValues] = useState(initialValues || EMPTY_TASK);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Focus the title input when the form opens
  const titleRef = useAutoFocus();

  // A deadline must be a real date, not in the past and not absurdly far
  // in the future (the date input alone happily accepts a year like 55166).
  // An existing overdue task keeps its date as the minimum so it can still
  // be edited without being forced to change the deadline.
  const today = formatDate(new Date());
  const maxDateObject = new Date();
  maxDateObject.setFullYear(maxDateObject.getFullYear() + 5);
  const maxDate = formatDate(maxDateObject);
  const minDate = initialValues?.dueDate && initialValues.dueDate < today ? initialValues.dueDate : today;

  // One handler for every input, using the input's name
  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page

    if (!values.title.trim() || !values.courseId || !values.dueDate) {
      setError("Title, course and due date are required.");
      return;
    }

    if (!courses.some((course) => course.id === Number(values.courseId))) {
      setError("Choose a valid course.");
      return;
    }

    // Reject impossible or out-of-range dates such as year 55166
    const dueDate = values.dueDate;
    const parsed = new Date(`${dueDate}T00:00:00`);
    const isRealDate =
      /^\d{4}-\d{2}-\d{2}$/.test(dueDate) && !Number.isNaN(parsed.getTime()) && formatDate(parsed) === dueDate;
    if (!isRealDate || dueDate < minDate || dueDate > maxDate) {
      setError(`Due date must be between ${minDate} and ${maxDate}.`);
      return;
    }

    setSaving(true);
    setError("");
    try {
      await onSubmit({
        title: values.title.trim(),
        description: values.description.trim(),
        courseId: Number(values.courseId), // select values are strings
        dueDate: values.dueDate,
        priority: values.priority,
        status: values.status,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="form card" onSubmit={handleSubmit}>
      <h2 className="card-title">{initialValues ? "Edit task" : "New task"}</h2>

      <div className="form-field">
        <label htmlFor="task-title">Title</label>
        <input id="task-title" name="title" ref={titleRef} value={values.title} onChange={handleChange} maxLength={80} />
      </div>
      <div className="form-field">
        <label htmlFor="task-description">Description</label>
        <textarea id="task-description" name="description" rows="3" value={values.description} onChange={handleChange} maxLength={500} />
      </div>
      <div className="form-field">
        <label htmlFor="task-course">Course</label>
        <select id="task-course" name="courseId" value={values.courseId} onChange={handleChange}>
          <option value="">Choose a course</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>{course.name}</option>
          ))}
        </select>
        {courses.length === 0 && <p className="muted">Add a course first.</p>}
      </div>
      <div className="form-field">
        <label htmlFor="task-due">Due date</label>
        <input id="task-due" name="dueDate" type="date" value={values.dueDate} onChange={handleChange} min={minDate} max={maxDate} />
      </div>
      <div className="form-field">
        <label htmlFor="task-priority">Priority</label>
        <select id="task-priority" name="priority" value={values.priority} onChange={handleChange}>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
      </div>
      <div className="form-field">
        <label htmlFor="task-status">Status</label>
        <select id="task-status" name="status" value={values.status} onChange={handleChange}>
          <option value="To Do">To Do</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="card-actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving..." : "Save task"}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
