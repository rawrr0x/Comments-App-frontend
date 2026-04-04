import { Routes, Route, Navigate } from 'react-router-dom';
import { ROUTES } from './common/constants';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute/PrivateRoute';
import Header from './components/Header/Header';
import './App.css';

import LoginPage from './pages/LoginPage/LoginPage';
import RegisterPage from './pages/RegisterPage/RegisterPage';
import CommentsPage from './pages/CommentsPage/CommentsPage';
import Toaster from './components/Toaster/Toaster';

function App() {
  return (
    <AuthProvider>
      <Header />
      <Toaster />
      <Routes>
        <Route
          path={ROUTES.HOME}
          element={
            <PrivateRoute>
              <CommentsPage />
            </PrivateRoute>
          }
        />
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />
        <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
