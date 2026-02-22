export enum Difficulty {
  Beginner = "初级",
  Intermediate = "中级",
  Advanced = "高级",
}

export enum GrammarPoint {
  NonFinite = "非谓语动词",
  RelativeClause = "定语从句",
  AdverbialClause = "状语从句",
  Conjunction = "连词",
  Tense = "时态",
  Pronoun = "代词",
}

export interface Option {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  sentence: string; // Use "____" for blanks
  options: Option[];
  correctId: string;
  difficulty: Difficulty;
  grammarPoint: GrammarPoint;
  explanation: {
    rule: string;
    example: string;
    commonMistake: string;
    link?: string;
  };
}

export interface UserAnswer {
  questionId: string;
  selectedId: string;
  isCorrect: boolean;
}
