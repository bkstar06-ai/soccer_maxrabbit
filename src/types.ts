export interface Skill {
  id: string;
  name: string;
  engName: string;
  category: "control" | "dribble" | "agility";
  difficulty: "초급" | "중급" | "고급";
  description: string;
  videoUrl: string; // fallback or royalty free loop
  coachingPoints: string[];
  targetReps: string;
  tips: string[];
  duration: number; // in seconds
}

export interface AnalysisReport {
  score: number;
  repetitionCount: number;
  tempoHz: number;
  rhythmAnalysis: string;
  positives: string[];
  corrections: string[];
  dynamicTips: string[];
  tacticalInsight: string;
}

export interface TrainingSession {
  id: string;
  skillId: string;
  skillName: string;
  date: string;
  score: number;
  repetitionCount: number;
  duration: number;
  tempoHz: number;
}
