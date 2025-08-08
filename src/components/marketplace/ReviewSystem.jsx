import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Star, 
  ThumbsUp, 
  MessageCircle, 
  Filter,
  ChevronDown,
  Edit,
  Trash2,
  Flag,
  MoreHorizontal
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../ui/FeedbackSystem';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

/**
 * Componente principal do sistema de avaliações
 */
export default function ReviewSystem({ portalId, className = '' }) {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showWriteReview, setShowWriteReview] = useState(false);
  const [filters, setFilters] = useState({
    rating: null,
    sortBy: 'newest'
  });
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const { currentUser } = useAuth();
  const { success, error } = useToast();

  // Carregar avaliações
  const loadReviews = async (resetPage = false) => {
    try {
      setLoading(true);
      const currentPage = resetPage ? 1 : page;
      
      const params = new URLSearchParams({
        page: currentPage,
        per_page: 10,
        sort_by: filters.sortBy
      });
      
      if (filters.rating) {
        params.append('rating', filters.rating);
      }

      const response = await fetch(`/api/portals/${portalId}/reviews?${params}`);
      const data = await response.json();

      if (data.success) {
        if (resetPage) {
          setReviews(data.reviews);
          setPage(1);
        } else {
          setReviews(prev => [...prev, ...data.reviews]);
        }
        
        setStats(data.stats);
        setHasMore(data.pagination.has_next);
        
        if (!resetPage) {
          setPage(prev => prev + 1);
        }
      }
    } catch (err) {
      error('Erro ao carregar avaliações', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews(true);
  }, [portalId, filters]);

  // Verificar se usuário já avaliou
  const userReview = reviews.find(review => review.user_id === currentUser?.uid);
  const canWriteReview = currentUser && !userReview;

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header com estatísticas */}
      <ReviewStats stats={stats} />
      
      {/* Filtros e ordenação */}
      <ReviewFilters 
        filters={filters}
        onFiltersChange={setFilters}
        canWriteReview={canWriteReview}
        onWriteReview={() => setShowWriteReview(true)}
      />
      
      {/* Modal de escrever avaliação */}
      <AnimatePresence>
        {showWriteReview && (
          <WriteReviewModal
            portalId={portalId}
            onClose={() => setShowWriteReview(false)}
            onReviewSubmitted={() => {
              setShowWriteReview(false);
              loadReviews(true);
              success('Avaliação enviada com sucesso!');
            }}
          />
        )}
      </AnimatePresence>
      
      {/* Lista de avaliações */}
      <ReviewList
        reviews={reviews}
        loading={loading}
        hasMore={hasMore}
        onLoadMore={() => loadReviews(false)}
        onReviewUpdated={() => loadReviews(true)}
      />
    </div>
  );
}

/**
 * Componente de estatísticas das avaliações
 */
