import { Link } from "react-router-dom";

// Shows one course. onEdit is optional (the list page uses it).
export default function CourseCard({ course, onEdit, onDelete }) {
  return (
    <article className="card">
      <span className="badge">{course.code}</span>
      <h3 className="card-title">
        <Link to={`/courses/${course.id}`}>{course.name}</Link>
      </h3>
      <p className="muted">{course.instructor}</p>
      <p>{course.description}</p>
      <div className="card-actions">
        <Link to={`/courses/${course.id}`} className="btn btn-secondary">View</Link>
        {onEdit && (
          <button type="button" className="btn btn-secondary" onClick={() => onEdit(course)}>
            Edit
          </button>
        )}
        <button type="button" className="btn btn-danger" onClick={() => onDelete(course)}>
          Delete
        </button>
      </div>
    </article>
  );
}
