import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import client from '../api/client'

const API_URL = import.meta.env.VITE_API_BASE_URL

const formatSalary = (value) =>
  new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).format(value)

const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-CA', {
    year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
  })

export default function EmployeeDetail() {
  const { id } = useParams()
  const [employee, setEmployee] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    client.get(`/emp/employees/${id}`)
      .then((res) => setEmployee(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Could not load the employee.'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <main className="page"><p className="muted">Loading employee...</p></main>

  if (error) {
    return (
      <main className="page">
        <p className="error" role="alert">{error}</p>
        <Link to="/employees" className="button secondary">Back to list</Link>
      </main>
    )
  }

  return (
    <main className="page">
      <h1>{employee.first_name} {employee.last_name}</h1>
      <div className="card">
        {employee.profile_picture
          ? <img className="photo" src={API_URL + employee.profile_picture} alt={`${employee.first_name} ${employee.last_name}`} />
          : <div className="photo" aria-label="No photo" />}
        <dl>
          <dt>Email</dt><dd>{employee.email}</dd>
          <dt>Position</dt><dd>{employee.position}</dd>
          <dt>Department</dt><dd>{employee.department}</dd>
          <dt>Salary</dt><dd>{formatSalary(employee.salary)}</dd>
          <dt>Date of joining</dt><dd>{formatDate(employee.date_of_joining)}</dd>
        </dl>
        <div className="actions">
          <Link to={`/employees/${id}/edit`} className="button">Edit</Link>
          <Link to="/employees" className="button secondary">Back to list</Link>
        </div>
      </div>
    </main>
  )
}