function ReviewStats({ stats }) {
  if (!stats) return null;

  const { total_reviews, average_rating, rating_distribution } = stats;

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
      <div className="grid md:grid-cols-2 gap-6">
        {/* Média geral */}
        <div className="text-center">
          <div className="text-4xl font-bold text-white mb-2">
            {average_rating.toFixed(1)}
          </div>
          <div className="flex justify-center mb-2">
            <StarRating rating={average_rating} size="lg" readonly />
          </div>
          <p className="text-gray-400">
            {total_reviews} {total_reviews === 1 ? 'avaliação' : 'avaliações'}
          </p>
        </div>
        
        {/* Distribuição por estrelas */}
        <div className="space-y-2">
          {[5, 4, 3, 2, 1].map(rating => {
            const count = rating_distribution[rating] || 0;
            const percentage = total_reviews > 0 ? (count / total_reviews) * 100 : 0;
            
            return (
              <div key={rating} className="flex items-center space-x-3">
                <span className="text-sm text-gray-400 w-8">
                  {rating}★
                </span>
                <div className="flex-1 bg-gray-700 rounded-full h-2">
                  <motion.div
                    className="bg-yellow-500 h-2 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.5, delay: (5 - rating) * 0.1 }}
                  />
                </div>
                <span className="text-sm text-gray-400 w-8">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * Componente de filtros e ordenação
 */
function ReviewFilters({ filters, onFiltersChange, canWriteReview, onWriteReview }) {
  const [showFilters, setShowFilters] = useState(false);

  const sortOptions = [
    { value: 'newest', label: 'Mais recentes' },
    { value: 'oldest', label: 'Mais antigas' },
    { value: 'highest', label: 'Maior nota' },
    { value: 'lowest', label: 'Menor nota' },
    { value: 'helpful', label: 'Mais úteis' }
  ];

  const ratingOptions = [
    { value: null, label: 'Todas as notas' },
    { value: 5, label: '5 estrelas' },
    { value: 4, label: '4 estrelas' },
    { value: 3, label: '3 estrelas' },
    { value: 2, label: '2 estrelas' },
    { value: 1, label: '1 estrela' }
  ];

  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div className="flex items-center space-x-4">
        {/* Botão de filtros */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center space-x-2 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
        >
          <Filter size={16} />
          <span>Filtros</span>
          <ChevronDown 
            size={16} 
            className={`transform transition-transform ${showFilters ? 'rotate-180' : ''}`}
          />
        </button>
        
        {/* Filtros expandidos */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex items-center space-x-4"
            >
              {/* Filtro por nota */}
              <select
                value={filters.rating || ''}
                onChange={(e) => onFiltersChange({
                  ...filters,
                  rating: e.target.value ? parseInt(e.target.value) : null
                })}
                className="px-3 py-2 bg-gray-800 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-purple-500"
              >
                {ratingOptions.map(option => (
                  <option key={option.value || 'all'} value={option.value || ''}>
                    {option.label}
                  </option>
                ))}
              </select>
              
              {/* Ordenação */}
              <select
                value={filters.sortBy}
                onChange={(e) => onFiltersChange({
                  ...filters,
                  sortBy: e.target.value
                })}
                className="px-3 py-2 bg-gray-800 text-white rounded-lg border border-gray-600 focus:outline-none focus:border-purple-500"
              >
                {sortOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      {/* Botão de escrever avaliação */}
      {canWriteReview && (
        <button
          onClick={onWriteReview}
          className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-300 flex items-center space-x-2"
        >
          <MessageCircle size={16} />
          <span>Escrever Avaliação</span>
        </button>
      )}
    </div>
  );
}

/**
 * Componente de lista de avaliações
 */
function ReviewList({ reviews, loading, hasMore, onLoadMore, onReviewUpdated }) {
  if (loading && reviews.length === 0) {
    return <ReviewListSkeleton />;
  }

  if (reviews.length === 0) {
    return (
      <div className="text-center py-12">
        <MessageCircle size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold text-white mb-2">
          Nenhuma avaliação ainda
        </h3>
        <p className="text-gray-400">
          Seja o primeiro a avaliar este portal!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map(review => (
        <ReviewCard
          key={review.id}
          review={review}
          onUpdated={onReviewUpdated}
        />
      ))}
      
      {/* Botão carregar mais */}
      {hasMore && (
        <div className="text-center pt-4">
          <button
            onClick={onLoadMore}
            disabled={loading}
            className="px-6 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Carregando...' : 'Carregar mais avaliações'}
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Componente de card de avaliação individual
 */
function ReviewCard({ review, onUpdated }) {
  const [showMenu, setShowMenu] = useState(false);
  const [isHelpful, setIsHelpful] = useState(false);
  const [helpfulCount, setHelpfulCount] = useState(review.helpful_count);
  
  const { currentUser } = useAuth();
  const { success, error } = useToast();
  
  const isOwner = currentUser?.uid === review.user_id;
  const timeAgo = formatDistanceToNow(new Date(review.created_at), {
    addSuffix: true,
    locale: ptBR
  });

  const handleHelpful = async () => {
    try {
      const response = await fetch(`/api/reviews/${review.id}/helpful`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: currentUser?.uid })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setIsHelpful(data.action === 'added');
        setHelpfulCount(data.helpful_count);
      }
    } catch (err) {
      error('Erro ao marcar como útil', err.message);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          {/* Avatar */}
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
            {review.user?.name?.charAt(0)?.toUpperCase() || '?'}
          </div>
          
          {/* Info do usuário */}
          <div>
            <h4 className="font-semibold text-white">
              {review.user?.name || 'Usuário'}
            </h4>
            <div className="flex items-center space-x-2 text-sm text-gray-400">
              <StarRating rating={review.rating} size="sm" readonly />
              <span>•</span>
              <span>{timeAgo}</span>
              {review.is_verified && (
                <>
                  <span>•</span>
                  <span className="text-green-400">Compra verificada</span>
                </>
              )}
            </div>
          </div>
        </div>
        
        {/* Menu de ações */}
        {(isOwner || currentUser) && (
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <MoreHorizontal size={16} />
            </button>
            
            <AnimatePresence>
              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="absolute right-0 top-full mt-2 bg-gray-800 border border-gray-600 rounded-lg shadow-lg z-10 min-w-[150px]"
                >
                  {isOwner ? (
                    <>
                      <button className="w-full px-4 py-2 text-left text-white hover:bg-gray-700 flex items-center space-x-2">
                        <Edit size={14} />
                        <span>Editar</span>
                      </button>
                      <button className="w-full px-4 py-2 text-left text-red-400 hover:bg-gray-700 flex items-center space-x-2">
                        <Trash2 size={14} />
                        <span>Excluir</span>
                      </button>
                    </>
                  ) : (
                    <button className="w-full px-4 py-2 text-left text-red-400 hover:bg-gray-700 flex items-center space-x-2">
                      <Flag size={14} />
                      <span>Denunciar</span>
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
      
      {/* Título da avaliação */}
      {review.title && (
        <h5 className="font-semibold text-white mb-2">
          {review.title}
        </h5>
      )}
      
      {/* Comentário */}
      {review.comment && (
        <p className="text-gray-300 mb-4 leading-relaxed">
          {review.comment}
        </p>
      )}
      
      {/* Ações */}
      <div className="flex items-center justify-between">
        <button
          onClick={handleHelpful}
          disabled={!currentUser}
          className={`flex items-center space-x-2 px-3 py-1 rounded-lg transition-colors ${
            isHelpful 
              ? 'bg-purple-600 text-white' 
              : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          <ThumbsUp size={14} />
          <span>Útil</span>
          {helpfulCount > 0 && (
            <span className="text-xs">({helpfulCount})</span>
          )}
        </button>
        
        <div className="text-sm text-gray-400">
          {review.updated_at !== review.created_at && 'Editado'}
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Componente de rating com estrelas
 */
function StarRating({ rating, size = 'md', readonly = false, onChange }) {
  const [hoverRating, setHoverRating] = useState(0);
  
  const sizes = {
    sm: 14,
    md: 18,
    lg: 24
  };
  
  const starSize = sizes[size];

  return (
    <div className="flex items-center space-x-1">
      {[1, 2, 3, 4, 5].map(star => {
        const filled = readonly 
          ? star <= rating 
          : star <= (hoverRating || rating);
          
        return (
          <button
            key={star}
            type="button"
            disabled={readonly}
            onClick={() => !readonly && onChange?.(star)}
            onMouseEnter={() => !readonly && setHoverRating(star)}
            onMouseLeave={() => !readonly && setHoverRating(0)}
            className={`${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'} transition-transform`}
          >
            <Star
              size={starSize}
              className={`${
                filled 
                  ? 'text-yellow-500 fill-current' 
                  : 'text-gray-400'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

/**
 * Modal para escrever avaliação
 */
function WriteReviewModal({ portalId, onClose, onReviewSubmitted }) {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  const { currentUser } = useAuth();
  const { error } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (rating === 0) {
      error('Selecione uma nota', 'Por favor, selecione uma nota de 1 a 5 estrelas');
      return;
    }
    
    try {
      setSubmitting(true);
      
      const response = await fetch(`/api/portals/${portalId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: currentUser?.uid,
          rating,
          title: title.trim() || null,
          comment: comment.trim() || null
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        onReviewSubmitted();
      } else {
        error('Erro ao enviar avaliação', data.error);
      }
    } catch (err) {
      error('Erro ao enviar avaliação', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-gray-900 border border-gray-700 rounded-xl p-6 w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-xl font-bold text-white mb-6">
          Escrever Avaliação
        </h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Rating */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Sua nota *
            </label>
            <StarRating
              rating={rating}
              size="lg"
              onChange={setRating}
            />
          </div>
          
          {/* Título */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Título (opcional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Resuma sua experiência"
              className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-500"
              maxLength={200}
            />
          </div>
          
          {/* Comentário */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Comentário (opcional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Conte mais sobre sua experiência com este portal..."
              rows={4}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 resize-none"
              maxLength={1000}
            />
            <div className="text-xs text-gray-400 mt-1">
              {comment.length}/1000 caracteres
            </div>
          </div>
          
          {/* Botões */}
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting || rating === 0}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Enviando...' : 'Enviar Avaliação'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

/**
 * Skeleton para lista de avaliações
 */
function ReviewListSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
          <div className="flex items-start space-x-3 mb-4">
            <div className="w-10 h-10 bg-gray-700 rounded-full animate-pulse" />
            <div className="flex-1">
              <div className="w-32 h-4 bg-gray-700 rounded animate-pulse mb-2" />
              <div className="w-48 h-3 bg-gray-700 rounded animate-pulse" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="w-full h-4 bg-gray-700 rounded animate-pulse" />
            <div className="w-3/4 h-4 bg-gray-700 rounded animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}

