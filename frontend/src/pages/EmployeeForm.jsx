import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import client from '../api/client'

const API_URL = import.meta.env.VITE_API_BASE_URL
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 2 * 1024 * 1024

const EMPTY = {
  first_name: '', last_name: '', email: '', position: '',
  department: '', salary: '', date_of_joining: '',
}

export default function EmployeeForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [form, setForm] = useState(EMPTY)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    if (!isEdit) return
    client.get(`/emp/employees/${id}`)
      .then((res) => {
        const emp = res.data
        setForm({
          first_name: emp.first_name,
          last_name: emp.last_name,
          email: emp.email,
          position: emp.position,
          department: emp.department,
          salary: String(emp.salary),
          date_of_joining: emp.date_of_joining.slice(0, 10),
        })
        if (emp.profile_picture) setPreview(API_URL + emp.profile_picture)
      })
      .catch((err) => setLoadError(err.response?.data?.message || 'Could not load the employee.'))
      .finally(() => setLoading(false))
  }, [id, isEdit])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleFile = (e) => {
    const picked = e.target.files[0]
    if (!picked) return
    if (!ALLOWED_TYPES.includes(picked.type)) {
      setErrors({ ...errors, profile_picture: 'Only JPEG, PNG and WebP images are allowed.' })
      e.target.value = ''
      return
    }
    if (picked.size > MAX_SIZE) {
      setErrors({ ...errors, profile_picture: 'Image must be 2 MB or smaller.' })
      e.target.value = ''
      return
    }
    setErrors({ ...errors, profile_picture: undefined })
    setFile(picked)
    setPreview(URL.createObjectURL(picked))
  }

  const validate = () => {
    const found = {}
    if (!form.first_name.trim()) found.first_name = 'First name is required.'
    if (!form.last_name.trim()) found.last_name = 'Last name is required.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = 'Enter a valid email.'
    if (!form.position.trim()) found.position = 'Position is required.'
    if (!form.department.trim()) found.department = 'Department is required.'
    if (form.salary === '' || Number(form.salary) < 0) found.salary = 'Salary must be 0 or more.'
    if (!form.date_of_joining) found.date_of_joining = 'Date of joining is required.'
    return found
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    setServerError('')
    if (Object.keys(found).length > 0) return

    const data = new FormData()
    Object.entries(form).forEach(([key, value]) => data.append(key, value))
    if (file) data.append('profile_picture', file)

    setSaving(true)
    try {
      if (isEdit) {
        await client.put(`/emp/employees/${id}`, data)
        navigate(`/employees/${id}`)
      } else {
        await client.post('/emp/employees', data)
        navigate('/employees')
      }
    } catch (err) {
      const body = err.response?.data
      if (body?.details) {
        const fromServer = {}
        body.details.forEach((d) => { fromServer[d.field] = d.message })
        setErrors(fromServer)
      } else {
        setServerError(body?.message || 'Could not save the employee.')
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <main className="page"><p className="muted">Loading employee...</p></main>

  if (loadError) {
    return (
      <main className="page">
        <p className="error" role="alert">{loadError}</p>
        <Link to="/employees" className="button secondary">Back to list</Link>
      </main>
    )
  }

  const field = (name, label, type = 'text') => (
    <>
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} value={form[name]} onChange={handleChange}
        min={type === 'number' ? 0 : undefined} />
      {errors[name] && <p className="error">{errors[name]}</p>}
    </>
  )

  return (
    <main className="page">
      <h1>{isEdit ? 'Edit employee' : 'Add employee'}</h1>
      <form className="card" onSubmit={handleSubmit} noValidate>
        {field('first_name', 'First name')}
        {field('last_name', 'Last name')}
        {field('email', 'Email', 'email')}
        {field('position', 'Position')}
        {field('department', 'Department')}
        {field('salary', 'Salary', 'number')}
        {field('date_of_joining', 'Date of joining', 'date')}

        <label htmlFor="profile_picture">Profile picture (JPEG, PNG or WebP, max 2 MB)</label>
        <input id="profile_picture" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} />
        {errors.profile_picture && <p className="error">{errors.profile_picture}</p>}
        {preview && <img className="photo" src={preview} alt="Profile preview" />}

        {serverError && <p className="error" role="alert">{serverError}</p>}

        <div className="actions">
          <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
          <Link to="/employees" className="button secondary">Cancel</Link>
        </div>
      </form>
    </main>
  )
}