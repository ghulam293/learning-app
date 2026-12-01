export type GradeTier = 'little' | 'junior' | 'scholar';

export type ExactGrade =
  | 'KG1'
  | 'KG2'
  | 'Grade 1'
  | 'Grade 2'
  | 'Grade 3'
  | 'Grade 4'
  | 'Grade 5'
  | 'Grade 6'
  | 'Grade 7'
  | 'Grade 8'
  | 'Grade 9';

export type TabId = 'watch' | 'skills' | 'play' | 'quiz' | 'journey';

export type SkillMode = 'listening' | 'reading' | 'speaking' | 'writing';

export interface WritingPrompt {
  id: string;
  tier: GradeTier;
  title: string;
  instruction: string;
  emoji: string;
  targetWords: string[];
  minWords: number;
  sampleAnswer: string;
  arabicHint: string;
}

export interface ListeningExercise {
  id: string;
  tier: GradeTier;
  audioScript: string;
  question: string;
  emoji: string;
  options: { id: string; label: string; emoji: string }[];
  correctId: string;
  tip: string;
}

export interface ReadingStory {
  id: string;
  tier: GradeTier;
  title: string;
  emoji: string;
  levelBadge: string;
  sentences: string[];
  keyWords: { word: string; meaning: string; arabicHint: string }[];
  question: string;
  options: { id: string; label: string }[];
  correctId: string;
}

export interface SpeakingPrompt {
  id: string;
  tier: GradeTier;
  targetText: string;
  phoneticGuide: string;
  emoji: string;
  arabicHint: string;
  tip: string;
}

export interface SpellingWord {
  id: string;
  tier: GradeTier;
  word: string;
  emoji: string;
  clue: string;
  arabicHint: string;
}

export type OutfitId = 'kuma' | 'explorer' | 'royal' | 'khareef' | 'scholar';

export type GameId = 'bubbles' | 'dhow' | 'phonics';

export interface VocabHighlight {
  word: string;
  meaning: string;
  emoji: string;
  arabicHint?: string;
}

export interface SubtitleCue {
  id: string;
  startSec: number;
  endSec: number;
  speaker: 'Salem' | 'Sara' | 'Narrator';
  text: string;
  scene: 'oasis' | 'souq' | 'harbour' | 'fort';
  highlights?: VocabHighlight[];
}

export interface InteractivePauseQuestion {
  triggerSec: number;
  prompt: string;
  audioPrompt: string;
  options: { id: string; label: string; emoji: string; isCorrect: boolean }[];
  celebrationText: string;
  hint: string;
}

export interface VideoLesson {
  id: string;
  tier: GradeTier;
  title: string;
  subtitle: string;
  durationSec: number;
  displayDuration: string;
  badge: string;
  thumbnailEmoji: string;
  accentColor: string;
  cues: SubtitleCue[];
  interactivePause: InteractivePauseQuestion;
  scholarNote?: {
    topic: string;
    passage: string;
    keyTakeaways: string[];
  };
}

export interface BubblePair {
  id: string;
  word: string;
  emoji: string;
  clue?: string;
  arabicHint?: string;
}

export interface SentencePuzzle {
  id: string;
  tier: GradeTier;
  prompt: string;
  emoji: string;
  words: string[]; // Correct order
  hint: string;
}

export interface PhonicsChallenge {
  id: string;
  tier: GradeTier;
  badgeLabel: string;
  letter: string;
  soundText: string;
  spokenPrompt: string;
  correctOption: { word: string; emoji: string };
  distractors: { word: string; emoji: string }[];
}

export interface FlashCardItem {
  id: string;
  word: string;
  emoji: string;
  meaning: string;
  example: string;
  arabicHint: string;
}

export interface QuizQuestion {
  id: string;
  tier: GradeTier;
  question: string;
  passage?: string;
  emoji: string;
  options: { id: string; label: string; emoji?: string }[];
  correctId: string;
  hint: string;
  explanation: string;
}

export interface OmanLandmark {
  id: string;
  name: string;
  arabicName: string;
  region: string;
  requiredStars: number;
  emoji: string;
  xPercent: number;
  yPercent: number;
  englishFact: string;
  vocabWord: { word: string; meaning: string; arabicHint?: string };
  color: string;
}

export interface MascotOutfit {
  id: OutfitId;
  name: string;
  description: string;
  requiredStars: number;
  badgeEmoji: string;
}
