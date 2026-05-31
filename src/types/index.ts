// ============================================================
// HABITUS OS — Type Definitions
// ============================================================

// ---- Core Enums ----

export type Priority = 'critical' | 'high' | 'medium' | 'low';
export type Status = 'active' | 'paused' | 'completed' | 'dropped' | 'blocked';
export type GoalTimeframe = 'daily' | 'weekly' | 'monthly' | 'yearly';
export type MoodLevel = 1 | 2 | 3 | 4 | 5;
export type EnergyLevel = 1 | 2 | 3 | 4 | 5;
export type SessionType = 'deep_work' | 'pomodoro' | 'flow' | 'review';
export type Platform = 'youtube' | 'instagram' | 'facebook' | 'all';
export type LibraryType = 'book' | 'paper' | 'article' | 'video' | 'course' | 'resource';
export type HabitFrequency = 'daily' | 'weekly';
export type TaskCategory = 'study' | 'research' | 'content' | 'admin' | 'health' | 'personal';

// ---- Subjects ----

export const PHYSICS_SUBJECTS = [
  'Quantum Mechanics',
  'Solid State Physics',
  'Statistical Mechanics',
  'Nuclear Physics',
  'Electromagnetism',
  'DFT / CASTEP',
  'GRE Physics',
  'Research Paper Reading',
  'Manim / Animation',
  'Content Creation',
  'Mathematics',
  'Thermodynamics',
  'Other',
] as const;

export type PhysicsSubject = typeof PHYSICS_SUBJECTS[number];

// ---- Research Stages ----

export const RESEARCH_STAGES = [
  'literature_review',
  'structure_design',
  'geometry_optimization',
  'band_structure',
  'dos_analysis',
  'optical_properties',
  'phonon_calculation',
  'thermoelectric',
  'writing',
  'revision',
  'submitted',
  'published',
] as const;

export type ResearchStage = typeof RESEARCH_STAGES[number];

// ---- Content Stages ----

export const CONTENT_STAGES = [
  'idea',
  'outline',
  'script',
  'animation',
  'recording',
  'editing',
  'thumbnail',
  'scheduled',
  'published',
] as const;

export type ContentStage = typeof CONTENT_STAGES[number];

// ============================================================
// TASK
// ============================================================

export interface Task {
  id: string;
  title: string;
  description?: string;
  category: TaskCategory;
  priority: Priority;
  estimatedMinutes?: number;
  actualMinutes?: number;
  completed: boolean;
  completedAt?: string;
  date: string; // YYYY-MM-DD
  isTopPriority: boolean;
  isMustWin: boolean;
  linkedGoalId?: string;
  tags: string[];
  subject?: PhysicsSubject;
  notes?: string;
  createdAt: string;
}

// ============================================================
// HABIT
// ============================================================

export interface Habit {
  id: string;
  name: string;
  description?: string;
  identity: string; // "I am someone who..."
  category: TaskCategory;
  frequency: HabitFrequency;
  targetDays?: number[]; // 0-6, for weekly habits
  color: string;
  icon: string;
  completions: Record<string, boolean>; // date -> completed
  linkedGoalId?: string;
  createdAt: string;
  isArchived: boolean;
}

// ============================================================
// GOAL
// ============================================================

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
  dueDate?: string;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  timeframe: GoalTimeframe;
  category: TaskCategory;
  priority: Priority;
  importance: 1 | 2 | 3 | 4 | 5;
  urgency: 1 | 2 | 3 | 4 | 5;
  progress: number; // 0-100
  milestones: Milestone[];
  linkedHabitIds: string[];
  linkedTaskIds: string[];
  dueDate?: string;
  status: Status;
  subject?: PhysicsSubject;
  notes?: string;
  createdAt: string;
  completedAt?: string;
}

// ============================================================
// JOURNAL
// ============================================================

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  type: 'daily' | 'study';
  // Daily reflection
  mood?: MoodLevel;
  energy?: EnergyLevel;
  gratitude?: string[];
  wins?: string[];
  lessons?: string[];
  blockers?: string[];
  reflection?: string;
  tags?: string[];
  // Study reflection
  studyUnderstood?: string;
  studyConfused?: string;
  derivationsWorked?: string;
  derivationsNext?: string;
  contentIdea?: string;
  revisitTomorrow?: string;
  subject?: PhysicsSubject;
  createdAt: string;
  updatedAt: string;
}

// ============================================================
// STUDY SESSION
// ============================================================

export interface StudySession {
  id: string;
  date: string;
  subject: PhysicsSubject;
  topic: string;
  durationMinutes: number;
  type: SessionType;
  quality: 1 | 2 | 3 | 4 | 5;
  distractions: number;
  notes?: string;
  linkedGoalId?: string;
  createdAt: string;
}

// ============================================================
// CONCEPT NOTE
// ============================================================

