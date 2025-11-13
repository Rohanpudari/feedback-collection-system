import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import './AdminForms.css'

const AdminForms = () => {
  const [forms, setForms] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newForm, setNewForm] = useState({
    questions: [
      { id: 'q1', type: 'text', label: '', required: false, placeholder: '' }
    ]
  })

  useEffect(() => {
    loadForms()
  }, [])

  const loadForms = async () => {
    try {
      const response = await axios.get('/forms')
      setForms(response.data.forms)
    } catch (error) {
      toast.error('Failed to load forms')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddQuestion = () => {
    setNewForm({
      ...newForm,
      questions: [
        ...newForm.questions,
        {
          id: `q${Date.now()}`,
          type: 'text',
          label: '',
          required: false,
          placeholder: ''
        }
      ]
    })
  }

  const handleRemoveQuestion = (index) => {
    setNewForm({
      ...newForm,
      questions: newForm.questions.filter((_, i) => i !== index)
    })
  }

  const handleQuestionChange = (index, field, value) => {
    const updatedQuestions = [...newForm.questions]
    updatedQuestions[index] = {
      ...updatedQuestions[index],
      [field]: value
    }
    
    // Clear options if type doesn't need them
    if (field === 'type' && !['select', 'checkbox'].includes(value)) {
      updatedQuestions[index].options = undefined
    }
    
    setNewForm({
      ...newForm,
      questions: updatedQuestions
    })
  }

  const handleAddOption = (questionIndex) => {
    const updatedQuestions = [...newForm.questions]
    if (!updatedQuestions[questionIndex].options) {
      updatedQuestions[questionIndex].options = ['']
    } else {
      updatedQuestions[questionIndex].options.push('')
    }
    setNewForm({
      ...newForm,
      questions: updatedQuestions
    })
  }

  const handleOptionChange = (questionIndex, optionIndex, value) => {
    const updatedQuestions = [...newForm.questions]
    updatedQuestions[questionIndex].options[optionIndex] = value
    setNewForm({
      ...newForm,
      questions: updatedQuestions
    })
  }

  const handleRemoveOption = (questionIndex, optionIndex) => {
    const updatedQuestions = [...newForm.questions]
    updatedQuestions[questionIndex].options = updatedQuestions[questionIndex].options.filter(
      (_, i) => i !== optionIndex
    )
    setNewForm({
      ...newForm,
      questions: updatedQuestions
    })
  }

  const validateForm = () => {
    for (const q of newForm.questions) {
      if (!q.label.trim()) {
        toast.error('All questions must have a label')
        return false
      }
      if ((q.type === 'select' || q.type === 'checkbox') && (!q.options || q.options.length === 0)) {
        toast.error('Select and checkbox questions must have at least one option')
        return false
      }
    }
    return true
  }

  const handleCreateForm = async () => {
    if (!validateForm()) return

    try {
      await axios.post('/forms', newForm)
      toast.success('Form version created successfully')
      setShowCreateForm(false)
      setNewForm({
        questions: [
          { id: 'q1', type: 'text', label: '', required: false, placeholder: '' }
        ]
      })
      loadForms()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create form')
    }
  }

  const handleToggleActive = async (formId, isActive) => {
    try {
      await axios.put(`/forms/${formId}`, { isActive: !isActive })
      toast.success('Form status updated')
      loadForms()
    } catch (error) {
      toast.error('Failed to update form')
    }
  }

  if (loading) {
    return <div className="loading">Loading forms...</div>
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Form Versions</h1>
          <p>Manage form versions and questions</p>
        </div>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="btn btn-primary"
        >
          {showCreateForm ? 'Cancel' : 'Create New Version'}
        </button>
      </div>

      {showCreateForm && (
        <div className="card create-form-card">
          <h2>Create New Form Version</h2>
          {newForm.questions.map((question, index) => (
            <div key={question.id} className="question-editor">
              <div className="question-header">
                <h3>Question {index + 1}</h3>
                {newForm.questions.length > 1 && (
                  <button
                    onClick={() => handleRemoveQuestion(index)}
                    className="btn btn-danger"
                    style={{ fontSize: '12px', padding: '5px 10px' }}
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="form-group">
                <label>Question Label</label>
                <input
                  type="text"
                  value={question.label}
                  onChange={(e) => handleQuestionChange(index, 'label', e.target.value)}
                  placeholder="Enter question text"
                />
              </div>

              <div className="form-group">
                <label>Question Type</label>
                <select
                  value={question.type}
                  onChange={(e) => handleQuestionChange(index, 'type', e.target.value)}
                >
                  <option value="text">Text Input</option>
                  <option value="textarea">Textarea</option>
                  <option value="rating">Rating</option>
                  <option value="select">Select Dropdown</option>
                  <option value="checkbox">Checkbox</option>
                </select>
              </div>

              <div className="form-group">
                <label>
                  <input
                    type="checkbox"
                    checked={question.required}
                    onChange={(e) => handleQuestionChange(index, 'required', e.target.checked)}
                  />
                  Required
                </label>
              </div>

              {question.type === 'text' && (
                <div className="form-group">
                  <label>Placeholder</label>
                  <input
                    type="text"
                    value={question.placeholder || ''}
                    onChange={(e) => handleQuestionChange(index, 'placeholder', e.target.value)}
                    placeholder="Optional placeholder text"
                  />
                </div>
              )}

              {(question.type === 'select' || question.type === 'checkbox') && (
                <div className="form-group">
                  <label>Options</label>
                  {(question.options || []).map((option, optIndex) => (
                    <div key={optIndex} className="option-input">
                      <input
                        type="text"
                        value={option}
                        onChange={(e) => handleOptionChange(index, optIndex, e.target.value)}
                        placeholder={`Option ${optIndex + 1}`}
                      />
                      <button
                        onClick={() => handleRemoveOption(index, optIndex)}
                        className="btn btn-danger"
                        style={{ fontSize: '12px', padding: '5px 10px' }}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => handleAddOption(index)}
                    className="btn btn-secondary"
                    style={{ fontSize: '12px', padding: '5px 10px', marginTop: '10px' }}
                  >
                    Add Option
                  </button>
                </div>
              )}

              <hr />
            </div>
          ))}

          <div className="form-actions">
            <button onClick={handleAddQuestion} className="btn btn-secondary">
              Add Question
            </button>
            <button onClick={handleCreateForm} className="btn btn-primary">
              Create Form Version
            </button>
          </div>
        </div>
      )}

      <div className="forms-list">
        {forms.length === 0 ? (
          <p className="empty-state">No form versions created yet</p>
        ) : (
          forms.map((form) => (
            <div key={form._id} className="card form-card">
              <div className="form-card-header">
                <div>
                  <h2>Version {form.version}</h2>
                  <p className="form-meta">
                    Created: {new Date(form.createdAt).toLocaleDateString()}
                    {form.createdBy && ` by ${form.createdBy.name}`}
                  </p>
                </div>
                <div>
                  <span className={`status-badge ${form.isActive ? 'active' : 'inactive'}`}>
                    {form.isActive ? 'Active' : 'Inactive'}
                  </span>
                  {!form.isActive && (
                    <button
                      onClick={() => handleToggleActive(form._id, form.isActive)}
                      className="btn btn-primary"
                      style={{ marginLeft: '10px', fontSize: '12px', padding: '5px 10px' }}
                    >
                      Activate
                    </button>
                  )}
                </div>
              </div>

              <div className="questions-preview">
                <h3>Questions ({form.questions.length})</h3>
                {form.questions.map((q, index) => (
                  <div key={index} className="question-preview">
                    <strong>
                      {index + 1}. {q.label}
                      {q.required && <span className="required">*</span>}
                    </strong>
                    <span className="question-type">({q.type})</span>
                    {q.options && (
                      <div className="question-options">
                        Options: {q.options.join(', ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default AdminForms

