export interface Question {
  id: number;
  question_text: string;
  options: string[];
  correct_answer: 'A' | 'B' | 'C' | 'D';
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  explanation: string;
  created_at: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}
