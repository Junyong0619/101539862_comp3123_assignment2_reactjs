import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../api/client'

const API_URL = import.meta.env.VITE_API_BASE_URL

export default function EmployeeList() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState({ department: '', position: '' })

  useEffect(() => {
    const department = search.department.trim()
    const position = search.position.trim()
    const searching = department || position

    const timer = setTimeout(() => {
      setLoading(true)
      setError('')
      const params = {}
      if (department) params.department = department
      if (position) params.position = position

      const request = searching
        ? client.get('/emp/employees/search', { params })
        : client.get('/emp/employees')

      request
        .then((res) => setEmployees(res.data))
        .catch((err) => setError(err.response?.data?.message || 'Could not load employees.'))
        .finally(() => setLoading(false))
    }, searching ? 400 : 0)

    return () => clearTimeout(timer)
  }, [search])

  const handleSearchChange = (e) => {
    setSearch({ ...search, [e.target.name]: e.target.value })
  }

  const resetSearch = () => setSearch({ department: '', position: '' })

  const isSearching = search.department.trim() || search.position.trim()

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
      <form className="search" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor="department">Department</label><br />
          <input id="department" name="department" value={search.department} onChange={handleSearchChange} />
        </div>
        <div>
          <label htmlFor="position">Position</label><br />
          <input id="position" name="position" value={search.position} onChange={handleSearchChange} />
        </div>
        <button type="button" className="secondary" onClick={resetSearch} disabled={!isSearching}>Reset</button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}
      {loading && <p className="muted">Loading employees...</p>}
      {!loading && !error && employees.length === 0 && (
        <p className="muted">
          {isSearching ? 'No employees match your search.' : 'No employees yet. Add the first one.'}
        </p>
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