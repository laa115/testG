import { Routes, Route, Navigate } from 'react-router-dom';
import { Container } from '@mui/material';
import LoginPage from './pages/LoginPage';
import RoundsPage from './pages/RoundsPage';
import RoundPage from './pages/RoundPage';
import { useAuthStore } from './store/auth';

function App() {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Routes>
        <Route path="/login" element={!isAuthenticated ? <LoginPage /> : <Navigate to="/" />} />
        <Route
          path="/"
          element={isAuthenticated ? <RoundsPage /> : <Navigate to="/login" />}
        />
        <Route
          path="/rounds/:id"
          element={isAuthenticated ? <RoundPage /> : <Navigate to="/login" />}
        />
      </Routes>
    </Container>
  );
}

export default App;
