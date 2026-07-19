import { create } from 'zustand';

const useUserStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user-chat')) || null,
  setUser: (user) => {
    if (user) {
      localStorage.setItem('user-chat', JSON.stringify(user));
    } else {
      localStorage.removeItem('user-chat');
    }
    set({ user });
  },
  logout: () => {
    localStorage.removeItem('user-chat');
    set({ user: null });
  },
}));

export default useUserStore;
