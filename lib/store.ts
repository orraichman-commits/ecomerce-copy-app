import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Project, AppSettings } from '@/types';
import { Lang } from '@/lib/i18n';

interface AppState {
  settings: AppSettings | null;
  projects: Project[];
  currentProject: Project | null;
  uiLang: Lang;
  setSettings: (settings: AppSettings) => void;
  clearSettings: () => void;
  saveProject: (project: Project) => void;
  setCurrentProject: (project: Project | null) => void;
  deleteProject: (id: string) => void;
  setUiLang: (lang: Lang) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      settings: null,
      projects: [],
      currentProject: null,
      uiLang: 'he',
      setSettings: (settings) => set({ settings }),
      clearSettings: () => set({ settings: null }),
      saveProject: (project) =>
        set((state) => {
          const existing = state.projects.findIndex((p) => p.id === project.id);
          if (existing >= 0) {
            const updated = [...state.projects];
            updated[existing] = project;
            return { projects: updated, currentProject: project };
          }
          return { projects: [project, ...state.projects], currentProject: project };
        }),
      setCurrentProject: (project) => set({ currentProject: project }),
      deleteProject: (id) =>
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== id),
          currentProject: state.currentProject?.id === id ? null : state.currentProject,
        })),
      setUiLang: (lang) => set({ uiLang: lang }),
    }),
    { name: 'ecommerce-copy-app' }
  )
);
