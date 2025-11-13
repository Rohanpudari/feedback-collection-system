import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import './AdminFeedback.css'

const AdminFeedback = () => {
  const [feedbacks, setFeedbacks] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    status: '',
    rating: '',
    userId: '',
    startDate: '',
    endDate: '',
    formVersion: ''
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [editingFeedback, setEditingFeedback] = useState(null)
  const [editForm, setEditForm] = useState({ status: '', comment: '' })

  useEffect(() => {
    loadFeedbacks()
  }, [currentPage, filters])

  const loadFeedbacks = async () => {
    try {
      setLoading(true)
      const params = { page: currentPage, limit: 10, ...filters }
      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '') delete params[key]
      })

      const response = await axios.get('/admin/feedback', { params })
      setFeedbacks(response.data.feedbacks)
      setTotalPages(response.data.pages)
    } catch (error) {
      toast.error('Failed to load feedback')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    })
    setCurrentPage(1)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this feedback?')) {
      return
    }

    try {
      await axios.delete(`/admin/feedback/${id}`)
      toast.success('Feedback deleted successfully')
      loadFeedbacks()
    } catch (error) {
      toast.error('Failed to delete feedback')
    }
  }

  const handleEdit = (feedback) => {
    setEditingFeedback(feedback)
    setEditForm({
      status: feedback.status,
      comment: feedback.comment || ''
    })
  }

  const handleUpdate = async () => {
    try {
      await axios.put(`/admin/feedback/${editingFeedback._id}`, editForm)
      toast.success('Feedback updated successfully')
      setEditingFeedback(null)
      loadFeedbacks()
    } catch (error) {
      toast.error('Failed to update feedback')
    }
  }

  const handleExport = async (format) => {
    try {
      const response = await axios.get(`/admin/export/${format}`, {
        responseType: 'blob'
      })
      
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `feedback-export.${format}`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      
      toast.success(`Exporting ${format.toUpperCase()}...`)
    } catch (error) {
      toast.error('Failed to export feedback')
    }
  }

  if (loading && feedbacks.length === 0) {
    return <div className="loading">Loading feedback...</div>
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Manage Feedback</h1>
          <p>View, edit, and manage all feedback submissions</p>
        </div>
        <div className="export-buttons">
          <button onClick={() => handleExport('csv')} className="btn btn-success">
            Export CSV
          </button>
          <button onClick={() => handleExport('pdf')} className="btn btn-success">
            Export PDF
          </button>
        </div>
      </div>

      <div className="filters-card">
        <h3>Filters</h3>
        <div className="filters-grid">
          <div className="form-group">
            <label>Status</label>
            <select name="status" value={filters.status} onChange={handleFilterChange}>
              <option value="">All</option>
              <option value="pending">Pending</option>
              <option value="reviewed">Reviewed</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div className="form-group">
            <label>Rating</label>
            <select name="rating" value={filters.rating} onChange={handleFilterChange}>
              <option value="">All</option>
              <option value="1">1 Star</option>
              <option value="2">2 Stars</option>
              <option value="3">3 Stars</option>
              <option value="4">4 Stars</option>
              <option value="5">5 Stars</option>
            </select>
          </div>

          <div className="form-group">
            <label>Start Date</label>
            <input
              type="date"
              name="startDate"
              value={filters.startDate}
              onChange={handleFilterChange}
            />
          </div>

          <div className="form-group">
            <label>End Date</label>
            <input
              type="date"
              name="endDate"
              value={filters.endDate}
              onChange={handleFilterChange}
            />
          </div>
        </div>
      </div>

      {editingFeedback && (
        <div className="edit-modal">
          <div className="edit-modal-content">
            <h2>Edit Feedback</h2>
            <div className="form-group">
              <label>Status</label>
              <select
                value={editForm.status}
                onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
              >
                <option value="pending">Pending</option>
                <option value="reviewed">Reviewed</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div className="form-group">
              <label>Comment</label>
              <textarea
                value={editForm.comment}
                onChange={(e) => setEditForm({ ...editForm, comment: e.target.value })}
                rows={4}
              />
            </div>
            <div className="modal-actions">
              <button onClick={handleUpdate} className="btn btn-primary">
                Save Changes
              </button>
              <button onClick={() => setEditingFeedback(null)} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="feedback-table">
        {feedbacks.length === 0 ? (
          <p className="empty-state">No feedback found</p>
        ) : (
          <>
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {feedbacks.map((feedback) => (
                  <tr key={feedback._id}>
                    <td>
                      {feedback.userId?.name || 'N/A'}
                      <br />
                      <small>{feedback.userId?.email || ''}</small>
                    </td>
                    <td>
                      {feedback.rating ? `${feedback.rating}/5` : 'N/A'}
                    </td>
                    <td className="comment-cell">
                      {feedback.comment || 'No comment'}
                    </td>
                    <td>
                      <span className={`status-badge status-${feedback.status}`}>
                        {feedback.status}
                      </span>
                    </td>
                    <td>
                      {new Date(feedback.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          onClick={() => handleEdit(feedback)}
                          className="btn btn-secondary"
                          style={{ fontSize: '12px', padding: '5px 10px' }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(feedback._id)}
                          className="btn btn-danger"
                          style={{ fontSize: '12px', padding: '5px 10px' }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="pagination">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="btn btn-secondary"
              >
                Previous
              </button>
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="btn btn-secondary"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default AdminFeedback

