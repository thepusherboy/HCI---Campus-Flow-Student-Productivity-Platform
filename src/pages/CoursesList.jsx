import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useCourses } from "../context/CoursesContext";
import CourseCard from "../components/courses/CourseCard";
import CourseForm from "../components/courses/CourseForm";
import ConfirmModal from "../components/ConfirmModal";
import { Loader, ErrorMessage, EmptyState } from "../components/StateViews";

export default function CoursesList() {
  const { courses, loading, error, addCourse, updateCourse, deleteCourse, refresh } = useCourses();

  const [showForm, setShowForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null); // null = adding
  const [courseToDelete, setCourseToDelete] = useState(null); // opens the modal
  const [actionError, setActionError] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const [success, setSuccess] = useState(location.state?.success || "");

  // Success messages disappear on their own after a few seconds
  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(""), 4000);
    return () => clearTimeout(timer);
  }, [success]);

  // Clear the one-time success message from history so a refresh does not show it again
  useEffect(() => {
    if (location.state?.success) {
      navigate(location.pathname, { replace: true, state: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openAddForm() {
    setSuccess("");
    setActionError("");
    setEditingCourse(null);
    setShowForm(true);
  }

  function openEditForm(course) {
    setSuccess("");
    setActionError("");
    setEditingCourse(course);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingCourse(null);
  }

  // Add or update depending on the form mode (errors are shown by the form)
  async function handleSave(data) {
    setActionError("");
    if (editingCourse) {
      await updateCourse(editingCourse.id, data);
      setSuccess("Course updated.");
    } else {
      await addCourse(data);
      setSuccess("Course added.");
    }
    closeForm();
  }

  async function handleConfirmDelete() {
    setActionError("");
    setSuccess("");
    try {
      await deleteCourse(courseToDelete.id);
      // If the deleted course was open in the edit form, close the form
      if (editingCourse?.id === courseToDelete.id) closeForm();
      setSuccess("Course deleted.");
    } catch (err) {
      setActionError(err.message);
    } finally {
      setCourseToDelete(null);
    }
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Courses</h1>
        <button type="button" className="btn btn-primary" onClick={openAddForm}>
          Add course
        </button>
      </div>

      {showForm && (
        <CourseForm
          key={editingCourse ? editingCourse.id : "new"}
          initialValues={editingCourse}
          existingCourses={courses}
          onSubmit={handleSave}
          onCancel={closeForm}
        />
      )}

      {success && <p className="form-success" role="status">{success}</p>}
      {actionError && <p className="form-error" role="alert">{actionError}</p>}

      {loading && <Loader />}
      {!loading && error && <ErrorMessage message={error} onRetry={refresh} />}
      {!loading && !error && courses.length === 0 && (
        <EmptyState message="No courses yet. Click Add course to create one." />
      )}

      {!loading && !error && courses.length > 0 && (
        <div className="grid">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} onEdit={openEditForm} onDelete={setCourseToDelete} />
          ))}
        </div>
      )}

      <ConfirmModal
        open={courseToDelete !== null}
        title="Delete course"
        message={courseToDelete ? `Delete "${courseToDelete.name}" and all of its tasks?` : ""}
        confirmText="Delete course"
        onConfirm={handleConfirmDelete}
        onCancel={() => setCourseToDelete(null)}
      />
    </>
  );
}
