import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Mail, 
  Calendar, 
  Edit3, 
  Save, 
  X, 
  Camera,
  Star,
  Zap,
  Eye,
  Palette
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function UserProfile({ isOpen, onClose }) {
  const { currentUser, userProfile, updateUserProfile, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    displayName: userProfile?.displayName || '',
    bio: userProfile?.bio || ''
  });
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateUserProfile(editData);
      setIsEditing(false);
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      onClose();
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Data não disponível';
    return new Date(dateString).toLocaleDateString('pt-BR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getSubscriptionBadge = (subscription) => {
    const badges = {
      free: { label: 'Gratuito', color: 'bg-gray-500', icon: User },
      pro: { label: 'PRO', color: 'bg-purple-500', icon: Star },
      premium: { label: 'Premium', color: 'bg-gold-500', icon: Zap }
    };
    
    const badge = badges[subscription] || badges.free;
    const Icon = badge.icon;
    
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium text-white ${badge.color}`}>
        <Icon size={12} className="mr-1" />
        {badge.label}
      </span>
    );
  };

  if (!isOpen || !currentUser) return null;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Overlay */}
      <motion.div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <motion.div
        className="relative w-full max-w-lg bg-gray-900/95 backdrop-blur-xl border border-purple-500/20 rounded-2xl shadow-2xl overflow-hidden"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
      >
        {/* Header */}
        <div className="relative bg-gradient-to-r from-purple-600 to-blue-600 p-6">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-white/80 hover:text-white transition-colors rounded-lg hover:bg-white/10"
          >
            <X size={20} />
          </button>
          
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center overflow-hidden">
                {currentUser.photoURL ? (
                  <img 
                    src={currentUser.photoURL} 
                    alt="Avatar" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={32} className="text-white" />
                )}
              </div>
              <button className="absolute -bottom-1 -right-1 p-1.5 bg-purple-500 rounded-full text-white hover:bg-purple-600 transition-colors">
                <Camera size={12} />
              </button>
            </div>
            
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-white">
                {currentUser.displayName || 'Usuário'}
              </h2>
              <p className="text-purple-100 opacity-90">
                {currentUser.email}
              </p>
              <div className="mt-2">
                {getSubscriptionBadge(userProfile?.subscription)}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 bg-gray-800/50 rounded-lg">
              <Palette className="w-6 h-6 text-purple-400 mx-auto mb-1" />
              <div className="text-xl font-bold text-white">
                {userProfile?.portalsCreated || 0}
              </div>
              <div className="text-xs text-gray-400">Portais Criados</div>
            </div>
            
            <div className="text-center p-3 bg-gray-800/50 rounded-lg">
              <Eye className="w-6 h-6 text-blue-400 mx-auto mb-1" />
              <div className="text-xl font-bold text-white">
                {userProfile?.portalsExplored || 0}
              </div>
              <div className="text-xs text-gray-400">Portais Explorados</div>
            </div>
            
            <div className="text-center p-3 bg-gray-800/50 rounded-lg">
              <Star className="w-6 h-6 text-yellow-400 mx-auto mb-1" />
              <div className="text-xl font-bold text-white">
                {userProfile?.rating || '5.0'}
              </div>
              <div className="text-xs text-gray-400">Avaliação</div>
            </div>
          </div>

          {/* Profile Info */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Informações do Perfil</h3>
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-gray-800"
              >
                {isEditing ? <X size={18} /> : <Edit3 size={18} />}
              </button>
            </div>

            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Nome de exibição
                  </label>
                  <input
                    type="text"
                    value={editData.displayName}
                    onChange={(e) => setEditData({ ...editData, displayName: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Bio
                  </label>
                  <textarea
                    value={editData.bio}
                    onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 transition-colors resize-none"
                    placeholder="Conte um pouco sobre você..."
                  />
                </div>
                
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="w-full py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 flex items-center justify-center"
                >
                  {loading ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    >
                      <Save size={18} />
                    </motion.div>
                  ) : (
                    <>
                      <Save size={18} className="mr-2" />
                      Salvar Alterações
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center space-x-3 text-gray-300">
                  <User size={18} className="text-gray-400" />
                  <span>{userProfile?.displayName || currentUser.displayName || 'Nome não definido'}</span>
                </div>
                
                <div className="flex items-center space-x-3 text-gray-300">
                  <Mail size={18} className="text-gray-400" />
                  <span>{currentUser.email}</span>
                </div>
                
                <div className="flex items-center space-x-3 text-gray-300">
                  <Calendar size={18} className="text-gray-400" />
                  <span>Membro desde {formatDate(userProfile?.createdAt)}</span>
                </div>
                
                {userProfile?.bio && (
                  <div className="mt-4 p-3 bg-gray-800/30 rounded-lg">
                    <p className="text-gray-300 text-sm leading-relaxed">
                      {userProfile.bio}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-gray-700">
            <button
              onClick={handleLogout}
              className="w-full py-2 bg-red-600/20 text-red-400 font-semibold rounded-lg hover:bg-red-600/30 transition-colors"
            >
              Sair da Conta
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

