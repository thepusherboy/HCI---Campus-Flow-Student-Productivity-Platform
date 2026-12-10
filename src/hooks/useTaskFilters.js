import { useCallback, useMemo, useState } from "react";

const DEFAULT_FILTERS = { search: "", status: "all", priority: "all", courseId: "all", sortBy: "none" };

// Lower number = more important
const PRIORITY_ORDER = { High: 1, Medium: 2, Low: 3 };

// Custom hook: keeps the filter values and returns the filtered, sorted tasks
export default function useTaskFilters(tasks) {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  // Change one filter, keep the others
  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  function resetFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  // Derived data: recalculated only when tasks or filters change
  const filteredTasks = useMemo(() => {
    const search = filters.search.trim().toLowerCase();

    // 1. Keep the tasks that match ALL the active conditions
    const matching = tasks.filter((task) => {
      const matchesSearch = task.title.toLowerCase().includes(search);
      const matchesStatus = filters.status === "all" || task.status === filters.status;
      const matchesPriority = filters.priority === "all" || task.priority === filters.priority;
      const matchesCourse = filters.courseId === "all" || task.courseId === Number(filters.courseId);
      return matchesSearch && matchesStatus && matchesPriority && matchesCourse;
    });

    // 2. Sort a copy, never the original array
    if (filters.sortBy === "dueDate") {
      return [...matching].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    }
    if (filters.sortBy === "priority") {
      return [...matching].sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
    }
    return matching;
  }, [tasks, filters]);

  return { filteredTasks, filters, setFilter, resetFilters };
}
