export enum LearningMode {
  LEARN = 'learn',
  QUIZ = 'quiz',
  TEACH_BACK = 'teach_back'
}

export interface ContentItem {
  id: string;
  title: string;
  summary: string;
  sample_question: string;
}

export type VoiceName = 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Aoede' | 'Zephyr';

export interface MessageLog {
  id: string;
  sender: 'user' | 'drako';
  text?: string;
  timestamp: number;
}