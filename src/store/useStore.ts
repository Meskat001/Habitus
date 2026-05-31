import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { format } from 'date-fns';
import type {
  AppState, Task, Habit, Goal, JournalEntry, StudySession,
  ConceptNote, ResearchProject, ContentProject, LibraryItem,
  FocusSession, WeeklyReview, UserProfile, TodayState,
  ResearchStage, ContentStage, MoodLevel
} from '../types';

// ---- Default Profile ----
const defaultProfile: UserProfile = {
  name: '',
  academicFocus: 'Computational Materials Science & Physics',
  dailyStudyTargetMinutes: 180,
  dailyDeepWorkTargetMinutes: 240,
  preferredCategories: ['study', 'research', 'content'],
  focusArea: 'balanced',
  currentGoalSummary: '',
  onboardingComplete: false,
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  theme: 'dark',
  accentColor: 'violet',
  waterTargetGlasses: 8,
  reminderEnabled: false,
  focusSoundEnabled: false,
  weekStartsOn: 1,
  startedAt: new Date().toISOString(),
};

const todayStr = () => format(new Date(), 'yyyy-MM-dd');

const defaultTodayState = (): TodayState => ({
  date: todayStr(),
  waterGlasses: 0,
  gratitude: [],
  deepWorkMinutes: 0,
  focusSessionIds: [],
});

// ---- Seed Data ----

const seedHabits: Habit[] = [
  {
    id: 'h1', name: 'Morning Study Block', description: 'Deep physics study session', identity: 'I am a dedicated physicist who studies every morning',
    category: 'study', frequency: 'daily', color: '#7c3aed', icon: '⚛️',
    completions: {}, linkedGoalId: undefined, createdAt: new Date().toISOString(), isArchived: false,
  },
  {
    id: 'h2', name: 'Research Session', description: 'CASTEP / DFT simulation work', identity: 'I am a computational researcher who makes daily progress',
    category: 'research', frequency: 'daily', color: '#06b6d4', icon: '🔬',
    completions: {}, linkedGoalId: undefined, createdAt: new Date().toISOString(), isArchived: false,
  },
  {
    id: 'h3', name: 'Read a Paper / Article', description: 'Stay current with literature', identity: 'I am a researcher who reads papers regularly',
    category: 'study', frequency: 'daily', color: '#10b981', icon: '📄',
    completions: {}, linkedGoalId: undefined, createdAt: new Date().toISOString(), isArchived: false,
  },
  {
    id: 'h4', name: 'Concept Note', description: 'Capture what I learned today', identity: 'I am a learner who reflects on and captures knowledge',
    category: 'study', frequency: 'daily', color: '#f59e0b', icon: '📝',
    completions: {}, linkedGoalId: undefined, createdAt: new Date().toISOString(), isArchived: false,
  },
  {
    id: 'h5', name: 'GRE Physics Practice', description: '30 min GRE problem set', identity: 'I am preparing for GRE Physics with daily discipline',
    category: 'study', frequency: 'daily', color: '#f43f5e', icon: '📐',
    completions: {}, linkedGoalId: undefined, createdAt: new Date().toISOString(), isArchived: false,
  },
  {
    id: 'h6', name: 'Content Idea / Script', description: 'Work on Manim / educational content', identity: 'I am a physics educator who creates content regularly',
    category: 'content', frequency: 'weekly', targetDays: [1, 3, 5], color: '#8b5cf6', icon: '🎬',
    completions: {}, linkedGoalId: undefined, createdAt: new Date().toISOString(), isArchived: false,
  },
  {
    id: 'h7', name: 'Journal / Reflection', description: 'Daily reflection and planning', identity: 'I am someone who reflects and grows every day',
    category: 'personal', frequency: 'daily', color: '#0ea5e9', icon: '🪞',
    completions: {}, linkedGoalId: undefined, createdAt: new Date().toISOString(), isArchived: false,
  },
  {
    id: 'h8', name: 'Exercise', description: '30 min physical activity', identity: 'I am someone who keeps their body strong for long research career',
    category: 'health', frequency: 'daily', color: '#22c55e', icon: '🏃',
    completions: {}, linkedGoalId: undefined, createdAt: new Date().toISOString(), isArchived: false,
  },
];

