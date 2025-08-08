import React, { useState, useEffect } from 'react'
import { Bell, X, CheckCircle, AlertTriangle, Info, Shield } from 'lucide-react'

const NotificationSystem = () => {
  const [notifications, setNotifications] = useState([])
  const [isOpen, setIsOpen] = useState(false)

  // Simular notificações do sistema
  useEffect(() => {
    const mockNotifications = [
      {
        id: 1,
        type: 'policy_update',
        title: 'Políticas Atualizadas',
        message: 'Nossas políticas de conteúdo foram atualizadas. Clique para revisar as mudanças.',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        read: false,
        action: 'view_policies'
      },
      {
        id: 2,
        type: 'content_approved',
        title: 'Portal Aprovado',
        message: 'Seu portal "Arte Digital Moderna" foi aprovado e está disponível no marketplace.',
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        read: false,
        action: 'view_portal'
      },
      {
        id: 3,
        type: 'safety_reminder',
        title: 'Lembrete de Segurança',
        message: 'Lembre-se de verificar a segurança do local antes de criar portais com geolocalização.',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        read: true,
        action: 'view_guidelines'
      }
    ]

    setNotifications(mockNotifications)
  }, [])

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'policy_update':
        return <Shield className="w-5 h-5 text-blue-400" />
      case 'content_approved':
        return <CheckCircle className="w-5 h-5 text-green-400" />
      case 'content_rejected':
        return <AlertTriangle className="w-5 h-5 text-red-400" />
      case 'safety_reminder':
        return <AlertTriangle className="w-5 h-5 text-yellow-400" />
      default:
        return <Info className="w-5 h-5 text-gray-400" />
    }
  }

  const getNotificationColor = (type, read) => {
    const baseColor = read ? 'bg-gray-800/30' : 'bg-gray-800/60'
    
    switch (type) {
      case 'policy_update':
        return `${baseColor} border-blue-500/20`
      case 'content_approved':
        return `${baseColor} border-green-500/20`
      case 'content_rejected':
        return `${baseColor} border-red-500/20`
      case 'safety_reminder':
        return `${baseColor} border-yellow-500/20`
      default:
        return `${baseColor} border-gray-500/20`
    }
  }

  const markAsRead = (notificationId) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId 
          ? { ...notif, read: true }
          : notif
      )
    )
  }

  const removeNotification = (notificationId) => {
    setNotifications(prev => prev.filter(notif => notif.id !== notificationId))
  }

  const handleNotificationAction = (notification) => {
    markAsRead(notification.id)
    
    switch (notification.action) {
      case 'view_policies':
        // Abrir modal de políticas
        console.log('Abrir políticas')
        break
      case 'view_portal':
        // Navegar para o portal
        console.log('Ver portal')
        break
      case 'view_guidelines':
        // Abrir diretrizes
        console.log('Ver diretrizes')
        break
      default:
        break
    }
  }

  const unreadCount = notifications.filter(n => !n.read).length

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60))
    
    if (diffInHours < 1) {
      return 'Agora há pouco'
    } else if (diffInHours < 24) {
      return `${diffInHours}h atrás`
    } else {
      const diffInDays = Math.floor(diffInHours / 24)
      return `${diffInDays}d atrás`
    }
  }

  return (
    <div className="relative">
      {/* Notification Bell */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-400 hover:text-white transition-colors"
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notifications Dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-gray-900 border border-gray-700 rounded-lg shadow-xl z-50 max-h-96 overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b border-gray-700">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-semibold">Notificações</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {unreadCount > 0 && (
              <p className="text-gray-400 text-sm mt-1">
                {unreadCount} não lida{unreadCount !== 1 ? 's' : ''}
              </p>
            )}
          </div>

          {/* Notifications List */}
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-6 text-center">
                <Bell className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">Nenhuma notificação</p>
              </div>
            ) : (
              <div className="space-y-1">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 border-l-2 cursor-pointer hover:bg-gray-800/50 transition-colors ${
                      getNotificationColor(notification.type, notification.read)
                    }`}
                    onClick={() => handleNotificationAction(notification)}
                  >
                    <div className="flex items-start space-x-3">
                      {getNotificationIcon(notification.type)}
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <h4 className={`text-sm font-medium ${
                            notification.read ? 'text-gray-300' : 'text-white'
                          }`}>
                            {notification.title}
                          </h4>
                          
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              removeNotification(notification.id)
                            }}
                            className="text-gray-500 hover:text-gray-300 transition-colors ml-2"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        
                        <p className={`text-xs mt-1 ${
                          notification.read ? 'text-gray-500' : 'text-gray-400'
                        }`}>
                          {notification.message}
                        </p>
                        
                        <p className="text-xs text-gray-600 mt-2">
                          {formatTimestamp(notification.timestamp)}
                        </p>
                      </div>
                    </div>

                    {!notification.read && (
                      <div className="absolute right-2 top-4 w-2 h-2 bg-blue-500 rounded-full"></div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="p-3 border-t border-gray-700 bg-gray-800/50">
              <button
                onClick={() => {
                  setNotifications(prev => prev.map(n => ({ ...n, read: true })))
                }}
                className="w-full text-center text-sm text-gray-400 hover:text-white transition-colors"
              >
                Marcar todas como lidas
              </button>
            </div>
          )}
        </div>
      )}

      {/* Overlay to close dropdown */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  )
}

export default NotificationSystem

