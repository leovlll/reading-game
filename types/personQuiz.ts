export interface PersonQuizItem {
  id: string;
  imageUrl: string;
  answer: string;
  explanation?: string;
}

export interface PersonQuizSet {
  id: string;
  name: string;
  items: PersonQuizItem[];
}

export type PersonQuizData = {
  sets: PersonQuizSet[];
};

