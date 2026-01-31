import { useEffect, useState } from 'react'
import { ShoppingCart, Users, TrendingUp, DollarSign, Activity } from 'lucide-react'
import axios from 'axios'

export default function Dashboard() {
  const [metrics, setMetrics] = useState(null)
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    fetchMetrics()
    const interval = setInterval(fetchMetrics, 5000) // Update every 5 seconds
    return () => clearInterval(interval)
  }, [])
  
  const fetchMetrics = async () => {
    try {
      const response = await axios.get('/api/analytics/dashboard')
      setMetrics(response.data.metrics)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching metrics:', error)
      setLoading(false)
    }
  }
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }
  
  const stats = [
    {
      label: 'Active Customers',
      value: metrics?.active_customers || 0,
      icon: Users,
      color: 'blue',
      change: '+12%'
    },
    {
      label: 'Conversations Today',
      value: metrics?.total_conversations_today || 0,
      icon: Activity,
      color: 'green',
      change: '+8%'
    },
    {
      label: 'Conversion Rate',
      value: `${metrics?.conversion_rate || 0}%`,
      icon: TrendingUp,
      color: 'purple',
      change: '+5.2%'
    },
    {
      label: 'Revenue Today',
      value: `₹${metrics?.revenue_today?.toLocaleString() || 0}`,
      icon: DollarSign,
      color: 'yellow',
      change: '+18%'
    }
  ]
  
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">OmniAI Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Real-time insights into your AI-powered shopping assistant
        </p>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-green-600 mt-1">{stat.change}</p>
              </div>
              <div className={`p-3 bg-${stat.color}-100 rounded-lg`}>
                <stat.icon className={`h-6 w-6 text-${stat.color}-600`} />
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Featured Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trending Searches */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">🔥 Trending Searches</h2>
          <div className="space-y-3">
            <SearchItem query="black blazer" count={47} trend="+12%" />
            <SearchItem query="formal shirt" count={34} trend="+8%" />
            <SearchItem query="trousers" count={28} trend="+5%" />
            <SearchItem query="shoes" count={22} trend="-2%" />
          </div>
        </div>
        
        {/* AI Agent Status */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">🤖 AI Agents Status</h2>
          <div className="space-y-3">
            <AgentStatus name="Product Discovery" tasks={142} status="active" />
            <AgentStatus name="Recommendation" tasks={98} status="active" />
            <AgentStatus name="Inventory" tasks={76} status="active" />
            <AgentStatus name="Payment" tasks={34} status="active" />
          </div>
        </div>
      </div>
      
      {/* Quick Actions */}
      <div className="bg-gradient-to-r from-primary-600 to-purple-600 rounded-lg shadow-lg p-8 text-white">
        <h2 className="text-2xl font-bold mb-4">🚀 System Performance</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-primary-100 mb-1">Avg Response Time</p>
            <p className="text-3xl font-bold">1.2s</p>
          </div>
          <div>
            <p className="text-primary-100 mb-1">Customer Satisfaction</p>
            <p className="text-3xl font-bold">94%</p>
          </div>
          <div>
            <p className="text-primary-100 mb-1">Uptime</p>
            <p className="text-3xl font-bold">99.9%</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function SearchItem({ query, count, trend }) {
  const isPositive = trend.startsWith('+')
  
  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
      <div className="flex-1">
        <p className="font-medium text-gray-900">{query}</p>
        <p className="text-sm text-gray-600">{count} searches</p>
      </div>
      <span className={`text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
        {trend}
      </span>
    </div>
  )
}

function AgentStatus({ name, tasks, status }) {
  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      <div className="flex items-center space-x-3">
        <div className={`h-3 w-3 rounded-full ${status === 'active' ? 'bg-green-500' : 'bg-gray-400'} animate-pulse`}></div>
        <span className="font-medium text-gray-900">{name}</span>
      </div>
      <span className="text-sm text-gray-600">{tasks} tasks</span>
    </div>
  )
}
