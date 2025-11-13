import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { toast } from 'react-toastify'
import './FeedbackForm.css'

const FeedbackForm = () => {
  const [form, setForm] = useState(null)
  const [formData, setFormData] = useState({})
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    loadForm()
  }, [])

  const loadForm = async () => {
    try {
      const response = await axios.get('/forms/active')
      const activeForm = response.data.form
      setForm(activeForm)
      
      // Initialize form data
      const initialData = {}
      activeForm.questions.forEach(q => {
        if (q.type === 'checkbox') {
          initialData[q.id] = []
        } else {
          initialData[q.id] = ''
        }
      })
      setFormData(initialData)
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load form'
      if (error.response?.status === 404) {
        toast.error('No active form found. Please contact administrator to create a form.')
      } else {
        toast.error(`Failed to load form: ${errorMessage}`)
      }
      console.error('Form loading error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (questionId, value) => {
    setFormData(prev => ({
      ...prev,
      [questionId]: value
    }))
    if (errors[questionId]) {
      setErrors(prev => ({
        ...prev,
        [questionId]: ''
      }))
    }
  }

  const handleCheckboxChange = (questionId, option) => {
    setFormData(prev => {
      const current = prev[questionId] || []
      const updated = current.includes(option)
        ? current.filter(o => o !== option)
        : [...current, option]
      return {
        ...prev,
        [questionId]: updated
      }
    })
  }

  const validate = () => {
    const newErrors = {}
    
    if (!form) return false
    
    form.questions.forEach(q => {
      if (q.required) {
        if (q.type === 'checkbox') {
          if (!formData[q.id] || formData[q.id].length === 0) {
            newErrors[q.id] = 'This field is required'
          }
        } else {
          if (!formData[q.id] || formData[q.id].trim() === '') {
            newErrors[q.id] = 'This field is required'
          }
        }
      }
    })
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validate()) {
      toast.error('Please fill in all required fields')
      return
    }
    
    setSubmitting(true)
    
    try {
      const responses = form.questions.map(q => ({
        question: q.label,
        answer: Array.isArray(formData[q.id]) 
          ? formData[q.id].join(', ')
          : formData[q.id]
      }))
      
      await axios.post('/feedback', {
        responses,
        rating: rating || undefined,
        comment: comment.trim() || undefined
      })
      
      toast.success('Feedback submitted successfully!')
      navigate('/dashboard')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit feedback')
    } finally {
      setSubmitting(false)
    }
  }

  const renderQuestion = (question) => {
    const value = formData[question.id] || ''
    const error = errors[question.id]

    switch (question.type) {
      case 'text':
        return (
          <div key={question.id} className="form-group">
            <label>
              {question.label}
              {question.required && <span className="required">*</span>}
            </label>
            <input
              type="text"
              value={value}
              onChange={(e) => handleInputChange(question.id, e.target.value)}
              placeholder={question.placeholder || ''}
            />
            {error && <span className="error">{error}</span>}
          </div>
        )

      case 'textarea':
        return (
          <div key={question.id} className="form-group">
            <label>
              {question.label}
              {question.required && <span className="required">*</span>}
            </label>
            <textarea
              value={value}
              onChange={(e) => handleInputChange(question.id, e.target.value)}
              placeholder={question.placeholder || ''}
              rows={4}
            />
            {error && <span className="error">{error}</span>}
          </div>
        )

      case 'select':
        return (
          <div key={question.id} className="form-group">
            <label>
              {question.label}
              {question.required && <span className="required">*</span>}
            </label>
            <select
              value={value}
              onChange={(e) => handleInputChange(question.id, e.target.value)}
            >
              <option value="">Select an option</option>
              {question.options?.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
            {error && <span className="error">{error}</span>}
          </div>
        )

      case 'checkbox':
        return (
          <div key={question.id} className="form-group">
            <label>
              {question.label}
              {question.required && <span className="required">*</span>}
            </label>
            <div className="checkbox-group">
              {question.options?.map(opt => (
                <label key={opt} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={(value || []).includes(opt)}
                    onChange={() => handleCheckboxChange(question.id, opt)}
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
            {error && <span className="error">{error}</span>}
          </div>
        )

      default:
        return null
    }
  }

  if (loading) {
    return <div className="loading">Loading form...</div>
  }

  if (!form) {
    return (
      <div className="container">
        <div className="card">
          <p>No active form available. Please contact administrator.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1>Submit Feedback</h1>
        <p>Your feedback helps us improve!</p>
      </div>

      <form onSubmit={handleSubmit} className="feedback-form">
        {form.questions.map(renderQuestion)}

        <div className="form-group">
          <label>Rating (Optional)</label>
          <div className="rating-input">
            {[1, 2, 3, 4, 5].map(num => (
              <button
                key={num}
                type="button"
                className={rating >= num ? 'active' : ''}
                onClick={() => setRating(num)}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="comment">Additional Comments (Optional)</label>
          <textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Any additional comments or suggestions..."
            rows={5}
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit Feedback'}
        </button>
      </form>
    </div>
  )
}

export default FeedbackForm

