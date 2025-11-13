import React, { useEffect, useState } from 'react'
import axios from 'axios'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import './AdminDashboard.css'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
)

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  })

  useEffect(() => {
    loadAnalytics()
  }, [])

  const loadAnalytics = async () => {
    try {
      const params = {}
      if (dateRange.startDate) params.startDate = dateRange.startDate
      if (dateRange.endDate) params.endDate = dateRange.endDate

      const response = await axios.get('/admin/analytics', { params })
      setAnalytics(response.data.analytics)
    } catch (error) {
      console.error('Error loading analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDateChange = (e) => {
    setDateRange({
      ...dateRange,
      [e.target.name]: e.target.value
    })
  }

  const applyFilter = () => {
    setLoading(true)
    loadAnalytics()
  }

  if (loading) {
    return <div className="loading">Loading analytics...</div>
  }

  if (!analytics) {
    return <div className="loading">No data available</div>
  }

  // Prepare chart data
  const trendData = {
    labels: analytics.byDate.map(item => item._id),
    datasets: [
      {
        label: 'Feedback Count',
        data: analytics.byDate.map(item => item.count),
        borderColor: 'rgb(99, 102, 241)',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        tension: 0.4
      }
    ]
  }

  const ratingData = {
    labels: Object.keys(analytics.ratingDistribution).map(r => `${r} Stars`),
    datasets: [
      {
        label: 'Count',
        data: Object.values(analytics.ratingDistribution),
        backgroundColor: [
          'rgba(239, 68, 68, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(251, 191, 36, 0.8)',
          'rgba(34, 197, 94, 0.8)',
          'rgba(16, 185, 129, 0.8)'
        ]
      }
    ]
  }

  const statusData = {
    labels: Object.keys(analytics.byStatus),
    datasets: [
      {
        label: 'Feedback by Status',
        data: Object.values(analytics.byStatus),
        backgroundColor: [
          'rgba(254, 243, 199, 0.8)',
          'rgba(209, 250, 229, 0.8)',
          'rgba(229, 231, 235, 0.8)'
        ],
        borderColor: [
          'rgba(146, 64, 14, 1)',
          'rgba(6, 95, 70, 1)',
          'rgba(55, 65, 81, 1)'
        ],
        borderWidth: 1
      }
    ]
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <p>Analytics and insights for feedback management</p>
      </div>

      <div className="filter-section">
        <div className="filter-group">
          <label>Start Date</label>
          <input
            type="date"
            name="startDate"
            value={dateRange.startDate}
            onChange={handleDateChange}
          />
        </div>
        <div className="filter-group">
          <label>End Date</label>
          <input
            type="date"
            name="endDate"
            value={dateRange.endDate}
            onChange={handleDateChange}
          />
        </div>
        <button onClick={applyFilter} className="btn btn-primary">
          Apply Filter
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Feedback</h3>
          <p className="stat-number">{analytics.totalFeedback}</p>
        </div>
        <div className="stat-card">
          <h3>Average Rating</h3>
          <p className="stat-number">
            {analytics.averageRating.toFixed(1)}
          </p>
        </div>
        <div className="stat-card">
          <h3>Pending Reviews</h3>
          <p className="stat-number">{analytics.byStatus.pending || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Reviewed</h3>
          <p className="stat-number">{analytics.byStatus.reviewed || 0}</p>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h2>Feedback Trends</h2>
          <Line
            data={trendData}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  position: 'top'
                },
                title: {
                  display: false
                }
              }
            }}
          />
        </div>

        <div className="chart-card">
          <h2>Rating Distribution</h2>
          <Bar
            data={ratingData}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  display: false
                }
              },
              scales: {
                y: {
                  beginAtZero: true
                }
              }
            }}
          />
        </div>

        <div className="chart-card">
          <h2>Status Overview</h2>
          <Doughnut
            data={statusData}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  position: 'bottom'
                }
              }
            }}
          />
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard

