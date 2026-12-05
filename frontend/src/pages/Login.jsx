import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import client from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.username.trim() || !form.password) {
      setError('Username and password are required.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const id = form.username.trim()
      const body = id.includes('@')
        ? { email: id, password: form.password }
        : { username: id, password: form.password }
      const res = await client.post('/user/login', body)
      login(res.data.jwt_token)
      navigate('/employees')
    } catch (err) {
      if (err.response?.status === 429) {
        setError('Too many attempts. Please try again later.')
      } else {
        setError(err.response?.data?.message || 'Could not reach the server.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <h1>Login</h1>
      {location.state?.message && <p className="success">{location.state.message}</p>}
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="username">Username or email</label>
        <input id="username" name="username" value={form.username} onChange={handleChange} />

        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" value={form.password} onChange={handleChange} />

        {error && <p className="error" role="alert">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
      <p>No account? <Link to="/signup">Sign up</Link></p>
    </main>
  )
}