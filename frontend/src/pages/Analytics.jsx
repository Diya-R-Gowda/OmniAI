import { useEffect, useState } from 'react'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { TrendingUp, AlertTriangle, Package, DollarSign } from 'lucide-react'
import axios from 'axios'

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b']

export default function Analytics() {
  const [dashboardData, setDashboardData] = useState(null)
  const [inventoryInsights, setInventoryInsights] = useState(null)
  const [revenueImpact, setRevenueImpact] = useState(null)
  
  useEffect(() => {
    fetchAnalytics()
  }, [])
  
  const fetchAnalytics = async () => {
    try {
      const [dashboard, inventory, revenue] = await Promise.all([
        axios.get('/api/analytics/dashboard'),
        axios.get('/api/analytics/inventory-insights'),
        axios.get('/api/analytics/revenue-impact')
      ])
      
      setDashboardData(dashboard.data)
      setInventoryInsights(inventory.data)
      setRevenueImpact(revenue.data)
    } catch (error) {
      console.error('Error fetching analytics:', error)
    }
  }
  
  const trendingData = dashboardData?.trending_searches?.map(item => ({
    name: item.query,
    searches: item.count
  })) || []
  
  const revenueComparisonData = revenueImpact ? [
    { name: 'Before AI', value: revenueImpact.comparison.before_ai.daily_revenue },
    { name: 'After AI', value: revenueImpact.comparison.after_ai.daily_revenue }
  ] : []
  
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Business Intelligence</h1>
        <p className="text-gray-600 mt-2">
          Comprehensive insights and analytics powered by AI agents
        </p>
      </div>
      
      {/* Revenue Impact Section */}
      {revenueImpact && (
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg shadow-lg p-8 text-white">
          <h2 className="text-2xl font-bold mb-6">💰 AI Revenue Impact</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-green-100 mb-1">AOV Increase</p>
              <p className="text-4xl font-bold">{revenueImpact.comparison.improvement.aov_increase}</p>
            </div>
            <div>
              <p className="text-green-100 mb-1">Conversion Increase</p>
              <p className="text-4xl font-bold">{revenueImpact.comparison.improvement.conversion_increase}</p>
            </div>
            <div>
              <p className="text-green-100 mb-1">Total Revenue Increase</p>
              <p className="text-4xl font-bold">{revenueImpact.comparison.improvement.revenue_increase}</p>
            </div>
          </div>
        </div>
      )}
      
      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trending Searches Chart */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <TrendingUp className="h-5 w-5 mr-2 text-primary-600" />
            Trending Searches
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={trendingData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="searches" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        
        {/* Revenue Comparison */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <DollarSign className="h-5 w-5 mr-2 text-green-600" />
            Revenue: Before vs After AI
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueComparisonData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      {/* Inventory Insights */}
      {inventoryInsights && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Low Stock Alerts */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2 text-red-600" />
              Low Stock Alerts
            </h3>
            <div className="space-y-3">
              {inventoryInsights.low_stock_alerts?.map((alert, idx) => (
                <div key={idx} className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <p className="font-medium text-gray-900">{alert.product_name}</p>
                    <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full font-medium">
                      {alert.current_stock} left
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">
                    Demand (7 days): {alert.demand_last_7_days} units
                  </p>
                  <p className="text-sm text-red-700 font-medium">
                    ⚠️ {alert.recommendation}
                  </p>
                </div>
              ))}
            </div>
          </div>
          
          {/* Missing Inventory Opportunities */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <Package className="h-5 w-5 mr-2 text-blue-600" />
              Missing Inventory Opportunities
            </h3>
            <div className="space-y-3">
              {inventoryInsights.missing_inventory?.map((item, idx) => (
                <div key={idx} className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <p className="font-medium text-gray-900">"{item.search_query}"</p>
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
                      {item.search_count} searches
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">
                    Potential Revenue: ₹{item.potential_revenue.toLocaleString()}
                  </p>
                  <p className="text-sm text-blue-700 font-medium">
                    💡 {item.recommendation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      
      {/* AI Contributions */}
      {revenueImpact && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            🤖 AI Feature Contributions to Revenue
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {revenueImpact.ai_contributions?.map((contribution, idx) => (
              <div key={idx} className="p-4 bg-gradient-to-br from-primary-50 to-purple-50 rounded-lg border border-primary-200">
                <p className="text-sm text-gray-600 mb-1">{contribution.feature}</p>
                <p className="text-2xl font-bold text-gray-900">
                  ₹{contribution.revenue_attributed.toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