const seedGoals: Goal[] = [
  {
    id: 'g1', title: 'Complete Double Perovskite DFT Study', description: 'Full computational study of double perovskite materials using CASTEP',
    timeframe: 'yearly', category: 'research', priority: 'critical', importance: 5, urgency: 4, progress: 35,
    milestones: [
      { id: 'm1', title: 'Literature Review Complete', completed: true, dueDate: '2025-02-01' },
      { id: 'm2', title: 'Structure Optimization Done', completed: true, dueDate: '2025-03-01' },
      { id: 'm3', title: 'Band Structure Analysis', completed: false, dueDate: '2025-05-01' },
      { id: 'm4', title: 'DOS & Optical Properties', completed: false, dueDate: '2025-07-01' },
      { id: 'm5', title: 'Paper Submission', completed: false, dueDate: '2025-10-01' },
    ],
    linkedHabitIds: ['h2'], linkedTaskIds: [], dueDate: '2025-12-31', status: 'active',
    subject: 'DFT / CASTEP', notes: 'Focus on Ba2MgWO6 and related compounds', createdAt: new Date().toISOString(),
  },
  {
    id: 'g2', title: 'Master Quantum Mechanics (Graduate Level)', description: 'Deep mastery of QM for research and GRE',
    timeframe: 'yearly', category: 'study', priority: 'high', importance: 5, urgency: 3, progress: 52,
    milestones: [
      { id: 'm6', title: 'Postulates & Wave Mechanics', completed: true },
      { id: 'm7', title: 'Harmonic Oscillator & Angular Momentum', completed: true },
      { id: 'm8', title: 'Perturbation Theory', completed: false },
      { id: 'm9', title: 'Scattering Theory', completed: false },
    ],
    linkedHabitIds: ['h1', 'h5'], linkedTaskIds: [], dueDate: '2025-12-31', status: 'active',
    subject: 'Quantum Mechanics', createdAt: new Date().toISOString(),
  },
  {
    id: 'g3', title: 'Launch Physics YouTube Channel', description: 'Create and publish 10 Manim-based physics explainer videos',
    timeframe: 'yearly', category: 'content', priority: 'high', importance: 4, urgency: 3, progress: 20,
    milestones: [
      { id: 'm10', title: 'Channel Setup', completed: true },
      { id: 'm11', title: 'First Video Published', completed: false },
      { id: 'm12', title: '5 Videos Published', completed: false },
      { id: 'm13', title: '10 Videos Published', completed: false },
    ],
    linkedHabitIds: ['h6'], linkedTaskIds: [], dueDate: '2025-12-31', status: 'active',
    subject: 'Content Creation', createdAt: new Date().toISOString(),
  },
  {
    id: 'g4', title: 'Ace GRE Physics', description: 'Score 900+ on GRE Physics subject test',
    timeframe: 'monthly', category: 'study', priority: 'high', importance: 5, urgency: 5, progress: 40,
    milestones: [
      { id: 'm14', title: 'Diagnostic Test', completed: true },
      { id: 'm15', title: 'Classical Mechanics Mastery', completed: true },
      { id: 'm16', title: 'QM & Modern Physics', completed: false },
      { id: 'm17', title: 'Full Practice Exam', completed: false },
    ],
    linkedHabitIds: ['h5'], linkedTaskIds: [], dueDate: '2025-09-01', status: 'active',
    subject: 'GRE Physics', createdAt: new Date().toISOString(),
  },
];

