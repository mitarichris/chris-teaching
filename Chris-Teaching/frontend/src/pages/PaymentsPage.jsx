import { useState, useEffect } from 'react'
import axios from 'axios'
import GoBackButton from '../components/GoBackButton'
import './PaymentsPage.css'

function PaymentsPage() {
  const [payments, setPayments] = useState([])
  const [serviceRecords, setServiceRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [receipt, setReceipt] = useState(null)

  const [formData, setFormData] = useState({
    carOwner: '',
    serviceRecordId: '',
    amount: '',
    paymentMethod: 'cash',
    status: 'completed',
    notes: ''
  })

  const API_URL = 'http://localhost:5000/api/payment'
  const RECORDS_API = 'http://localhost:5000/api/servicerecord'
  const token = localStorage.getItem('token')
  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [paymentsRes, recordsRes] = await Promise.allSettled([
        axios.get(`${API_URL}/all`, { headers }),
        axios.get(`${RECORDS_API}/all`, { headers })
      ])

      if (paymentsRes.status === 'fulfilled') {
        setPayments(paymentsRes.value.data.payments || [])
      }
      if (recordsRes.status === 'fulfilled') {
        setServiceRecords(recordsRes.value.data.serviceRecords || [])
      }
    } catch (err) {
      setError('Failed to fetch data')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const filteredRecords = serviceRecords.filter(r =>
    r.plateNumber?.carOwner?.toLowerCase().includes(formData.carOwner.toLowerCase())
  )

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'amount' ? parseFloat(value) || '' : value
    }))

    if (name === 'carOwner') {
      setFormData((prev) => ({
        ...prev,
        carOwner: value,
        serviceRecordId: '',
        amount: ''
      }))
    }

    if (name === 'serviceRecordId' && value) {
      const record = serviceRecords.find(r => r._id === value)
      if (record?.serviceCode?.servicePrice) {
        setFormData((prev) => ({
          ...prev,
          serviceRecordId: value,
          amount: record.serviceCode.servicePrice
        }))
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!formData.carOwner || !formData.serviceRecordId || !formData.amount) {
      setError('Car Owner, Service Record, and Amount are required')
      return
    }

    if (formData.amount <= 0) {
      setError('Amount must be greater than 0')
      return
    }

    try {
      if (editingId) {
        await axios.put(`${API_URL}/update/${editingId}`, formData, { headers })
        setSuccess('Payment updated successfully!')
        resetForm()
      } else {
        await axios.post(`${API_URL}/new`, formData, { headers })
        setSuccess('Payment created successfully!')
        resetForm()
      }
      fetchData()
    } catch (err) {
      setError(err.response?.data?.Error || 'Failed to save payment')
    }
  }

  const handleEdit = (payment) => {
    setFormData({
      carOwner: payment.carOwner || '',
      serviceRecordId: payment.serviceRecordId?._id || payment.serviceRecordId,
      amount: payment.amount,
      paymentMethod: payment.paymentMethod || 'cash',
      status: payment.status || 'completed',
      notes: payment.notes || ''
    })
    setEditingId(payment._id)
    setShowForm(true)
  }

  const viewReceipt = (payment) => {
    setReceipt(payment)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this payment?')) {
      try {
        await axios.delete(`${API_URL}/delete/${id}`, { headers })
        setSuccess('Payment deleted successfully!')
        fetchData()
      } catch (err) {
        setError('Failed to delete payment')
      }
    }
  }

  const resetForm = () => {
    setFormData({
      carOwner: '',
      serviceRecordId: '',
      amount: '',
      paymentMethod: 'cash',
      status: 'completed',
      notes: ''
    })
    setEditingId(null)
    setShowForm(false)
  }

  const getRecordCode = (recordId) => {
    const record = serviceRecords.find(r => r._id === recordId)
    return record ? record.recordNumber || record.recordCode : 'N/A'
  }

  const getRecordDisplay = (record) => {
    const carPlate = record.plateNumber?.plateNumber || 'Unknown Car'
    const serviceName = record.serviceCode?.serviceName || 'Unknown Service'
    return `${record.recordNumber} - ${carPlate} - ${serviceName}`
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'completed': return 'status-completed'
      case 'pending': return 'status-pending'
      case 'failed': return 'status-failed'
      default: return 'status-default'
    }
  }

  const getMethodColor = (method) => {
    switch(method) {
      case 'cash': return 'method-cash'
      case 'card': return 'method-card'
      case 'bank_transfer': return 'method-bank'
      case 'cheque': return 'method-cheque'
      default: return 'method-default'
    }
  }

  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const handlePrint = () => {
    window.print()
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price)
  }

  const totalRevenue = payments.reduce((sum, payment) => {
    if (payment.status === 'completed') {
      return sum + (payment.amount || 0)
    }
    return sum
  }, 0)

  return (
    <div className="payments-page">
      <div className="payments-header">
        <div className="header-content">
          <div className="header-left">
            <GoBackButton />
            <h1>💳 Payments Management</h1>
          </div>
          <div className="revenue-card">
            <span className="revenue-label">Total Revenue</span>
            <span className="revenue-amount">{formatPrice(totalRevenue)}</span>
          </div>
        </div>
        <button 
          className="add-btn"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ Cancel' : '➕ New Payment'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Add/Edit Form */}
      {showForm && (
        <div className="form-container">
          <h2>{editingId ? 'Edit Payment' : 'Create New Payment'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="carOwner">Car Owner *</label>
                <input
                  type="text"
                  id="carOwner"
                  name="carOwner"
                  value={formData.carOwner}
                  onChange={handleInputChange}
                  required
                  placeholder="Type car owner name"
                />
              </div>

              <div className="form-group">
                  <label htmlFor="serviceRecordId">Service Record *</label>
                  <select
                    id="serviceRecordId"
                    name="serviceRecordId"
                    value={formData.serviceRecordId}
                    onChange={handleInputChange}
                    required
                  >
                    {!formData.carOwner ? (
                      <option value="">Type a car owner name first</option>
                    ) : filteredRecords.length === 0 ? (
                      <option value="">No service records for this owner</option>
                    ) : (
                      <>
                        <option value="">Select a service record</option>
                        {filteredRecords.map(record => (
                          <option key={record._id} value={record._id}>
                            {record.recordNumber} - {record.plateNumber?.plateNumber || 'Unknown'} - {record.serviceCode?.serviceName || 'Unknown'}
                          </option>
                        ))}
                      </>
                    )}
                  </select>
              </div>

              <div className="form-group">
                <label htmlFor="amount">Amount (USD) *</label>
                <input
                  type="number"
                  id="amount"
                  name="amount"
                  value={formData.amount}
                  onChange={handleInputChange}
                  required
                  min="0.01"
                  step="0.01"
                  placeholder="e.g., 100.00"
                />
              </div>

              <div className="form-group">
                <label htmlFor="paymentMethod">Payment Method *</label>
                <select
                  id="paymentMethod"
                  name="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleInputChange}
                  required
                >
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="cheque">Cheque</option>
                </select>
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
                  <option value="completed">Completed</option>
                  <option value="failed">Failed</option>
                </select>
              </div>

              <div className="form-group full-width">
                <label htmlFor="notes">Notes</label>
                <textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="Add any additional notes about the payment"
                  rows="3"
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="submit-btn">
                {editingId ? 'Update Payment' : 'Create Payment'}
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

      {/* Payments List */}
      <div className="payments-list-section">
        {loading ? (
          <div className="loading">Loading payments...</div>
        ) : payments.length === 0 ? (
          <div className="empty-state">
            <p>📭 No payments found. Create your first payment!</p>
          </div>
        ) : (
          <div className="payments-table-wrapper">
            <table className="payments-table">
              <thead>
                <tr>
                  <th>Payment Code</th>
                  <th>Car Owner</th>
                  <th>Record</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(payment => (
                  <tr key={payment._id}>
                    <td><strong>{payment.paymentCode}</strong></td>
                    <td>{payment.carOwner || '-'}</td>
                    <td>{getRecordCode(payment.serviceRecordId?._id || payment.serviceRecordId)}</td>
                    <td className="amount-cell">{formatPrice(payment.amount)}</td>
                    <td>
                      <span className={`method-badge ${getMethodColor(payment.paymentMethod)}`}>
                        {payment.paymentMethod?.toUpperCase().replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${getStatusColor(payment.status)}`}>
                        {payment.status?.toUpperCase()}
                      </span>
                    </td>
                    <td>{new Date(payment.paymentDate).toLocaleDateString()}</td>
                    <td>
                      <button 
                        className="action-btn receipt-btn"
                        onClick={() => viewReceipt(payment)}
                        title="Print Receipt"
                      >
                        🧾
                      </button>
                      <button 
                        className="action-btn edit-btn"
                        onClick={() => handleEdit(payment)}
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button 
                        className="action-btn delete-btn"
                        onClick={() => handleDelete(payment._id)}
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

      {/* Receipt Modal */}
      {receipt && (
        <div className="receipt-overlay" onClick={() => setReceipt(null)}>
          <div className="receipt" onClick={e => e.stopPropagation()}>
            <div className="receipt-header">
              <h2> Payment Receipt</h2>
              <p className="receipt-code">#{receipt.paymentCode}</p>
            </div>

            <div className="receipt-body">
              <div className="receipt-row">
                <span className="receipt-label">Date & Time</span>
                <span className="receipt-value">{new Date(receipt.paymentDate).toLocaleString()}</span>
              </div>
              <div className="receipt-row">
                <span className="receipt-label">Car Owner</span>
                <span className="receipt-value">{receipt.carOwner}</span>
              </div>
              <div className="receipt-row">
                <span className="receipt-label">Status</span>
                <span className={`receipt-value status-badge ${getStatusColor(receipt.status)}`}>{receipt.status?.toUpperCase()}</span>
              </div>
              <div className="receipt-row">
                <span className="receipt-label">Served By</span>
                <span className="receipt-value">{user.name || 'N/A'}</span>
              </div>
              <div className="receipt-divider" />
              <div className="receipt-row">
                <span className="receipt-label">Service</span>
                <span className="receipt-value">{receipt.serviceRecordId?.serviceCode?.serviceName || 'N/A'}</span>
              </div>
              <div className="receipt-row">
                <span className="receipt-label">Car Plate</span>
                <span className="receipt-value">{receipt.serviceRecordId?.plateNumber?.plateNumber || 'N/A'}</span>
              </div>
              <div className="receipt-row receipt-total">
                <span className="receipt-label">Amount</span>
                <span className="receipt-value">{formatPrice(receipt.amount)}</span>
              </div>
              <div className="receipt-divider" />
              <div className="receipt-thankyou">
                <p>Thank you for your payment!</p>
                <p className="receipt-footer-text">Have a great day</p>
              </div>
            </div>

            <div className="receipt-actions">
              <button className="submit-btn" onClick={handlePrint}> Print</button>
              <button className="cancel-btn" onClick={() => setReceipt(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PaymentsPage
