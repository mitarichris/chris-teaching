import { useState, useEffect } from 'react'
import axios from 'axios'
import GoBackButton from '../components/GoBackButton'
import './ServiceRecordsPage.css'

function ServiceRecordsPage() {
  const [records, setRecords] = useState([])
  const [cars, setCars] = useState([])
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [formData, setFormData] = useState({
    carId: '',
    serviceId: '',
    serviceDate: new Date().toISOString().split('T')[0],
    mechanicName: '',
    notes: '',
    status: 'completed'
  })

  const API_URL = 'http://localhost:5000/api/servicerecord'
  const CARS_API = 'http://localhost:5000/api/car'
  const SERVICES_API = 'http://localhost:5000/api/service'
  const token = localStorage.getItem('token')
  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [recordsRes, carsRes, servicesRes] = await Promise.allSettled([
        axios.get(`${API_URL}/all`, { headers }),
        axios.get(`${CARS_API}/all`, { headers }),
        axios.get(`${SERVICES_API}/all`, { headers })
      ])

      if (recordsRes.status === 'fulfilled') {
        setRecords(recordsRes.value.data.serviceRecords || [])
      }
      if (carsRes.status === 'fulfilled') {
        setCars(carsRes.value.data.cars || [])
      }
      if (servicesRes.status === 'fulfilled') {
        setServices(servicesRes.value.data.services || [])
      }
    } catch (err) {
      setError('Failed to fetch data')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    const updatedData = {
      ...formData,
      [name]: value
    }
    
    // Auto-populate mechanic name when car is selected
    if (name === 'carId' && value) {
      const selectedCar = cars.find(car => car._id === value)
      if (selectedCar && selectedCar.mechanicName) {
        updatedData.mechanicName = selectedCar.mechanicName
      }
    }
    
    setFormData(updatedData)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!formData.carId || !formData.serviceId || !formData.serviceDate) {
      setError('Car, Service, and Service Date are required')
      return
    }

    try {
      if (editingId) {
        await axios.put(`${API_URL}/update/${editingId}`, formData, { headers })
        setSuccess('Service record updated successfully!')
      } else {
        await axios.post(`${API_URL}/new`, formData, { headers })
        setSuccess('Service record created successfully!')
      }
      
      resetForm()
      fetchData()
    } catch (err) {
      setError(err.response?.data?.Error || 'Failed to save service record')
    }
  }

  const handleEdit = (record) => {
    setFormData({
      carId: record.plateNumber?._id || record.plateNumber,
      serviceId: record.serviceCode?._id || record.serviceCode,
      serviceDate: record.serviceDate?.split('T')[0] || '',
      mechanicName: record.mechanicName || '',
      notes: record.notes || '',
      status: record.status || 'completed'
    })
    setEditingId(record._id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this service record?')) {
      try {
        await axios.delete(`${API_URL}/delete/${id}`, { headers })
        setSuccess('Service record deleted successfully!')
        fetchData()
      } catch (err) {
        setError('Failed to delete service record')
      }
    }
  }

  const resetForm = () => {
    setFormData({
      carId: '',
      serviceId: '',
      serviceDate: new Date().toISOString().split('T')[0],
      mechanicName: '',
      notes: '',
      status: 'completed'
    })
    setEditingId(null)
    setShowForm(false)
  }

  const getCarPlate = (record) => {
    if (record.plateNumber?.plateNumber) {
      return record.plateNumber.plateNumber
    }
    return 'N/A'
  }

  const getServiceName = (record) => {
    if (record.serviceCode?.serviceName) {
      return record.serviceCode.serviceName
    }
    return 'N/A'
  }

  const getCarOwner = (record) => {
    if (record.plateNumber?.carOwner) {
      return record.plateNumber.carOwner
    }
    return 'N/A'
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'completed': return 'status-completed'
      case 'pending': return 'status-pending'
      case 'in-progress': return 'status-in-progress'
      default: return 'status-default'
    }
  }

  return (
    <div className="records-page">
      <div className="records-header">
        <div className="header-left">
          <GoBackButton />
          <h1>📋 Service Records</h1>
        </div>
        <button 
          className="add-btn"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ Cancel' : '➕ Create Record'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Add/Edit Form */}
      {showForm && (
        <div className="form-container">
          <h2>{editingId ? 'Edit Service Record' : 'Create New Service Record'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="carId">Car *</label>
                <select
                  id="carId"
                  name="carId"
                  value={formData.carId}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select a car</option>
                  {cars.map(car => (
                    <option key={car._id} value={car._id}>
                      {car.plateNumber} - {car.model}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="serviceId">Service *</label>
                <select
                  id="serviceId"
                  name="serviceId"
                  value={formData.serviceId}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select a service</option>
                  {services.map(service => (
                    <option key={service._id} value={service._id}>
                      {service.serviceName} - ${service.servicePrice}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="serviceDate">Service Date *</label>
                <input
                  type="date"
                  id="serviceDate"
                  name="serviceDate"
                  value={formData.serviceDate}
                  onChange={handleInputChange}
                  required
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
                  placeholder="Enter mechanic name"
                />
              </div>

              <div className="form-group">
                <label htmlFor="status">Status *</label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  required
                >
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div className="form-group full-width">
                <label htmlFor="notes">Notes</label>
                <textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="Add any additional notes about the service"
                  rows="4"
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="submit-btn">
                {editingId ? 'Update Record' : 'Create Record'}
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

      {/* Records List */}
      <div className="records-list-section">
        {loading ? (
          <div className="loading">Loading service records...</div>
        ) : records.length === 0 ? (
          <div className="empty-state">
            <p>📭 No service records found. Create your first record!</p>
          </div>
        ) : (
          <div className="records-table-wrapper">
            <table className="records-table">
              <thead>
                <tr>
                  <th>Record Code</th>
                  <th>Car Owner</th>
                  <th>Car (Plate)</th>
                  <th>Service</th>
                  <th>Service Date</th>
                  <th>Mechanic</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map(record => (
                  <tr key={record._id}>
                    <td><strong>{record.recordNumber}</strong></td>
                    <td>{getCarOwner(record)}</td>
                    <td>{getCarPlate(record)}</td>
                    <td>{getServiceName(record)}</td>
                    <td>{new Date(record.serviceDate).toLocaleDateString()}</td>
                    <td>{record.mechanicName || '-'}</td>
                    <td>
                      <span className={`status-badge ${getStatusColor(record.status)}`}>
                        {record.status?.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <button 
                        className="action-btn edit-btn"
                        onClick={() => handleEdit(record)}
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button 
                        className="action-btn delete-btn"
                        onClick={() => handleDelete(record._id)}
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

export default ServiceRecordsPage
