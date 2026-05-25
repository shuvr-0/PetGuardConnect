import { create } from 'zustand';
import api from '../api/axios';

const usePetStore = create((set) => ({
  publicPets: [],
  isLoading: false,
  
  fetchPublicPets: async () => {
    set({ isLoading: true });
    try {
      const response = await api.get('/reports/adopted');
      set({ publicPets: response.data, isLoading: false });
    } catch (error) {
      console.error('Failed to fetch public pets', error);
      set({ isLoading: false });
    }
  }
}));

export default usePetStore;
