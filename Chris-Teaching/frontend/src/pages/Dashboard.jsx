import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import GoBackButton from '../components/GoBackButton'
import './Dashboard.css'

function Dashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [stats, setStats] = useState({
    cars: 0,
    services: 0,
    payments: 0,
    users: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token')
      const headers = { Authorization: `Bearer ${token}` }

      const [carsRes, servicesRes, paymentsRes, usersRes] = await Promise.allSettled([
        axios.get('http://localhost:5000/api/car/all', { headers }),
        axios.get('http://localhost:5000/api/service/all', { headers }),
        axios.get('http://localhost:5000/api/payment/all', { headers }),
        axios.get('http://localhost:5000/api/user/all', { headers })
      ])

      setStats({
        cars: carsRes.status === 'fulfilled' ? carsRes.value.data.cars?.length || 0 : 0,
        services: servicesRes.status === 'fulfilled' ? servicesRes.value.data.services?.length || 0 : 0,
        payments: paymentsRes.status === 'fulfilled' ? paymentsRes.value.data.payments?.length || 0 : 0,
        users: usersRes.status === 'fulfilled' ? usersRes.value.data.users?.length || 0 : 0
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊', path: '/dashboard' },
    { id: 'cars', label: 'Cars', icon: '🚗', path: '/cars' },
    { id: 'services', label: 'Services', icon: '🔧', path: '/services' },
    { id: 'records', label: 'Service Records', icon: '📋', path: '/serviceRecords' },
    { id: 'payments', label: 'Payments', icon: '💳', path: '/payments' },
    { id: 'users', label: 'Users', icon: '👥', path: '/users' }
  ]

  const handleNavigate = (path) => {
    navigate(path)
  }

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h2>CarServe</h2>
          <button 
            className="toggle-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            ☰
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map(item => (
            <button 
              key={item.id} 
              onClick={() => handleNavigate(item.path)}
              className="nav-item"
              title={item.label}
            >
              <span className="nav-icon">{item.icon}</span>
              {sidebarOpen && <span className="nav-label">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button onClick={handleLogout} className="logout-btn">
            <span>🚪</span>
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Top Bar */}
        <header className="top-bar">
          <div className="top-bar-left">
            <GoBackButton />
            <h1>Welcome Chris!</h1>
            <p className="user-role">{user?.role?.toUpperCase()}</p>
          </div>
          <div className="top-bar-right">
            <div className="user-info">
              <div className="avatar">{user?.name?.charAt(0).toUpperCase()}</div>
              <div>
                <p className="user-name">{user?.name}</p>
                <p className="user-email">{user?.email}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="dashboard-content">
          <section className="stats-section">
            <h2>Overview</h2>
            {loading ? (
              <p>Loading statistics...</p>
            ) : (
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon cars">🚗</div>
                  <div className="stat-info">
                    <h3>Total Cars</h3>
                    <p className="stat-number">{stats.cars}</p>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon services">🔧</div>
                  <div className="stat-info">
                    <h3>Total Services</h3>
                    <p className="stat-number">{stats.services}</p>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon payments">💳</div>
                  <div className="stat-info">
                    <h3>Total Payments</h3>
                    <p className="stat-number">{stats.payments}</p>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon users">👥</div>
                  <div className="stat-info">
                    <h3>Total Users</h3>
                    <p className="stat-number">{stats.users}</p>
                  </div>
                </div>
              </div>
            )}
          </section>

          <section className="quick-actions">
            <h2>Quick Actions</h2>
            <div className="actions-grid">
              <button className="action-btn" onClick={() => handleNavigate('/cars')}>
                <span className="action-icon">➕</span>
                <span>Add Car</span>
              </button>
              <button className="action-btn" onClick={() => handleNavigate('/services')}>
                <span className="action-icon">➕</span>
                <span>Add Service</span>
              </button>
              <button className="action-btn" onClick={() => handleNavigate('/payments')}>
                <span className="action-icon">➕</span>
                <span>Create Payment</span>
              </button>
              <button className="action-btn" onClick={() => handleNavigate('/users')}>
                <span className="action-icon">➕</span>
                <span>Add User</span>
              </button>
            </div>
          </section>

          <section className="recent-section">
            <h2>Getting Started</h2>
            <div className="getting-started">
              <div className="feature-card">
                <h3>📊 Dashboard</h3>
                <p>View real-time statistics about your car service business</p>
              </div>
              <div className="feature-card">
                <h3>🚗 Manage Cars</h3>
                <p>Keep track of all vehicles in your system</p>
              </div>
              <div className="feature-card">
                <h3>🔧 Services & Records</h3>
                <p>Manage service offerings and create service records</p>
              </div>
              <div className="feature-card">
                <h3>💳 Payments</h3>
                <p>Track and manage all payment transactions</p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

export default Dashboard
