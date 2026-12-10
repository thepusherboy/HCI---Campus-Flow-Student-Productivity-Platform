# Campus Flow

Campus Flow is a student productivity platform built with React. Students can organize their courses, manage academic tasks, track deadlines and follow their progress from one dashboard. The data comes from a mock REST API made with `json-server`.

## Team

| # | Name | Student ID | Part |
|---|---|---|---|
| 1 | كريم محمد عبد الباقي محمود | 2023040177 | Foundation, Routing, Dashboard (team leader) |
| 2 | احمد محمد موسي احمد | 2023040032 | Courses |
| 3 | محمد ابراهيم عبدالقادر احمد | 2023040190 | Tasks |
| 4 | مصطفى عبدالاجد مصطفى عبدالعاطي | 2022040418 | Search, Filter, Sort, shared UI and styling |
| 5 | عادل اشرف محمد الشوربجي | 2023040121 | Profile, Settings, Modal, useRef |

## How to run

You need Node.js 26 LTS.

```bash
npm install
```

Terminal 1 (mock API on port 3001):

```bash
npm run server
```

Terminal 2 (the website):

```bash
npm run dev
```

Then open the link Vite prints (usually http://localhost:5173).

## Features

- Dashboard: total courses and tasks, tasks per status, upcoming deadlines, recently updated tasks
- Courses: list, add, edit, delete, details page with the tasks of the course
- Tasks: list, add, edit, delete, details page, status update
- Search tasks by title, filter by status, priority and course, sort by due date or priority, all combined
- Profile page with edit form and light / dark theme
- Loading, error and empty states on every page
- Reusable confirmation modal (React Portal) before every delete
- Automatic focus on the first input of every form (useRef)

## Tech

React, React Router, Context API, Axios, Vite, json-server, plain CSS.
