import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import CarsPage from './pages/CarsPage'
import UsersPage from './pages/UsersPage'
import ServicesPage from './pages/ServicesPage'
import ServiceRecords from './pages/ServiceRecordsPage'
import PaymentsPage from './pages/PaymentsPage'
import './App.css'

function App() {
  const isAuthenticated = !!localStorage.getItem('token')

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<AuthPage />} />
        <Route path="/dashboard" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/cars" element={isAuthenticated ? <CarsPage /> : <Navigate to="/login" />} />
        <Route path="/users" element={isAuthenticated ? <UsersPage /> : <Navigate to="/login" />} />
        <Route path="/services" element={isAuthenticated ? <ServicesPage /> : <Navigate to="/login" />} />
        <Route path="/serviceRecords" element={isAuthenticated ? <ServiceRecords /> : <Navigate to="/login" />} />
        <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
        <Route path="/payments" element={isAuthenticated ? <PaymentsPage /> : <Navigate to="/login" />} />
      </Routes>
    </Router>
  )
}

export default App
