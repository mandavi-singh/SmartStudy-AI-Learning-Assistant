
export interface UploadedFile {
  name: string;
  type: string;
  data: string; // Base64
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number; // Index of the correct option
  explanation: string;
}

export interface MindMapNode {
  name: string;
  children?: MindMapNode[];
}

export interface StudyPlanItem {
  day: string;
  topic: string;
  activities: string[];
  duration: string;
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface Slide {
  title: string;
  bullets: string[];
  speakerNotes: string;
}

export interface InfographicNode {
  label: string;
  children?: string[]; // Level 3 are just text strings for compactness
}

export interface InfographicBranch {
  label: string;
  color: string; // Hex code suggestion
  icon: string; // Icon name hint
  children?: InfographicNode[];
}

export interface InfographicData {
  centralTopic: string;
  branches: InfographicBranch[];
  visualStyle: string;
}

export interface GeneratedContent {
  summary: string; // Short summary for media generation context
  notes: string;
  mindMap: MindMapNode;
  quiz: QuizQuestion[];
  studyPlan: StudyPlanItem[];
  flashcards: Flashcard[];
  slides: Slide[];
  report: string;
}

export type ProcessingStatus = 'idle' | 'uploading' | 'analyzing' | 'complete' | 'error';

export type TabView = 'upload' | 'notes' | 'mindmap' | 'quiz' | 'plan' | 'flashcards' | 'slides' | 'infographic' | 'media' | 'report';

export type Language = 'English' | 'Spanish' | 'French' | 'German' | 'Chinese' | 'Japanese' | 'Portuguese' | 'Hindi' | 'Arabic';
