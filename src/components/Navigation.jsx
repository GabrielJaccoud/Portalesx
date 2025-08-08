import React, { useState } from 'react';
import { Home, Plus, Search, ShoppingBag, User, LogIn } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import AuthModal from './auth/AuthModal';
import UserProfile from './auth/UserProfile';
import '../App.css';

const Navigation = ({ activeTab = 'home', onTabChange }) => {
  const { currentUser } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const tabs = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'create', icon: Plus, label: 'Criar', requiresAuth: true },
    { id: 'explore', icon: Search, label: 'Explorar' },
    { id: 'marketplace', icon: ShoppingBag, label: 'Marketplace' },
  ];

  const handleTabChange = (tabId) => {
    const tab = tabs.find(t => t.id === tabId);
    
    if (tab?.requiresAuth && !currentUser) {
      setShowAuthModal(true);
      return;
    }
    
    onTabChange?.(tabId);
  };

  const handleProfileClick = () => {
    if (currentUser) {
      setShowProfile(true);
    } else {
      setShowAuthModal(true);
    }
  };

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 bg-card/80 backdrop-blur-lg border-t border-border z-50">
        <div className="flex justify-around items-center py-2 px-4">
          {tabs.map(({ id, icon: Icon, label, requiresAuth }) => (
            <button
              key={id}
              onClick={() => handleTabChange(id)}
              className={cn(
                'navigation-tab flex flex-col items-center py-2 px-3 rounded-lg transition-all duration-300 relative',
                activeTab === id 
                  ? 'text-primary active' 
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon size={20} className="mb-1" />
              <span className="text-xs font-medium">{label}</span>
              {requiresAuth && !currentUser && (
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
              )}
            </button>
          ))}
          
          {/* Profile/Auth Button */}
          <button
            onClick={handleProfileClick}
            className={cn(
              'navigation-tab flex flex-col items-center py-2 px-3 rounded-lg transition-all duration-300',
              activeTab === 'profile' 
                ? 'text-primary active' 
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {currentUser ? (
              <div className="relative">
                {currentUser.photoURL ? (
                  <img 
                    src={currentUser.photoURL} 
                    alt="Avatar" 
                    className="w-5 h-5 rounded-full object-cover mb-1"
                  />
                ) : (
                  <div className="w-5 h-5 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center mb-1">
                    <User size={12} className="text-white" />
                  </div>
                )}
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full" />
              </div>
            ) : (
              <LogIn size={20} className="mb-1" />
            )}
            <span className="text-xs font-medium">
              {currentUser ? 'Perfil' : 'Entrar'}
            </span>
          </button>
        </div>
      </nav>

      {/* Modals */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialMode="login"
      />
      
      <UserProfile
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
      />
    </>
  );
};

export default Navigation;

