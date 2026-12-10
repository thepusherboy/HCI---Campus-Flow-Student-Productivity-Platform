// The filter bar. The values live in useTaskFilters (state lifted up),
// this component only shows them and reports changes.
export default function TaskFilters({ filters, setFilter, resetFilters, courses }) {
  return (
    <div className="toolbar" role="search">
      <div className="form-field">
        <label htmlFor="filter-search">Search</label>
        <input
          id="filter-search"
          type="search"
          placeholder="Task title"
          value={filters.search}
          onChange={(event) => setFilter("search", event.target.value)}
        />
      </div>

      <div className="form-field">
        <label htmlFor="filter-status">Status</label>
        <select id="filter-status" value={filters.status} onChange={(event) => setFilter("status", event.target.value)}>
          <option value="all">All</option>
          <option value="To Do">To Do</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      <div className="form-field">
        <label htmlFor="filter-priority">Priority</label>
        <select id="filter-priority" value={filters.priority} onChange={(event) => setFilter("priority", event.target.value)}>
          <option value="all">All</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      <div className="form-field">
        <label htmlFor="filter-course">Course</label>
        <select id="filter-course" value={filters.courseId} onChange={(event) => setFilter("courseId", event.target.value)}>
          <option value="all">All</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>{course.name}</option>
          ))}
        </select>
      </div>

      <div className="form-field">
        <label htmlFor="filter-sort">Sort by</label>
        <select id="filter-sort" value={filters.sortBy} onChange={(event) => setFilter("sortBy", event.target.value)}>
          <option value="none">None</option>
          <option value="dueDate">Due date</option>
          <option value="priority">Priority</option>
        </select>
      </div>

      <button type="button" className="btn btn-secondary" onClick={resetFilters}>
        Reset
      </button>
    </div>
  );
}
