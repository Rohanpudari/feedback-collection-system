import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Navbar.css'

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/" className="navbar-brand">
            Feedback System
          </Link>
          <div className="navbar-links">
            {user ? (
              <>
                {user.role === 'admin' && (
                  <>
                    <Link to="/admin">Admin Dashboard</Link>
                    <Link to="/admin/feedback">Manage Feedback</Link>
                    <Link to="/admin/forms">Form Versions</Link>
                  </>
                )}
                <Link to="/dashboard">Dashboard</Link>
                <Link to="/feedback">Submit Feedback</Link>
                <span className="navbar-user">Welcome, {user.name}</span>
                <button onClick={handleLogout} className="btn btn-secondary">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Login</Link>
                <Link to="/signup">Signup</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar

