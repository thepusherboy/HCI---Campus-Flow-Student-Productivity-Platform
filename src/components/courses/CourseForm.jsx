import { useState } from "react";
import useAutoFocus from "../../hooks/useAutoFocus";

const EMPTY_COURSE = { name: "", code: "", instructor: "", description: "" };

// Form to add or edit a course. initialValues is empty when adding.
export default function CourseForm({ initialValues, existingCourses = [], onSubmit, onCancel }) {
  const [values, setValues] = useState(initialValues || EMPTY_COURSE);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Focus the first input when the form opens
  const nameRef = useAutoFocus();

  // One handler for every input, using the input's name
  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page

    // Required fields
    if (!values.name.trim() || !values.code.trim() || !values.instructor.trim()) {
      setError("Name, code and instructor are required.");
      return;
    }

    // Course codes must be unique (ignoring case and the course being edited)
    const code = values.code.trim().toLowerCase();
    const duplicate = existingCourses.some(
      (course) => course.id !== initialValues?.id && course.code.trim().toLowerCase() === code
    );
    if (duplicate) {
      setError("A course with this code already exists.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await onSubmit({
        name: values.name.trim(),
        code: values.code.trim(),
        instructor: values.instructor.trim(),
        description: values.description.trim(),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="form card" onSubmit={handleSubmit}>
      <h2 className="card-title">{initialValues ? "Edit course" : "New course"}</h2>

      <div className="form-field">
        <label htmlFor="course-name">Name</label>
        <input id="course-name" name="name" ref={nameRef} value={values.name} onChange={handleChange} maxLength={80} />
      </div>
      <div className="form-field">
        <label htmlFor="course-code">Code</label>
        <input id="course-code" name="code" value={values.code} onChange={handleChange} maxLength={20} />
      </div>
      <div className="form-field">
        <label htmlFor="course-instructor">Instructor</label>
        <input id="course-instructor" name="instructor" value={values.instructor} onChange={handleChange} maxLength={80} />
      </div>
      <div className="form-field">
        <label htmlFor="course-description">Description</label>
        <textarea id="course-description" name="description" rows="3" value={values.description} onChange={handleChange} maxLength={500} />
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="card-actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving..." : "Save course"}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
