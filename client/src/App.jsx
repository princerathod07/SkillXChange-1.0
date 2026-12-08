import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, PublicOnlyRoute } from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Discover from './pages/Discover';
import Profile from './pages/Profile';
import Skills from './pages/Skills';
import Requests from './pages/Requests';
import Estimator from './pages/Estimator';

const ProtectedLayout = ({ children }) => (
  <div className="min-h-screen">
    <Navbar />
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">{children}</main>
  </div>
);

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route
            path="/discover"
            element={
              <ProtectedLayout>
                <Discover />
              </ProtectedLayout>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedLayout>
                <Profile />
              </ProtectedLayout>
            }
          />
          <Route
            path="/skills"
            element={
              <ProtectedLayout>
                <Skills />
              </ProtectedLayout>
            }
          />
          <Route
            path="/requests"
            element={
              <ProtectedLayout>
                <Requests />
              </ProtectedLayout>
            }
          />
          <Route
            path="/estimator"
            element={
              <ProtectedLayout>
                <Estimator />
              </ProtectedLayout>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/discover" replace />} />
      </Routes>
    </AuthProvider>
  );
}
