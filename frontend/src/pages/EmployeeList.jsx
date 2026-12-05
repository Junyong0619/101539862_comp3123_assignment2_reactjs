import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../api/client'

const API_URL = import.meta.env.VITE_API_BASE_URL

export default function EmployeeList() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    client.get('/emp/employees')
      .then((res) => setEmployees(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Could not load employees.'))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (emp) => {
    if (!window.confirm(`Delete ${emp.first_name} ${emp.last_name}?`)) return
    try {
      await client.delete('/emp/employees', { params: { eid: emp._id } })
      setEmployees(employees.filter((e) => e._id !== emp._id))
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete the employee.')
    }
  }

  return (
    <main className="page">
      <div className="toolbar">
        <h1>Employees</h1>
        <Link to="/employees/add" className="button">Add employee</Link>
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      {loading && <p className="muted">Loading employees...</p>}
      {!loading && !error && employees.length === 0 && (
        <p className="muted">No employees yet. Add the first one.</p>
      )}

      {employees.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Photo</th>
                <th>Name</th>
                <th>Position</th>
                <th>Department</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp._id}>
                  <td>
                    {emp.profile_picture
                      ? <img className="thumb" src={API_URL + emp.profile_picture} alt={`${emp.first_name} ${emp.last_name}`} />
                      : <div className="thumb" aria-label="No photo" />}
                  </td>
                  <td>{emp.first_name} {emp.last_name}</td>
                  <td>{emp.position}</td>
                  <td>{emp.department}</td>
                  <td>
                    <div className="actions">
                      <Link to={`/employees/${emp._id}`} className="button secondary small">View</Link>
                      <Link to={`/employees/${emp._id}/edit`} className="button secondary small">Edit</Link>
                      <button type="button" className="danger small" onClick={() => handleDelete(emp)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}