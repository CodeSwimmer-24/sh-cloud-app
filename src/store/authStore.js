import { create } from 'zustand';
import api from '../services/api';

const useAuthStore = create((set, get) => {
  console.log('AuthStore: Creating store');
  return {
    // State
    user: null,
    loading: true,
    isAuthenticated: false,

    // Actions
    setUser: (user) => set({ user, isAuthenticated: !!user }),

    setLoading: (loading) => set({ loading }),

    login: async (username, password) => {
      try {
        set({ loading: true });
        const response = await api.post('/auth/login', { username, password });
        const { token, user } = response.data;

        // Store token in localStorage
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));

        set({
          user,
          isAuthenticated: true,
          loading: false
        });

        return { success: true };
      } catch (error) {
        set({ loading: false });
        return {
          success: false,
          message: error.response?.data?.message || 'Login failed'
        };
      }
    },

    logout: () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      set({
        user: null,
        isAuthenticated: false,
        loading: false
      });
    },

    checkAuth: async () => {
      try {
        set({ loading: true });
        const token = localStorage.getItem('token');

        if (!token) {
          set({ loading: false });
          return;
        }

        const response = await api.get('/auth/profile');
        set({
          user: response.data.user,
          isAuthenticated: true,
          loading: false
        });
      } catch (error) {
        console.error('Auth check failed:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        set({
          user: null,
          isAuthenticated: false,
          loading: false
        });
      }
    },

    isAdmin: () => {
      const { user } = get();
      return user?.role === 'admin';
    },

    // Initialize auth state from localStorage
    initializeAuth: () => {
      try {
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');

        if (token && userStr) {
          const user = JSON.parse(userStr);
          set({
            user,
            isAuthenticated: true,
            loading: false
          });
        } else {
          set({ loading: false });
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        set({
          user: null,
          isAuthenticated: false,
          loading: false
        });
      }
    }
  }
});

export default useAuthStore;