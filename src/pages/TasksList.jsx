import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTasks } from "../context/TasksContext";
import { useCourses } from "../context/CoursesContext";
import useTaskFilters from "../hooks/useTaskFilters";
import TaskFilters from "../components/TaskFilters";
import TaskCard from "../components/tasks/TaskCard";
import TaskForm from "../components/tasks/TaskForm";
import ConfirmModal from "../components/ConfirmModal";
import { Loader, ErrorMessage, EmptyState } from "../components/StateViews";

export default function TasksList() {
  const { tasks, loading, error, addTask, updateTask, updateTaskStatus, deleteTask, refresh } = useTasks();
  const { courses, loading: coursesLoading } = useCourses();

  // Search, filter and sort (Part 4)
  const { filteredTasks, filters, setFilter, resetFilters } = useTaskFilters(tasks);

  // If the filtered course gets deleted, fall back to showing all courses
  useEffect(() => {
    if (
      !coursesLoading &&
      filters.courseId !== "all" &&
      !courses.some((course) => course.id === Number(filters.courseId))
    ) {
      setFilter("courseId", "all");
    }
  }, [courses, coursesLoading, filters.courseId, setFilter]);

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null); // null = adding
  const [taskToDelete, setTaskToDelete] = useState(null); // opens the modal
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

  function getCourseName(courseId) {
    const course = courses.find((c) => c.id === courseId);
    return course ? course.name : "No course";
  }

  function openAddForm() {
    setSuccess("");
    setActionError("");
    setEditingTask(null);
    setShowForm(true);
  }

  function openEditForm(task) {
    setSuccess("");
    setActionError("");
    setEditingTask(task);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingTask(null);
  }

  async function handleSave(data) {
    setActionError("");
    if (editingTask) {
      await updateTask(editingTask.id, data);
      setSuccess("Task updated.");
    } else {
      await addTask(data);
      setSuccess("Task added.");
    }
    closeForm();
  }

  async function handleStatusChange(id, status) {
    setActionError("");
    setSuccess("");
    try {
      await updateTaskStatus(id, status);
      setSuccess("Task status updated.");
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function handleConfirmDelete() {
    setActionError("");
    setSuccess("");
    try {
      await deleteTask(taskToDelete.id);
      // If the deleted task was open in the edit form, close the form
      if (editingTask?.id === taskToDelete.id) closeForm();
      setSuccess("Task deleted.");
    } catch (err) {
      setActionError(err.message);
    } finally {
      setTaskToDelete(null);
    }
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Tasks</h1>
        <button type="button" className="btn btn-primary" onClick={openAddForm}>
          Add task
        </button>
      </div>

      {showForm && (
        <TaskForm
          key={editingTask ? editingTask.id : "new"}
          initialValues={editingTask}
          courses={courses}
          onSubmit={handleSave}
          onCancel={closeForm}
        />
      )}

      <TaskFilters filters={filters} setFilter={setFilter} resetFilters={resetFilters} courses={courses} />

      {success && <p className="form-success" role="status">{success}</p>}
      {actionError && <p className="form-error" role="alert">{actionError}</p>}

      {loading && <Loader />}
      {!loading && error && <ErrorMessage message={error} onRetry={refresh} />}
      {!loading && !error && filteredTasks.length === 0 && (
        <EmptyState
          message={tasks.length === 0 ? "No tasks yet. Click Add task to create one." : "No tasks match these filters."}
        />
      )}

      {!loading && !error && filteredTasks.length > 0 && (
        <div className="grid">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              courseName={getCourseName(task.courseId)}
              onStatusChange={handleStatusChange}
              onEdit={openEditForm}
              onDelete={setTaskToDelete}
            />
          ))}
        </div>
      )}

      <ConfirmModal
        open={taskToDelete !== null}
        title="Delete task"
        message={taskToDelete ? `Delete "${taskToDelete.title}"?` : ""}
        confirmText="Delete task"
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskToDelete(null)}
      />
    </>
  );
}
