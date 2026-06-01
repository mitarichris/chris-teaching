import { useState, useEffect } from 'react'
import axios from 'axios'
import GoBackButton from '../components/GoBackButton'
import './CarsPage.css'

function CarsPage() {
  const [cars, setCars] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [formData, setFormData] = useState({
    plateNumber: '',
    type: '',
    model: '',
    manufacturingYear: new Date().getFullYear(),
    mechanicName: '',
    carOwner: ''
  })

  const API_URL = 'http://localhost:5000/api/car'
  const token = localStorage.getItem('token')
  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    fetchCars()
  }, [])

  const fetchCars = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_URL}/all`, { headers })
      setCars(response.data.cars || [])
    } catch (err) {
      setError('Failed to fetch cars')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: name === 'manufacturingYear' ? parseInt(value) : value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    try {
      if (editingId) {
        await axios.put(`${API_URL}/update/${editingId}`, formData, { headers })
        setSuccess('Car updated successfully!')
      } else {
        await axios.post(`${API_URL}/new`, formData, { headers })
        setSuccess('Car added successfully!')
      }
      
      resetForm()
      fetchCars()
    } catch (err) {
      setError(err.response?.data?.Error || 'Failed to save car')
    }
  }

  const handleEdit = (car) => {
    setFormData({
      plateNumber: car.plateNumber || '',
      type: car.type || '',
      model: car.model || '',
      manufacturingYear: car.manufacturingYear || new Date().getFullYear(),
      mechanicName: car.mechanicName || '',
      carOwner: car.carOwner || ''
    })
    setEditingId(car._id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this car?')) {
      try {
        await axios.delete(`${API_URL}/delete/${id}`, { headers })
        setSuccess('Car deleted successfully!')
        fetchCars()
      } catch (err) {
        setError('Failed to delete car')
      }
    }
  }

  const resetForm = () => {
    setFormData({
      plateNumber: '',
      type: '',
      model: '',
      manufacturingYear: new Date().getFullYear(),
      driverPhone: '',
      mechanicName: '',
      carOwner: ''
    })
    setEditingId(null)
    setShowForm(false)
  }

  return (
    <div className="cars-page">
      <div className="cars-header">
        <div className="header-left">
          <GoBackButton />
          <h1>🚗 Cars Management</h1>
        </div>
        <button 
          className="add-btn"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ Cancel' : '➕ Add New Car'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Add/Edit Form */}
      {showForm && (
        <div className="form-container">
          <h2>{editingId ? 'Edit Car' : 'Add New Car'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="plateNumber">Plate Number *</label>
                <input
                  type="text"
                  id="plateNumber"
                  name="plateNumber"
                  value={formData.plateNumber}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., ABC-1234"
                />
              </div>

              <div className="form-group">
                <label htmlFor="type">Car Type *</label>
                <select
                  id="type"
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select type</option>
                  <option value="Sedan">Sedan</option>
                  <option value="SUV">SUV</option>
                  <option value="Truck">Truck</option>
                  <option value="Van">Van</option>
                  <option value="Coupe">Coupe</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="model">Model *</label>
                <input
                  type="text"
                  id="model"
                  name="model"
                  value={formData.model}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., Toyota Camry"
                />
              </div>

              <div className="form-group">
                <label htmlFor="manufacturingYear">Manufacturing Year *</label>
                <input
                  type="number"
                  id="manufacturingYear"
                  name="manufacturingYear"
                  value={formData.manufacturingYear}
                  onChange={handleInputChange}
                  required
                  min="1990"
                  max={new Date().getFullYear()}
                />
              </div>

              <div className="form-group">
                <label htmlFor="carOwner">Car Owner *</label>
                <input
                  type="text"
                  id="carOwner"
                  name="carOwner"
                  value={formData.carOwner}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., John Doe"
                />
              </div>

              <div className="form-group">
                <label htmlFor="mechanicName">Mechanic Name</label>
                <input
                  type="text"
                  id="mechanicName"
                  name="mechanicName"
                  value={formData.mechanicName}
                  onChange={handleInputChange}
                  placeholder="Assigned mechanic"
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="submit-btn">
                {editingId ? 'Update Car' : 'Add Car'}
              </button>
              <button 
                type="button" 
                className="cancel-btn"
                onClick={resetForm}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Cars List */}
      <div className="cars-list-section">
        {loading ? (
          <div className="loading">Loading cars...</div>
        ) : cars.length === 0 ? (
          <div className="empty-state">
            <p>📭 No cars found. Add your first car!</p>
          </div>
        ) : (
          <div className="cars-table-wrapper">
            <table className="cars-table">
              <thead>
                <tr>
                  <th>Plate Number</th>
                  <th>Type</th>
                  <th>Model</th>
                  <th>Year</th>
                  <th>Car Owner</th>
                  <th>Mechanic</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {cars.map(car => (
                  <tr key={car._id}>
                    <td><strong>{car.plateNumber}</strong></td>
                    <td>{car.type}</td>
                    <td>{car.model}</td>
                    <td>{car.manufacturingYear}</td>
                    <td>{car.carOwner || '-'}</td>
                    <td>{car.mechanicName || '-'}</td>
                    <td>
                      <button 
                        className="action-btn edit-btn"
                        onClick={() => handleEdit(car)}
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button 
                        className="action-btn delete-btn"
                        onClick={() => handleDelete(car._id)}
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default CarsPage
