import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import useBootstrapAuth from './hooks/useAuth.js';
import { PageLoader } from './components/ui/Spinner.jsx';
import PrivateRoute from './routes/PrivateRoute.jsx';
import RoleRoute from './routes/RoleRoute.jsx';
import useAuthStore from './store/authStore.js';

import Login from './pages/auth/Login.jsx';
import Signup from './pages/auth/Signup.jsx';

import Dashboard from './pages/dashboard/Dashboard.jsx';
import ProjectList from './pages/projects/ProjectList.jsx';
import ProjectDetail from './pages/projects/ProjectDetail.jsx';
import TaskList from './pages/tasks/TaskList.jsx';
import TaskDetail from './pages/tasks/TaskDetail.jsx';
import Users from './pages/users/Users.jsx';
import Profile from './pages/profile/Profile.jsx';
import CreateTask from './pages/tasks/CreateTask.jsx';

const App = () => {
  const { loading } = useBootstrapAuth();
  const { isAuthenticated } = useAuthStore();

  if (loading) return <PageLoader />;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/register" element={<Navigate to="/signup" replace />} />

        <Route element={<PrivateRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/projects" element={<ProjectList />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="/tasks" element={<TaskList />} />
          <Route path="/tasks/:id" element={<TaskDetail />} />
          <Route path="/profile" element={<Profile />} />

          <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
            <Route path="/tasks/create" element={<CreateTask />} />
            <Route path="/users" element={<Users />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />} />
        <Route path="*" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
