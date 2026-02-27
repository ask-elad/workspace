import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './routes/AuthContext'
import ProtectedRoute from './routes/ProtectedRoute'
import ErrorBoundary from './components/ErrorBoundary'

import LoginPage from './pages/LoginPage'
import ListPage from './pages/ListPage'
import DetailsPage from './pages/DetailsPage'
import PhotoPage from './pages/PhotoPage'
import ChartPage from './pages/ChartPage'
import DeptChartPage from './pages/DeptChartPage'
import MapPage from './pages/MapPage'
import NotFoundPage from './pages/NotFoundPage'

const Protected = ({ children }) => <ProtectedRoute>{children}</ProtectedRoute>

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/list"       element={<Protected><ListPage /></Protected>} />
            <Route path="/details/:id" element={<Protected><DetailsPage /></Protected>} />
            <Route path="/photo"      element={<Protected><PhotoPage /></Protected>} />
            <Route path="/chart"      element={<Protected><ChartPage /></Protected>} />
            <Route path="/dept-chart" element={<Protected><DeptChartPage /></Protected>} />
            <Route path="/map"        element={<Protected><MapPage /></Protected>} />
            <Route path="/"           element={<Navigate to="/list" replace />} />
            <Route path="*"           element={<NotFoundPage />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  )
}
