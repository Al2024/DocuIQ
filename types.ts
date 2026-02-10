
export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Project {
  id: string;
  name: string;
  projectNumber: string;
  namingConvention: string;
  numberingConvention: string;
  createdAt: string;
}

export interface DocumentRecord {
  id: string;
  projectId: string;
  docNumber: string;
  drawingNumber: string;
  revision: string;
  lastIssued: string;
  title: string;
  extractedText?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export enum AuthView {
  LOGIN,
  SIGNUP
}
