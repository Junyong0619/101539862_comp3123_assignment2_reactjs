import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/employees" replace />} />
          <Route path="/login" element={<h1>Login</h1>} />
          <Route path="/signup" element={<h1>Signup</h1>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/employees" element={<h1>Employees</h1>} />
            <Route path="/employees/add" element={<h1>Add employee</h1>} />
            <Route path="/employees/:id" element={<h1>Employee detail</h1>} />
            <Route path="/employees/:id/edit" element={<h1>Edit employee</h1>} />
          </Route>
          <Route path="*" element={<h1>404 - Page not found</h1>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}