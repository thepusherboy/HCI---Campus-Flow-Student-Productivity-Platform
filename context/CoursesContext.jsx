import { createContext, useContext, useEffect, useState } from "react";
import client from "../api/client";
import { useTasks } from "./TasksContext";

const CoursesContext = createContext(null);

export function CoursesProvider({ children }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Used after deleting a course, because its tasks are deleted too
  const { refresh: refreshTasks } = useTasks();

  // GET all courses from the API
  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const response = await client.get("/courses");
      setCourses(response.data);
    } catch {
      setError("Could not load the courses. Is the mock API running?");
    } finally {
      setLoading(false);
    }
  }

  // Load the courses once, when the app starts ([] = run only on mount)
  useEffect(() => {
    refresh();
  }, []);

  // POST a new course, then add it to the state
  async function addCourse(data) {
    try {
      const response = await client.post("/courses", data);
      setCourses((prev) => [...prev, response.data]);
      return response.data;
    } catch {
      throw new Error("Could not add the course. Please try again.");
    }
  }

  // PUT (replace) a course, then replace it in the state
  async function updateCourse(id, data) {
    try {
      const response = await client.put(`/courses/${id}`, { ...data, id });
      setCourses((prev) => prev.map((course) => (course.id === id ? response.data : course)));
      return response.data;
    } catch {
      throw new Error("Could not save the course. Please try again.");
    }
  }

  // DELETE a course and its tasks (_dependent=tasks), then update the state
  async function deleteCourse(id) {
    try {
      await client.delete(`/courses/${id}?_dependent=tasks`);
      setCourses((prev) => prev.filter((course) => course.id !== id));
      await refreshTasks();
    } catch {
      throw new Error("Could not delete the course. Please try again.");
    }
  }

  const value = { courses, loading, error, addCourse, updateCourse, deleteCourse, refresh };

  return <CoursesContext.Provider value={value}>{children}</CoursesContext.Provider>;
}

// Any component inside the Provider can call useCourses()
export function useCourses() {
  return useContext(CoursesContext);
}
