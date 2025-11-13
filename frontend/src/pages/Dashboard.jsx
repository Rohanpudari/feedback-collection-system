import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import './Dashboard.css'

const Dashboard = () => {
  const { user } = useAuth()
  const [feedbacks, setFeedbacks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadFeedbacks()
  }, [])

  const loadFeedbacks = async () => {
    try {
      const response = await axios.get('/feedback')
      setFeedbacks(response.data.feedbacks)
    } catch (error) {
      console.error('Error loading feedbacks:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading...</div>
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome back, {user?.name}!</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>Total Feedback</h3>
          <p className="stat-number">{feedbacks.length}</p>
        </div>
        <div className="stat-card">
          <h3>Pending Reviews</h3>
          <p className="stat-number">
            {feedbacks.filter(f => f.status === 'pending').length}
          </p>
        </div>
      </div>

      <div className="dashboard-actions">
        <Link to="/feedback" className="btn btn-primary">
          Submit New Feedback
        </Link>
      </div>

      <div className="card">
        <h2>Recent Feedback</h2>
        {feedbacks.length === 0 ? (
          <p className="empty-state">No feedback submitted yet. <Link to="/feedback">Submit your first feedback</Link></p>
        ) : (
          <div className="feedback-list">
            {feedbacks.slice(0, 5).map((feedback) => (
              <div key={feedback._id} className="feedback-item">
                <div className="feedback-header">
                  <span className="feedback-date">
                    {new Date(feedback.createdAt).toLocaleDateString()}
                  </span>
                  <span className={`status-badge status-${feedback.status}`}>
                    {feedback.status}
                  </span>
                </div>
                {feedback.rating && (
                  <div className="feedback-rating">
                    Rating: {feedback.rating}/5
                  </div>
                )}
                {feedback.comment && (
                  <p className="feedback-comment">{feedback.comment}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard

