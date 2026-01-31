import { useEffect, useState } from 'react'
import { Activity, Zap, Clock, CheckCircle } from 'lucide-react'
import axios from 'axios'

export default function AgentMonitor() {
  const [agents, setAgents] = useState([])
  const [activities, setActivities] = useState([])
  
  useEffect(() => {
    fetchAgentData()
    const interval = setInterval(fetchAgentData, 3000) // Update every 3 seconds
    return () => clearInterval(interval)
  }, [])
  
  const fetchAgentData = async () => {
    try {
      const [statusRes, activityRes] = await Promise.all([
        axios.get('/api/agents/status'),
        axios.get('/api/agents/activity')
      ])
      
      setAgents(statusRes.data.agents || [])
      setActivities(activityRes.data.activities || [])
    } catch (error) {
      console.error('Error fetching agent data:', error)
    }
  }
  
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">AI Agents Monitor</h1>
        <p className="text-gray-600 mt-2">
          Real-time monitoring of all AI agents and their activities
        </p>
      </div>
      
      {/* System Overview */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg shadow-lg p-8 text-white">
        <h2 className="text-2xl font-bold mb-4">System Status</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-purple-100 mb-1">Total Agents</p>
            <p className="text-4xl font-bold">{agents.length}</p>
          </div>
          <div>
            <p className="text-purple-100 mb-1">Total Tasks Today</p>
            <p className="text-4xl font-bold">{agents.reduce((sum, a) => sum + a.tasks, 0)}</p>
          </div>
          <div>
            <p className="text-purple-100 mb-1">System Health</p>
            <p className="text-4xl font-bold">100%</p>
          </div>
        </div>
      </div>
      
      {/* Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {agents.map((agent, idx) => (
          <AgentCard key={idx} agent={agent} />
        ))}
      </div>
      
      {/* Live Activity Feed */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900 flex items-center">
            <Activity className="h-6 w-6 mr-2 text-primary-600" />
            Live Activity Feed
          </h2>
          <div className="flex items-center space-x-2">
            <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-600">Real-time updates</span>
          </div>
        </div>
        
        <div className="space-y-4">
          {activities.map((activity, idx) => (
            <ActivityItem key={idx} activity={activity} />
          ))}
        </div>
      </div>
      
      {/* Agent Architecture */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">
          🏗️ Multi-Agent Architecture
        </h2>
        <div className="bg-gray-50 p-6 rounded-lg">
          <div className="text-center mb-6">
            <div className="inline-block px-6 py-3 bg-purple-600 text-white rounded-lg font-bold shadow-lg">
              Sales Agent (Orchestrator)
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              'Product Discovery',
              'Recommendation',
              'Inventory',
              'Payment',
              'Fulfillment',
              'Loyalty',
              'Profile Learning'
            ].map((name, idx) => (
              <div key={idx} className="bg-white p-4 rounded-lg shadow text-center border-2 border-primary-200">
                <p className="font-medium text-gray-900 text-sm">{name}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function AgentCard({ agent }) {
  const statusColors = {
    active: 'bg-green-500',
    idle: 'bg-yellow-500',
    busy: 'bg-orange-500',
    error: 'bg-red-500'
  }
  
  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-gray-900">{agent.name}</h3>
        <div className={`h-3 w-3 rounded-full ${statusColors[agent.status]} animate-pulse`}></div>
      </div>
      
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600 flex items-center">
            <Zap className="h-4 w-4 mr-1 text-yellow-500" />
            Tasks Completed
          </span>
          <span className="font-bold text-gray-900">{agent.tasks}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600 flex items-center">
            <Clock className="h-4 w-4 mr-1 text-blue-500" />
            Avg Response
          </span>
          <span className="font-medium text-gray-900">1.2s</span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600 flex items-center">
            <CheckCircle className="h-4 w-4 mr-1 text-green-500" />
            Success Rate
          </span>
          <span className="font-medium text-green-600">98.5%</span>
        </div>
      </div>
      
      {/* Progress bar */}
      <div className="mt-4">
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary-600 rounded-full transition-all duration-500"
            style={{ width: '75%' }}
          ></div>
        </div>
      </div>
    </div>
  )
}

function ActivityItem({ activity }) {
  const formatTime = (timestamp) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    })
  }
  
  const agentColors = {
    'Product Discovery': 'bg-blue-100 text-blue-700',
    'Recommendation': 'bg-purple-100 text-purple-700',
    'Inventory': 'bg-green-100 text-green-700',
    'Payment': 'bg-yellow-100 text-yellow-700',
    'Fulfillment': 'bg-pink-100 text-pink-700',
    'Loyalty': 'bg-indigo-100 text-indigo-700'
  }
  
  return (
    <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
      <div className="flex-shrink-0 mt-1">
        <div className="h-2 w-2 bg-primary-600 rounded-full"></div>
      </div>
      
      <div className="flex-1">
        <div className="flex items-center space-x-2 mb-1">
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${agentColors[activity.agent] || 'bg-gray-200 text-gray-700'}`}>
            {activity.agent}
          </span>
          <span className="text-xs text-gray-500">{formatTime(activity.timestamp)}</span>
        </div>
        
        <p className="text-sm text-gray-900 mb-1">{activity.action}</p>
        
        <div className="flex items-center space-x-4 text-xs text-gray-600">
          <span>Customer: {activity.customer}</span>
          <span className="text-green-600 font-medium">✓ {activity.result}</span>
        </div>
      </div>
    </div>
  )
}
