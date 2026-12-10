import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SettingsProvider } from "./context/SettingsContext";
import { TasksProvider } from "./context/TasksContext";
import { CoursesProvider } from "./context/CoursesContext";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import CoursesList from "./pages/CoursesList";
import CourseDetails from "./pages/CourseDetails";
import TasksList from "./pages/TasksList";
import TaskDetails from "./pages/TaskDetails";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

// Each stage is a complete runnable app. Later stages only add providers,
// routes and pages on top of the previous stage.
export default function App() {
  return (
    <SettingsProvider>
          <TasksProvider>
            <CoursesProvider>
              <BrowserRouter>
                <Routes>
                  <Route element={<Layout />}>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/courses" element={<CoursesList />} />
                    <Route path="/courses/:courseId" element={<CourseDetails />} />
                    <Route path="/tasks" element={<TasksList />} />
                    <Route path="/tasks/:taskId" element={<TaskDetails />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="*" element={<NotFound />} />
                  </Route>
                </Routes>
              </BrowserRouter>
            </CoursesProvider>
          </TasksProvider>
        </SettingsProvider>
  );
}
