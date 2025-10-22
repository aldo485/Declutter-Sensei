export enum Author {
  USER = 'user',
  MODEL = 'model',
}

export interface ChatMessage {
  author: Author;
  text: string;
}
