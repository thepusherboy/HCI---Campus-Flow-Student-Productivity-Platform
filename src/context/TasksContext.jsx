import { createContext, useContext, useEffect, useState } from "react";
import client from "../api/client";

const TasksContext = createContext(null);

// The time of the change, used by "recently updated" on the dashboard
function now() {
  return new Date().toISOString();
}

export function TasksProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // GET all tasks from the API
  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const response = await client.get("/tasks");
      setTasks(response.data);
    } catch {
      setError("Could not load the tasks. Is the mock API running?");
    } finally {
      setLoading(false);
    }
  }

  // Load the tasks once, when the app starts
  useEffect(() => {
    refresh();
  }, []);

  // Replace one task in the state with the version from the server
  function replaceTask(updated) {
    setTasks((prev) => prev.map((task) => (task.id === updated.id ? updated : task)));
  }

  // POST a new task
  async function addTask(data) {
    try {
      const response = await client.post("/tasks", { ...data, updatedAt: now() });
      setTasks((prev) => [...prev, response.data]);
      return response.data;
    } catch {
      throw new Error("Could not add the task. Please try again.");
    }
  }

  // PUT replaces the whole task
  async function updateTask(id, data) {
    try {
      const response = await client.put(`/tasks/${id}`, { ...data, id, updatedAt: now() });
      replaceTask(response.data);
      return response.data;
    } catch {
      throw new Error("Could not save the task. Please try again.");
    }
  }

  // PATCH changes only the fields we send (status and updatedAt)
  async function updateTaskStatus(id, status) {
    try {
      const response = await client.patch(`/tasks/${id}`, { status, updatedAt: now() });
      replaceTask(response.data);
      return response.data;
    } catch {
      throw new Error("Could not change the status. Please try again.");
    }
  }

  // DELETE a task, then remove it from the state
  async function deleteTask(id) {
    try {
      await client.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((task) => task.id !== id));
    } catch {
      throw new Error("Could not delete the task. Please try again.");
    }
  }

  const value = { tasks, loading, error, addTask, updateTask, updateTaskStatus, deleteTask, refresh };

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

// Any component inside the Provider can call useTasks()
export function useTasks() {
  return useContext(TasksContext);
}