export interface ConceptNote {
  id: string;
  date: string;
  subject: PhysicsSubject;
  topic: string;
  understood: string;
  confused?: string;
  derivationSteps?: string;
  contentIdea?: string;
  derivationNext?: string;
  tags: string[];
  linkedLibraryItemId?: string;
  linkedGoalId?: string;
  linkedContentProjectId?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================
// RESEARCH PROJECT
// ============================================================

export interface ResearchProject {
  id: string;
  title: string;
  material: string;
  description: string;
  currentStage: ResearchStage;
  completedStages: ResearchStage[];
  simulationNotes: string;
  blocker?: string;
  nextAction: string;
  targetJournal?: string;
  status: Status;
  priority: Priority;
  linkedPaperIds: string[];
  linkedGoalId?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

// ============================================================
// CONTENT PROJECT
// ============================================================

export interface ContentProject {
  id: string;
  title: string;
  concept: string;
  platform: Platform;
  currentStage: ContentStage;
  completedStages: ContentStage[];
  linkedConceptNoteId?: string;
  linkedLibraryItemId?: string;
  scriptNotes?: string;
  animationNotes?: string;
  targetDate?: string;
  publishedUrl?: string;
  views?: number;
  status: Status;
  priority: Priority;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

// ============================================================
// LIBRARY ITEM
// ============================================================

export interface LibraryItem {
  id: string;
  title: string;
  author?: string;
  type: LibraryType;
  url?: string;
  category: TaskCategory;
  subjects: PhysicsSubject[];
  estimatedMinutes?: number;
  progressMinutes?: number;
  notes?: string;
  rating?: 1 | 2 | 3 | 4 | 5;
  keyTakeaways?: string;
  status: 'planned' | 'in_progress' | 'completed' | 'dropped';
  linkedGoalId?: string;
  linkedHabitId?: string;
  tags: string[];
  addedAt: string;
  completedAt?: string;
}

// ============================================================
// FOCUS SESSION
// ============================================================

export interface FocusSession {
  id: string;
  date: string;
  subject?: PhysicsSubject;
  label: string;
  durationMinutes: number;
  type: SessionType;
  quality: 1 | 2 | 3 | 4 | 5;
  distractions: string[];
  linkedGoalId?: string;
  completed: boolean;
  createdAt: string;
}

// ============================================================
// WEEKLY REVIEW
// ============================================================

export interface WeeklyReview {
  id: string;
  weekStart: string; // Monday YYYY-MM-DD
  weekEnd: string;   // Sunday YYYY-MM-DD
  score: number; // 0-100
  taskCompletionRate: number;
  habitConsistency: number;
  focusHours: number;
  averageMood: number;
  wentWell: string[];
  failed: string[];
  wins: string[];
  lessons: string[];
  improvements: string[];
  nextActions: string[];
  // Research & Study section
  totalStudyMinutes: number;
  studyByTopic: Record<string, number>;
  conceptNotesWritten: number;
  contentProjectsAdvanced: string[];
  deeplyUnderstood: string;
  stillUnclear: string;
  researchProgressNote: string;
  libraryItemsCompleted: string[];
  createdAt: string;
}

// ============================================================
// USER SETTINGS / PROFILE
// ============================================================

export interface UserProfile {
  name: string;
  academicFocus: string;
  dailyStudyTargetMinutes: number;
  dailyDeepWorkTargetMinutes: number;
  preferredCategories: TaskCategory[];
  focusArea: 'study' | 'research' | 'content' | 'balanced';
  currentGoalSummary: string;
  onboardingComplete: boolean;
  timezone: string;
  theme: 'dark' | 'darker' | 'midnight';
  accentColor: 'violet' | 'cyan' | 'emerald';
  waterTargetGlasses: number;
  reminderEnabled: boolean;
  focusSoundEnabled: boolean;
  weekStartsOn: 0 | 1; // 0=Sunday, 1=Monday
  startedAt: string;
}

// ============================================================
// TODAY STATE
// ============================================================

export interface TodayState {
  date: string;
  mood?: MoodLevel;
  energy?: EnergyLevel;
  waterGlasses: number;
  gratitude: string[];
  deepWorkMinutes: number;
  focusSessionIds: string[];
}

// ============================================================
// APP STATE (Zustand)
// ============================================================

export interface AppState {
  // Data
  tasks: Task[];
  habits: Habit[];
  goals: Goal[];
  journalEntries: JournalEntry[];
  studySessions: StudySession[];
  conceptNotes: ConceptNote[];
  researchProjects: ResearchProject[];
  contentProjects: ContentProject[];
  libraryItems: LibraryItem[];
  focusSessions: FocusSession[];
  weeklyReviews: WeeklyReview[];
  todayState: TodayState;
  profile: UserProfile;

  // UI State
  currentPage: string;
  isOnboarding: boolean;
  activeFocusSession: Partial<FocusSession> | null;
  sidebarCollapsed: boolean;
}
