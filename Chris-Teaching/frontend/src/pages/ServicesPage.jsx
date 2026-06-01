import { useState, useEffect } from 'react'
import axios from 'axios'
import GoBackButton from '../components/GoBackButton'
import './ServicesPage.css'

function ServicesPage() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [formData, setFormData] = useState({
    serviceName: '',
    servicePrice: ''
  })

  const API_URL = 'http://localhost:5000/api/service'
  const token = localStorage.getItem('token')
  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    fetchServices()
  }, [])

  const fetchServices = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_URL}/all`, { headers })
      setServices(response.data.services || [])
    } catch (err) {
      setError('Failed to fetch services')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: name === 'servicePrice' ? parseFloat(value) || '' : value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    // Validate
    if (!formData.serviceName || !formData.servicePrice) {
      setError('Service name and price are required')
      return
    }

    if (formData.servicePrice <= 0) {
      setError('Service price must be greater than 0')
      return
    }

    try {
      if (editingId) {
        await axios.put(`${API_URL}/update/${editingId}`, formData, { headers })
        setSuccess('Service updated successfully!')
      } else {
        await axios.post(`${API_URL}/new`, formData, { headers })
        setSuccess('Service added successfully!')
      }
      
      resetForm()
      fetchServices()
    } catch (err) {
      setError(err.response?.data?.Error || 'Failed to save service')
    }
  }

  const handleEdit = (service) => {
    setFormData({
      serviceName: service.serviceName,
      servicePrice: service.servicePrice
    })
    setEditingId(service._id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      try {
        await axios.delete(`${API_URL}/delete/${id}`, { headers })
        setSuccess('Service deleted successfully!')
        fetchServices()
      } catch (err) {
        setError('Failed to delete service')
      }
    }
  }

  const resetForm = () => {
    setFormData({
      serviceName: '',
      servicePrice: ''
    })
    setEditingId(null)
    setShowForm(false)
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price)
  }

  return (
    <div className="services-page">
      <div className="services-header">
        <div className="header-left">
          <GoBackButton />
          <h1>🔧 Services Management</h1>
        </div>
        <button 
          className="add-btn"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ Cancel' : '➕ Add New Service'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Add/Edit Form */}
      {showForm && (
        <div className="form-container">
          <h2>{editingId ? 'Edit Service' : 'Add New Service'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="serviceName">Service Name *</label>
                <input
                  type="text"
                  id="serviceName"
                  name="serviceName"
                  value={formData.serviceName}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., Oil Change, Tire Rotation"
                />
              </div>

              <div className="form-group">
                <label htmlFor="servicePrice">Service Price (USD) *</label>
                <input
                  type="number"
                  id="servicePrice"
                  name="servicePrice"
                  value={formData.servicePrice}
                  onChange={handleInputChange}
                  required
                  min="0.01"
                  step="0.01"
                  placeholder="e.g., 50.00"
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="submit-btn">
                {editingId ? 'Update Service' : 'Add Service'}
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

      {/* Services List */}
      <div className="services-list-section">
        {loading ? (
          <div className="loading">Loading services...</div>
        ) : services.length === 0 ? (
          <div className="empty-state">
            <p>📭 No services found. Add your first service!</p>
          </div>
        ) : (
          <div className="services-grid">
            {services.map(service => (
              <div key={service._id} className="service-card">
                <div className="service-header">
                  <h3>{service.serviceName}</h3>
                  <div className="service-actions">
                    <button 
                      className="action-btn edit-btn"
                      onClick={() => handleEdit(service)}
                      title="Edit"
                    >
                      ✏️
                    </button>
                    <button 
                      className="action-btn delete-btn"
                      onClick={() => handleDelete(service._id)}
                      title="Delete"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                
                <div className="service-code">
                  <span className="code-label">Code:</span>
                  <span className="code-value">{service.serviceCode}</span>
                </div>

                <div className="service-price">
                  <span className="price-label">Price:</span>
                  <span className="price-value">{formatPrice(service.servicePrice)}</span>
                </div>

                <div className="service-date">
                  <span className="date-label">Added:</span>
                  <span className="date-value">
                    {new Date(service.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default ServicesPage
