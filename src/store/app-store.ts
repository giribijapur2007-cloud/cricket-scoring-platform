import { create } from 'zustand';
import type { User, NavItem } from '@/lib/types';

interface AppState {
  // Navigation
  currentView: NavItem;
  setCurrentView: (view: NavItem) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  
  // Auth
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  
  // Selected items
  selectedMatchId: string | null;
  setSelectedMatchId: (id: string | null) => void;
  selectedTeamId: string | null;
  setSelectedTeamId: (id: string | null) => void;
  selectedPlayerId: string | null;
  setSelectedPlayerId: (id: string | null) => void;
  selectedTournamentId: string | null;
  setSelectedTournamentId: (id: string | null) => void;
  
  // UI state
  isScoringMode: boolean;
  setIsScoringMode: (mode: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentView: 'landing',
  setCurrentView: (view) => set({ currentView: view, sidebarOpen: false }),
  sidebarOpen: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  
  user: null,
  token: null,
  isAuthenticated: false,
  login: (user, token) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('cricboard_token', token);
      localStorage.setItem('cricboard_user', JSON.stringify(user));
    }
    set({ user, token, isAuthenticated: true });
  },
  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('cricboard_token');
      localStorage.removeItem('cricboard_user');
    }
    set({ user: null, token: null, isAuthenticated: false, currentView: 'landing' });
  },
  
  selectedMatchId: null,
  setSelectedMatchId: (id) => set({ selectedMatchId: id }),
  selectedTeamId: null,
  setSelectedTeamId: (id) => set({ selectedTeamId: id }),
  selectedPlayerId: null,
  setSelectedPlayerId: (id) => set({ selectedPlayerId: id }),
  selectedTournamentId: null,
  setSelectedTournamentId: (id) => set({ selectedTournamentId: id }),
  
  isScoringMode: false,
  setIsScoringMode: (mode) => set({ isScoringMode: mode }),
}));