import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import client from '../api/client'

export default function Signup() {
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const validate = () => {
    const found = {}
    if (!/^[a-zA-Z0-9_]{3,30}$/.test(form.username.trim())) {
      found.username = 'Username must be 3-30 letters, numbers or underscores.'
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = 'Enter a valid email.'
    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      found.password = 'Password must be at least 8 characters with a letter and a number.'
    }
    return found
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    setServerError('')
    if (Object.keys(found).length > 0) return

    setLoading(true)
    try {
      await client.post('/user/signup', form)
      navigate('/login', { state: { message: 'Account created. Please log in.' } })
    } catch (err) {
      const data = err.response?.data
      if (err.response?.status === 429) {
        setServerError('Too many attempts. Please try again later.')
      } else if (data?.details) {
        const fromServer = {}
        data.details.forEach((d) => { fromServer[d.field] = d.message })
        setErrors(fromServer)
      } else {
        setServerError(data?.message || 'Could not reach the server.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <h1>Sign up</h1>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="username">Username</label>
        <input id="username" name="username" value={form.username} onChange={handleChange} />
        {errors.username && <p className="error">{errors.username}</p>}

        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" value={form.email} onChange={handleChange} />
        {errors.email && <p className="error">{errors.email}</p>}

        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" value={form.password} onChange={handleChange} />
        {errors.password && <p className="error">{errors.password}</p>}

        {serverError && <p className="error" role="alert">{serverError}</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'Creating account...' : 'Sign up'}
        </button>
      </form>
      <p>Already have an account? <Link to="/login">Login</Link></p>
    </main>
  )
}