const seedResearchProjects: ResearchProject[] = [
  {
    id: 'rp1', title: 'Ba₂MgWO₆ Double Perovskite — Electronic Structure Study',
    material: 'Ba₂MgWO₆', description: 'DFT study of electronic, optical, and thermoelectric properties using CASTEP with GGA+U functional',
    currentStage: 'band_structure', completedStages: ['literature_review', 'structure_design', 'geometry_optimization'],
    simulationNotes: 'Using 6x6x6 k-point mesh. Cutoff energy converged at 500 eV. PBE functional. Need to test HSE06 for accurate bandgap.',
    blocker: 'HSE06 calculation very expensive — need HPC allocation',
    nextAction: 'Run DOS calculation with current GGA results, start optical properties',
    targetJournal: 'Journal of Physics: Condensed Matter', status: 'active', priority: 'critical',
    linkedPaperIds: [], linkedGoalId: 'g1', tags: ['DFT', 'CASTEP', 'double perovskite', 'GGA+U'],
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'rp2', title: 'Sr₂FeMoO₆ — Thermoelectric Properties',
    material: 'Sr₂FeMoO₆', description: 'Phonon and thermoelectric analysis of Sr₂FeMoO₆ using CASTEP DFPT',
    currentStage: 'geometry_optimization', completedStages: ['literature_review', 'structure_design'],
    simulationNotes: 'Starting from experimental crystal structure (ICSD). Need to optimize with fine grid.',
    nextAction: 'Complete geometry optimization and start phonon calculation',
    targetJournal: 'Physical Review B', status: 'active', priority: 'high',
    linkedPaperIds: [], linkedGoalId: 'g1', tags: ['DFT', 'CASTEP', 'phonon', 'thermoelectric'],
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
];

const seedContentProjects: ContentProject[] = [
  {
    id: 'cp1', title: 'What is a Bloch Function? — Intuitive Explanation',
    concept: 'Bloch theorem and periodic potentials in solid state physics',
    platform: 'youtube', currentStage: 'script', completedStages: ['idea', 'outline'],
    scriptNotes: 'Start with free electron model → add periodic potential → Bloch theorem → band structure implication',
    animationNotes: 'Show 1D periodic potential animation, wave function modulation',
    targetDate: '2025-03-15', status: 'active', priority: 'high',
    tags: ['solid state', 'bloch', 'band structure', 'quantum mechanics'],
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'cp2', title: 'The Uncertainty Principle — Deep Dive',
    concept: 'Heisenberg uncertainty principle derivation and physical meaning',
    platform: 'youtube', currentStage: 'idea', completedStages: [],
    scriptNotes: 'Cover Robertson uncertainty relation, minimum uncertainty states, physical intuition',
    status: 'active', priority: 'medium',
    tags: ['quantum mechanics', 'uncertainty principle'],
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
];

const seedLibraryItems: LibraryItem[] = [
  {
    id: 'lib1', title: 'Principles of Quantum Mechanics', author: 'R. Shankar', type: 'book',
    category: 'study', subjects: ['Quantum Mechanics'], estimatedMinutes: 3600, progressMinutes: 1800,
    rating: 5, status: 'in_progress', tags: ['QM', 'graduate', 'textbook'],
    notes: 'Primary QM textbook. Currently on Chapter 12 - Perturbation Theory',
    keyTakeaways: 'Rigorous Dirac notation from the start. Best formal treatment of QM.',
    addedAt: new Date().toISOString(),
  },
  {
    id: 'lib2', title: 'Introduction to Solid State Physics', author: 'C. Kittel', type: 'book',
    category: 'study', subjects: ['Solid State Physics'], estimatedMinutes: 2400, progressMinutes: 720,
    rating: 4, status: 'in_progress', tags: ['solid state', 'textbook'],
    addedAt: new Date().toISOString(),
  },
  {
    id: 'lib3', title: 'Electronic Structure: Basic Theory and Practical Methods', author: 'Richard Martin', type: 'book',
    category: 'research', subjects: ['DFT / CASTEP', 'Solid State Physics'], estimatedMinutes: 2800, progressMinutes: 600,
    rating: 5, status: 'in_progress', tags: ['DFT', 'electronic structure', 'CASTEP'],
    keyTakeaways: 'Best comprehensive DFT reference. Essential for research.',
    addedAt: new Date().toISOString(),
  },
  {
    id: 'lib4', title: 'GRE Physics REA Practice', author: 'REA Staff', type: 'book',
    category: 'study', subjects: ['GRE Physics'], estimatedMinutes: 1800, progressMinutes: 900,
    rating: 4, status: 'in_progress', tags: ['GRE', 'practice'], addedAt: new Date().toISOString(),
  },
  {
    id: 'lib5', title: 'Density Functional Theory: A Practical Introduction', author: 'Sholl & Steckel', type: 'book',
    category: 'research', subjects: ['DFT / CASTEP'], estimatedMinutes: 1200, progressMinutes: 1200,
    rating: 5, status: 'completed', tags: ['DFT', 'beginner-friendly'],
    keyTakeaways: 'Best introductory DFT book. Clear explanations of k-points, cutoff, functionals.',
    addedAt: new Date().toISOString(), completedAt: new Date().toISOString(),
  },
];

// ---- Actions interface ----

interface Actions {
  // Navigation
  setPage: (page: string) => void;
  setSidebarCollapsed: (v: boolean) => void;

  // Onboarding
  completeOnboarding: (profile: Partial<UserProfile>) => void;

  // Profile
  updateProfile: (profile: Partial<UserProfile>) => void;

  // Tasks
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;

  // Habits
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'completions'>) => void;
  toggleHabit: (id: string, date: string) => void;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;

  // Goals
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt'>) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;

  // Journal
  saveJournalEntry: (entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateJournalEntry: (id: string, updates: Partial<JournalEntry>) => void;

  // Study Sessions
  addStudySession: (session: Omit<StudySession, 'id' | 'createdAt'>) => void;
  deleteStudySession: (id: string) => void;

  // Concept Notes
  addConceptNote: (note: Omit<ConceptNote, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateConceptNote: (id: string, updates: Partial<ConceptNote>) => void;
  deleteConceptNote: (id: string) => void;

  // Research Projects
  addResearchProject: (project: Omit<ResearchProject, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateResearchProject: (id: string, updates: Partial<ResearchProject>) => void;
  advanceResearchStage: (id: string, stage: ResearchStage) => void;
  deleteResearchProject: (id: string) => void;

  // Content Projects
  addContentProject: (project: Omit<ContentProject, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateContentProject: (id: string, updates: Partial<ContentProject>) => void;
  advanceContentStage: (id: string, stage: ContentStage) => void;
  deleteContentProject: (id: string) => void;

  // Library
  addLibraryItem: (item: Omit<LibraryItem, 'id' | 'addedAt'>) => void;
  updateLibraryItem: (id: string, updates: Partial<LibraryItem>) => void;
  deleteLibraryItem: (id: string) => void;

  // Focus Sessions
  addFocusSession: (session: Omit<FocusSession, 'id' | 'createdAt'>) => void;
  setActiveFocusSession: (session: Partial<FocusSession> | null) => void;

  // Weekly Review
  saveWeeklyReview: (review: Omit<WeeklyReview, 'id' | 'createdAt'>) => void;

  // Today State
  updateTodayState: (updates: Partial<TodayState>) => void;
  setMood: (mood: MoodLevel) => void;
  addWater: () => void;
  removeWater: () => void;
  addGratitude: (text: string) => void;

  // Data
  exportData: () => string;
  importData: (json: string) => void;
  resetData: () => void;
}

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

export const useStore = create<AppState & Actions>()(
  persist(
    (set, get) => ({
      // ---- Initial State ----
      tasks: [],
      habits: seedHabits,
      goals: seedGoals,
      journalEntries: [],
      studySessions: [],
      conceptNotes: [],
      researchProjects: seedResearchProjects,
      contentProjects: seedContentProjects,
      libraryItems: seedLibraryItems,
      focusSessions: [],
      weeklyReviews: [],
      todayState: defaultTodayState(),
      profile: defaultProfile,
      currentPage: 'today',
      isOnboarding: true,
      activeFocusSession: null,
      sidebarCollapsed: false,

      // ---- Actions ----
      setPage: (page) => set({ currentPage: page }),
      setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),

      completeOnboarding: (profile) => set((s) => ({
        profile: { ...s.profile, ...profile, onboardingComplete: true },
        isOnboarding: false,
      })),

      updateProfile: (profile) => set((s) => ({ profile: { ...s.profile, ...profile } })),

      addTask: (task) => set((s) => ({
        tasks: [{ ...task, id: uid(), createdAt: new Date().toISOString() }, ...s.tasks],
      })),
      updateTask: (id, updates) => set((s) => ({
        tasks: s.tasks.map(t => t.id === id ? { ...t, ...updates } : t),
      })),
      toggleTask: (id) => set((s) => ({
        tasks: s.tasks.map(t => t.id === id ? {
          ...t,
          completed: !t.completed,
          completedAt: !t.completed ? new Date().toISOString() : undefined,
        } : t),
      })),
      deleteTask: (id) => set((s) => ({ tasks: s.tasks.filter(t => t.id !== id) })),

      addHabit: (habit) => set((s) => ({
        habits: [...s.habits, { ...habit, id: uid(), createdAt: new Date().toISOString(), completions: {} }],
      })),
      toggleHabit: (id, date) => set((s) => ({
        habits: s.habits.map(h => h.id === id ? {
          ...h, completions: { ...h.completions, [date]: !h.completions[date] }
        } : h),
      })),
      updateHabit: (id, updates) => set((s) => ({
        habits: s.habits.map(h => h.id === id ? { ...h, ...updates } : h),
      })),
      deleteHabit: (id) => set((s) => ({ habits: s.habits.filter(h => h.id !== id) })),

      addGoal: (goal) => set((s) => ({
        goals: [{ ...goal, id: uid(), createdAt: new Date().toISOString() }, ...s.goals],
      })),
      updateGoal: (id, updates) => set((s) => ({
        goals: s.goals.map(g => g.id === id ? { ...g, ...updates } : g),
      })),
      deleteGoal: (id) => set((s) => ({ goals: s.goals.filter(g => g.id !== id) })),

      saveJournalEntry: (entry) => {
        const existing = get().journalEntries.find(j => j.date === entry.date && j.type === entry.type);
        if (existing) {
          set((s) => ({
            journalEntries: s.journalEntries.map(j =>
              j.id === existing.id ? { ...j, ...entry, updatedAt: new Date().toISOString() } : j
            ),
          }));
        } else {
          set((s) => ({
            journalEntries: [{
              ...entry, id: uid(),
              createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
            }, ...s.journalEntries],
          }));
        }
      },
      updateJournalEntry: (id, updates) => set((s) => ({
        journalEntries: s.journalEntries.map(j =>
          j.id === id ? { ...j, ...updates, updatedAt: new Date().toISOString() } : j
        ),
      })),

      addStudySession: (session) => set((s) => ({
        studySessions: [{ ...session, id: uid(), createdAt: new Date().toISOString() }, ...s.studySessions],
      })),
      deleteStudySession: (id) => set((s) => ({ studySessions: s.studySessions.filter(ss => ss.id !== id) })),

      addConceptNote: (note) => set((s) => ({
        conceptNotes: [{
          ...note, id: uid(),
          createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
        }, ...s.conceptNotes],
      })),
      updateConceptNote: (id, updates) => set((s) => ({
        conceptNotes: s.conceptNotes.map(n =>
          n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
        ),
      })),
      deleteConceptNote: (id) => set((s) => ({ conceptNotes: s.conceptNotes.filter(n => n.id !== id) })),

      addResearchProject: (project) => set((s) => ({
        researchProjects: [{
          ...project, id: uid(),
          createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
        }, ...s.researchProjects],
      })),
      updateResearchProject: (id, updates) => set((s) => ({
        researchProjects: s.researchProjects.map(p =>
          p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
        ),
      })),
      advanceResearchStage: (id, stage) => set((s) => ({
        researchProjects: s.researchProjects.map(p =>
          p.id === id ? {
            ...p,
            currentStage: stage,
            completedStages: [...new Set([...p.completedStages, p.currentStage])],
            updatedAt: new Date().toISOString(),
          } : p
        ),
      })),
      deleteResearchProject: (id) => set((s) => ({
        researchProjects: s.researchProjects.filter(p => p.id !== id),
      })),

      addContentProject: (project) => set((s) => ({
        contentProjects: [{
          ...project, id: uid(),
          createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
        }, ...s.contentProjects],
      })),
      updateContentProject: (id, updates) => set((s) => ({
        contentProjects: s.contentProjects.map(p =>
          p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
        ),
      })),
      advanceContentStage: (id, stage) => set((s) => ({
        contentProjects: s.contentProjects.map(p =>
          p.id === id ? {
            ...p,
            currentStage: stage,
            completedStages: [...new Set([...p.completedStages, p.currentStage])],
            updatedAt: new Date().toISOString(),
          } : p
        ),
      })),
      deleteContentProject: (id) => set((s) => ({
        contentProjects: s.contentProjects.filter(p => p.id !== id),
      })),

      addLibraryItem: (item) => set((s) => ({
        libraryItems: [{ ...item, id: uid(), addedAt: new Date().toISOString() }, ...s.libraryItems],
      })),
      updateLibraryItem: (id, updates) => set((s) => ({
        libraryItems: s.libraryItems.map(l => l.id === id ? { ...l, ...updates } : l),
      })),
      deleteLibraryItem: (id) => set((s) => ({ libraryItems: s.libraryItems.filter(l => l.id !== id) })),

      addFocusSession: (session) => set((s) => ({
        focusSessions: [{ ...session, id: uid(), createdAt: new Date().toISOString() }, ...s.focusSessions],
      })),
      setActiveFocusSession: (session) => set({ activeFocusSession: session }),

      saveWeeklyReview: (review) => set((s) => ({
        weeklyReviews: [{
          ...review, id: uid(), createdAt: new Date().toISOString(),
        }, ...s.weeklyReviews.filter(w => w.weekStart !== review.weekStart)],
      })),

      updateTodayState: (updates) => set((s) => ({
        todayState: { ...s.todayState, ...updates, date: todayStr() },
      })),
      setMood: (mood) => set((s) => ({
        todayState: { ...s.todayState, mood, date: todayStr() },
      })),
      addWater: () => set((s) => ({
        todayState: { ...s.todayState, waterGlasses: Math.min(s.todayState.waterGlasses + 1, 12) },
      })),
      removeWater: () => set((s) => ({
        todayState: { ...s.todayState, waterGlasses: Math.max(s.todayState.waterGlasses - 1, 0) },
      })),
      addGratitude: (text) => set((s) => ({
        todayState: { ...s.todayState, gratitude: [...(s.todayState.gratitude || []), text] },
      })),

      exportData: () => {
        const state = get();
        const data = {
          tasks: state.tasks,
          habits: state.habits,
          goals: state.goals,
          journalEntries: state.journalEntries,
          studySessions: state.studySessions,
          conceptNotes: state.conceptNotes,
          researchProjects: state.researchProjects,
          contentProjects: state.contentProjects,
          libraryItems: state.libraryItems,
          focusSessions: state.focusSessions,
          weeklyReviews: state.weeklyReviews,
          profile: state.profile,
        };
        return JSON.stringify(data, null, 2);
      },
      importData: (json) => {
        try {
          const data = JSON.parse(json);
          set((s) => ({ ...s, ...data }));
        } catch (e) {
          console.error('Import failed', e);
        }
      },
      resetData: () => set({
        tasks: [], habits: seedHabits, goals: seedGoals,
        journalEntries: [], studySessions: [], conceptNotes: [],
        researchProjects: seedResearchProjects, contentProjects: seedContentProjects,
        libraryItems: seedLibraryItems, focusSessions: [], weeklyReviews: [],
        todayState: defaultTodayState(), profile: defaultProfile,
        isOnboarding: true,
      }),
    }),
    {
      name: 'habitus-os-v1',
      partialize: (state) => ({
        tasks: state.tasks,
        habits: state.habits,
        goals: state.goals,
        journalEntries: state.journalEntries,
        studySessions: state.studySessions,
        conceptNotes: state.conceptNotes,
        researchProjects: state.researchProjects,
        contentProjects: state.contentProjects,
        libraryItems: state.libraryItems,
        focusSessions: state.focusSessions,
        weeklyReviews: state.weeklyReviews,
        todayState: state.todayState,
        profile: state.profile,
        isOnboarding: state.isOnboarding,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    }
  )
);
