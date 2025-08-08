import { useState } from 'react';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../services/firebase';
import { useAuth } from '../contexts/AuthContext';

export function useImageUpload() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();

  const uploadImage = async (file, folder = 'portals') => {
    if (!currentUser) {
      throw new Error('Usuário não autenticado');
    }

    if (!file) {
      throw new Error('Nenhum arquivo selecionado');
    }

    // Validar tipo de arquivo
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      throw new Error('Tipo de arquivo não suportado. Use JPEG, PNG ou WebP.');
    }

    // Validar tamanho (máximo 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      throw new Error('Arquivo muito grande. Tamanho máximo: 10MB.');
    }

    setUploading(true);
    setProgress(0);
    setError(null);

    try {
      // Gerar nome único para o arquivo
      const timestamp = Date.now();
      const fileName = `${timestamp}_${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`;
      const filePath = `${folder}/${currentUser.uid}/${fileName}`;
      
      // Criar referência no Storage
      const storageRef = ref(storage, filePath);
      
      // Configurar upload
      const uploadTask = uploadBytesResumable(storageRef, file);

      return new Promise((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          (snapshot) => {
            // Atualizar progresso
            const progressPercent = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setProgress(progressPercent);
          },
          (error) => {
            // Erro no upload
            setError(error.message);
            setUploading(false);
            reject(error);
          },
          async () => {
            // Upload concluído
            try {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              setUploading(false);
              setProgress(100);
              
              resolve({
                url: downloadURL,
                path: filePath,
                name: fileName,
                size: file.size,
                type: file.type
              });
            } catch (error) {
              setError(error.message);
              setUploading(false);
              reject(error);
            }
          }
        );
      });
    } catch (error) {
      setError(error.message);
      setUploading(false);
      throw error;
    }
  };

  const deleteImage = async (imagePath) => {
    try {
      const imageRef = ref(storage, imagePath);
      await deleteObject(imageRef);
      return true;
    } catch (error) {
      console.error('Erro ao deletar imagem:', error);
      throw error;
    }
  };

  const uploadMultipleImages = async (files, folder = 'portals') => {
    const results = [];
    const errors = [];

    for (let i = 0; i < files.length; i++) {
      try {
        const result = await uploadImage(files[i], folder);
        results.push(result);
      } catch (error) {
        errors.push({ file: files[i].name, error: error.message });
      }
    }

    return { results, errors };
  };

  const resetState = () => {
    setUploading(false);
    setProgress(0);
    setError(null);
  };

  return {
    uploadImage,
    deleteImage,
    uploadMultipleImages,
    uploading,
    progress,
    error,
    resetState
  };
}

