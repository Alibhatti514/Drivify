import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import PageLayout from './components/layout/PageLayout'
import Home from './pages/Home'
import About from './pages/About'
import Vehicles from './pages/Vehicles'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import ProtectedRoute from './components/layout/ProtectedRoute'
import AdminDashboard from './pages/AdminDashboard'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<PageLayout />}>
          <Route path="login" element={<AuthPage />} />
          <Route path="signup" element={<AuthPage />} />
          
          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="vehicles" element={<Vehicles />} />
            <Route path="dashboard" element={<Dashboard />} />
          </Route>

          <Route element={<ProtectedRoute adminOnly={true} />}>
            <Route path="admin" element={<AdminDashboard />} />
          </Route>
          
          {/* Add more routes here */}
        </Route>
      </Routes>
    </Router>
  )
}

export default App
