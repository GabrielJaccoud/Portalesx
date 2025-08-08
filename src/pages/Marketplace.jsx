import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Filter, 
  MapPin, 
  Star, 
  Eye, 
  Heart, 
  Share2, 
  ChevronLeft,
  Loader2,
  Grid3X3,
  List,
  SortAsc,
  SortDesc,
  Calendar,
  User,
  Tag
} from 'lucide-react';
import APIService from '../services/apiService';
import { useAuth } from '../contexts/AuthContext';
import PortalCard from '../components/PortalCard';

export default function Marketplace({ onBack }) {
  const { user } = useAuth();
  const [portals, setPortals] = useState([]);
  const [filteredPortals, setFilteredPortals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPortal, setSelectedPortal] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' ou 'list'
  const [sortBy, setSortBy] = useState('created_at'); // 'created_at', 'name', 'popularity'
  const [sortOrder, setSortOrder] = useState('desc'); // 'asc' ou 'desc'
  const [filterTags, setFilterTags] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  // Carregar portais do marketplace
  useEffect(() => {
    loadPortals();
  }, []);

  // Filtrar e ordenar portais quando os critérios mudarem
  useEffect(() => {
    filterAndSortPortals();
  }, [portals, searchTerm, sortBy, sortOrder, filterTags]);

  const loadPortals = async () => {
    try {
      setLoading(true);
      const response = await APIService.getPortals();
      if (response.success) {
        setPortals(response.data);
      }
    } catch (error) {
      console.error('Erro ao carregar portais:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortPortals = useCallback(() => {
    let filtered = [...portals];

    // Filtrar por termo de busca
    if (searchTerm) {
      filtered = filtered.filter(portal =>
        portal.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        portal.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        portal.location_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtrar por tags
    if (filterTags.length > 0) {
      filtered = filtered.filter(portal =>
        portal.tags && portal.tags.some(tag => filterTags.includes(tag))
      );
    }

    // Ordenar
    filtered.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'created_at':
          aValue = new Date(a.created_at);
          bValue = new Date(b.created_at);
          break;
        case 'popularity':
          // Simular popularidade baseada no número de explorações
          aValue = a.explorations?.length || 0;
          bValue = b.explorations?.length || 0;
          break;
        default:
          aValue = a.created_at;
          bValue = b.created_at;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredPortals(filtered);
  }, [portals, searchTerm, sortBy, sortOrder, filterTags]);

  const handlePortalClick = (portal) => {
    setSelectedPortal(portal);
  };

  const handleClosePortalDetail = () => {
    setSelectedPortal(null);
  };

  const toggleSort = () => {
    setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
  };

  const toggleTag = (tag) => {
    setFilterTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  // Obter todas as tags únicas dos portais
  const allTags = [...new Set(portals.flatMap(portal => portal.tags || []))];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-blue-900/20 p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <motion.button
          onClick={onBack}
          className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <ChevronLeft size={20} />
          <span>Voltar</span>
        </motion.button>

        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
          Marketplace de Portais
        </h1>

        <div className="flex items-center space-x-2">
          <motion.button
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            className="p-2 text-gray-400 hover:text-white transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            {viewMode === 'grid' ? <List size={20} /> : <Grid3X3 size={20} />}
          </motion.button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar portais por nome, descrição ou localização..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 transition-colors"
          />
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-4">
          <motion.button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-gray-300 hover:text-white transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Filter size={16} />
            <span>Filtros</span>
          </motion.button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500"
          >
            <option value="created_at">Data de Criação</option>
            <option value="name">Nome</option>
            <option value="popularity">Popularidade</option>
          </select>

          <motion.button
            onClick={toggleSort}
            className="p-2 bg-gray-800/50 border border-gray-700 rounded-lg text-gray-300 hover:text-white transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            {sortOrder === 'asc' ? <SortAsc size={16} /> : <SortDesc size={16} />}
          </motion.button>

          <span className="text-gray-400 text-sm">
            {filteredPortals.length} portais encontrados
          </span>
        </div>

        {/* Filter Tags */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-gray-800/30 border border-gray-700 rounded-lg p-4"
            >
              <h3 className="text-white font-semibold mb-3">Filtrar por Tags:</h3>
              <div className="flex flex-wrap gap-2">
                {allTags.map(tag => (
                  <motion.button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1 rounded-full text-sm transition-colors ${
                      filterTags.includes(tag)
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Tag size={12} className="inline mr-1" />
                    {tag}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
          <span className="ml-2 text-gray-400">Carregando portais...</span>
        </div>
      )}

      {/* Portals Grid/List */}
      {!loading && (
        <div className={`grid gap-6 ${
          viewMode === 'grid' 
            ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
            : 'grid-cols-1'
        }`}>
          {filteredPortals.map((portal, index) => (
            <motion.div
              key={portal.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => handlePortalClick(portal)}
              className="cursor-pointer"
            >
              <MarketplacePortalCard portal={portal} viewMode={viewMode} />
            </motion.div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredPortals.length === 0 && (
        <div className="text-center py-12">
          <Search size={48} className="mx-auto mb-4 text-gray-400" />
          <h3 className="text-xl font-semibold text-white mb-2">Nenhum portal encontrado</h3>
          <p className="text-gray-400">
            {searchTerm || filterTags.length > 0
              ? 'Tente ajustar seus filtros de busca'
              : 'Seja o primeiro a criar um portal!'}
          </p>
        </div>
      )}

      {/* Portal Detail Modal */}
      <AnimatePresence>
        {selectedPortal && (
          <PortalDetailModal
            portal={selectedPortal}
            onClose={handleClosePortalDetail}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// Componente para card de portal no marketplace
function MarketplacePortalCard({ portal, viewMode }) {
  return (
    <motion.div
      className={`bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg overflow-hidden hover:border-purple-500/50 transition-all duration-300 ${
        viewMode === 'list' ? 'flex' : ''
      }`}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className={`${viewMode === 'list' ? 'w-48 h-32' : 'w-full h-48'} relative`}>
        <img
          src={portal.image_url}
          alt={portal.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-2 right-2 bg-black/50 backdrop-blur-sm rounded-full px-2 py-1">
          <span className="text-xs text-white">
            <Eye size={12} className="inline mr-1" />
            {portal.explorations?.length || 0}
          </span>
        </div>
      </div>
      
      <div className={`p-4 ${viewMode === 'list' ? 'flex-grow' : ''}`}>
        <h3 className="font-semibold text-white mb-2 truncate">{portal.name}</h3>
        <p className="text-gray-300 text-sm mb-3 line-clamp-2">{portal.description}</p>
        
        <div className="flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center">
            <User size={12} className="mr-1" />
            <span>{portal.creator?.username || 'Anônimo'}</span>
          </div>
          <div className="flex items-center">
            <Calendar size={12} className="mr-1" />
            <span>{new Date(portal.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        {portal.tags && portal.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {portal.tags.slice(0, 3).map(tag => (
              <span
                key={tag}
                className="px-2 py-1 bg-purple-600/20 text-purple-300 text-xs rounded-full"
              >
                {tag}
              </span>
            ))}
            {portal.tags.length > 3 && (
              <span className="text-xs text-gray-400">+{portal.tags.length - 3}</span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

// Modal de detalhes do portal
function PortalDetailModal({ portal, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        className="relative w-full max-w-4xl max-h-[90vh] bg-gray-900 rounded-xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-2xl font-bold text-white">{portal.name}</h2>
          <motion.button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <X size={24} />
          </motion.button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Image */}
            <div>
              <img
                src={portal.image_url}
                alt={portal.name}
                className="w-full h-64 lg:h-80 object-cover rounded-lg shadow-md"
              />
            </div>

            {/* Details */}
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Descrição</h3>
                <p className="text-gray-300">{portal.description}</p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Criador</h3>
                <div className="flex items-center space-x-2">
                  <User size={16} className="text-gray-400" />
                  <span className="text-gray-300">{portal.creator?.username || 'Anônimo'}</span>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Localização</h3>
                <div className="flex items-center space-x-2">
                  <MapPin size={16} className="text-gray-400" />
                  <span className="text-gray-300">{portal.location_name || 'Não especificada'}</span>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Elementos AR</h3>
                {portal.ar_elements && portal.ar_elements.length > 0 ? (
                  <div className="space-y-1">
                    {portal.ar_elements.map((element, index) => (
                      <div key={index} className="text-gray-300 text-sm">
                        • {element}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm">Nenhum elemento AR definido</p>
                )}
              </div>

              {portal.tags && portal.tags.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {portal.tags.map(tag => (
                      <span
                        key={tag}
                        className="px-3 py-1 bg-purple-600/20 text-purple-300 text-sm rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex justify-center space-x-4">
            <motion.button
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-300"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Explorar Portal
            </motion.button>
            
            <motion.button
              className="px-6 py-3 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 transition-all duration-300"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Heart size={20} className="inline mr-2" />
              Favoritar
            </motion.button>
            
            <motion.button
              className="px-6 py-3 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 transition-all duration-300"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Share2 size={20} className="inline mr-2" />
              Compartilhar
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

