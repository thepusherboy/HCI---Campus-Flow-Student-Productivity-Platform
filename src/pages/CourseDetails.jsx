import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useCourses } from "../context/CoursesContext";
import { useTasks } from "../context/TasksContext";
import CourseForm from "../components/courses/CourseForm";
import ConfirmModal from "../components/ConfirmModal";
import { Loader, ErrorMessage, EmptyState } from "../components/StateViews";

export default function CourseDetails() {
  const { courseId } = useParams(); // a string from the URL
  const navigate = useNavigate();
  const { courses, loading, error, updateCourse, deleteCourse, refresh } =
    useCourses();
  const {
    tasks,
    loading: tasksLoading,
    error: tasksError,
    refresh: refreshTasks,
  } = useTasks();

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
  const course = courses.find((c) => c.id === Number(courseId));

  if (!course) {
    return (
      <div className="empty-box">
        <p>This course does not exist.</p>
        <Link to="/courses" className="btn btn-primary">
          Back to courses
        </Link>
      </div>
    );
  }

  // The tasks that belong to this course
  const courseTasks = tasks.filter((task) => task.courseId === course.id);

  async function handleSave(data) {
    await updateCourse(course.id, data);
    setSuccess("Course updated.");
    setEditing(false);
  }

  async function handleConfirmDelete() {
    setActionError("");
    try {
      await deleteCourse(course.id);
      navigate("/courses", { state: { success: "Course deleted." } });
    } catch (err) {
      setActionError(err.message);
      setConfirmOpen(false);
    }
  }

  return (
    <>
      <Link to="/courses" className="btn btn-primary flex-start" >
        Back to courses
      </Link>

      {editing ? (
        <CourseForm
          initialValues={course}
          existingCourses={courses}
          onSubmit={handleSave}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <section className="card">
          <span className="badge">{course.code}</span>
          <h1 className="page-title">{course.name}</h1>
          <p className="muted">Instructor: {course.instructor}</p>
          <p>{course.description}</p>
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
      )}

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

      {/* Tasks of this course */}
      <section className="card">
        <h2 className="card-title">
          Tasks in this course ({courseTasks.length})
        </h2>
        {tasksLoading ? (
          <Loader />
        ) : tasksError ? (
          <ErrorMessage message={tasksError} onRetry={refreshTasks} />
        ) : courseTasks.length === 0 ? (
          <EmptyState message="This course has no tasks yet." />
        ) : (
          <ul className="simple-list">
            {courseTasks.map((task) => (
              <li key={task.id}>
                <Link to={`/tasks/${task.id}`}>{task.title}</Link>
                <span className="muted">
                  {task.status}, due {task.dueDate}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ConfirmModal
        open={confirmOpen}
        title="Delete course"
        message={`Delete "${course.name}" and all of its tasks?`}
        confirmText="Delete course"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
