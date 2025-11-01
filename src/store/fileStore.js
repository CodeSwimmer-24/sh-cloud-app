import { create } from 'zustand';
import api from '../services/api';

const useFileStore = create((set, get) => {
  console.log('FileStore: Creating store');
  return {
    // State
    files: [],
    folders: [],
    loading: false,
    error: null,

    // Actions
    setLoading: (loading) => set({ loading }),

    setError: (error) => set({ error }),

    clearError: () => set({ error: null }),

    // File operations
    fetchMyFiles: async () => {
      try {
        set({ loading: true, error: null });
        const response = await api.get('/files/my-files');
        set({ files: response.data.files || [], loading: false });
      } catch (error) {
        set({
          error: error.response?.data?.message || 'Failed to fetch files',
          loading: false
        });
      }
    },

    fetchAllFiles: async () => {
      try {
        set({ loading: true, error: null });
        const response = await api.get('/files/all-files');
        set({ files: response.data.files || [], loading: false });
      } catch (error) {
        set({
          error: error.response?.data?.message || 'Failed to fetch files',
          loading: false
        });
      }
    },

    fetchUserFiles: async (userId) => {
      try {
        set({ loading: true, error: null });
        const response = await api.get(`/files/user-files/${userId}`);
        set({ files: response.data.files || [], loading: false });
        return response.data;
      } catch (error) {
        set({
          error: error.response?.data?.message || 'Failed to fetch user files',
          loading: false
        });
        throw error;
      }
    },

    deleteFile: async (fileId) => {
      try {
        set({ loading: true, error: null });
        await api.delete(`/files/delete/${fileId}`);

        // Remove file from local state
        const { files } = get();
        set({
          files: files.filter(file => file.id !== fileId),
          loading: false
        });

        return { success: true };
      } catch (error) {
        set({
          error: error.response?.data?.message || 'Failed to delete file',
          loading: false
        });
        return { success: false, error: error.response?.data?.message };
      }
    },

    // Folder operations
    fetchMyFolders: async () => {
      try {
        set({ loading: true, error: null });
        const response = await api.get('/files/my-folders');
        set({ folders: response.data.folders || [], loading: false });
      } catch (error) {
        set({
          error: error.response?.data?.message || 'Failed to fetch folders',
          loading: false
        });
      }
    },

    fetchAllFolders: async () => {
      try {
        set({ loading: true, error: null });
        const response = await api.get('/files/all-folders');
        set({ folders: response.data.folders || [], loading: false });
      } catch (error) {
        set({
          error: error.response?.data?.message || 'Failed to fetch folders',
          loading: false
        });
      }
    },

    createFolder: async (folderName) => {
      try {
        set({ loading: true, error: null });
        const response = await api.post('/files/create-folder', { folderName });

        // Add folder to local state
        const { folders } = get();
        set({
          folders: [response.data.folder, ...folders],
          loading: false
        });

        return { success: true, folder: response.data.folder };
      } catch (error) {
        set({
          error: error.response?.data?.message || 'Failed to create folder',
          loading: false
        });
        return { success: false, error: error.response?.data?.message };
      }
    },

    // Clear all data
    clearData: () => set({ files: [], folders: [], error: null })
  };
});

export default useFileStore;
