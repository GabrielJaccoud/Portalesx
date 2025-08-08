import { useState, useCallback } from 'react';
import { AIService } from '../services/aiService';

export function useAI() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState({});

  const analyzeImage = useCallback(async (imageUrl, analysisType = 'artwork') => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await AIService.analyzeImage(imageUrl, analysisType);
      
      if (result.success) {
        setResults(prev => ({
          ...prev,
          [analysisType]: result.data
        }));
        return result.data;
      } else {
        setError(result.error);
        return null;
      }
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const generateMetadata = useCallback(async (imageUrl, analysisData = null) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await AIService.generatePortalMetadata(imageUrl, analysisData);
      
      if (result.success) {
        setResults(prev => ({
          ...prev,
          metadata: result.data
        }));
        return result.data;
      } else {
        setError(result.error);
        return null;
      }
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const detectArtwork = useCallback(async (imageUrl) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await AIService.detectArtwork(imageUrl);
      
      if (result.success) {
        setResults(prev => ({
          ...prev,
          detection: result.data
        }));
        return result.data;
      } else {
        setError(result.error);
        return null;
      }
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const generateARSuggestions = useCallback(async (imageUrl, artworkData = null) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await AIService.generateARSuggestions(imageUrl, artworkData);
      
      if (result.success) {
        setResults(prev => ({
          ...prev,
          ar_suggestions: result.data
        }));
        return result.data;
      } else {
        setError(result.error);
        return null;
      }
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const analyzeImageComplete = useCallback(async (imageUrl) => {
    setLoading(true);
    setError(null);
    
    try {
      // Executar análises em paralelo
      const [artworkResult, detectionResult] = await Promise.all([
        AIService.analyzeImage(imageUrl, 'artwork'),
        AIService.detectArtwork(imageUrl)
      ]);

      let metadataResult = null;
      let arResult = null;

      // Se for detectado como arte, gerar metadados e sugestões de AR
      if (detectionResult.success && detectionResult.data.is_artwork) {
        [metadataResult, arResult] = await Promise.all([
          AIService.generatePortalMetadata(imageUrl, artworkResult.data),
          AIService.generateARSuggestions(imageUrl, artworkResult.data)
        ]);
      }

      const completeResults = {
        artwork: artworkResult.success ? artworkResult.data : null,
        detection: detectionResult.success ? detectionResult.data : null,
        metadata: metadataResult?.success ? metadataResult.data : null,
        ar_suggestions: arResult?.success ? arResult.data : null
      };

      setResults(prev => ({
        ...prev,
        ...completeResults
      }));

      return completeResults;
      
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearResults = useCallback(() => {
    setResults({});
    setError(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    loading,
    error,
    results,
    analyzeImage,
    generateMetadata,
    detectArtwork,
    generateARSuggestions,
    analyzeImageComplete,
    clearResults,
    clearError
  };
}

