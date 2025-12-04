export interface AnalysisResult {
  currentWork: string;
  bio: string;
  sources?: {
    title: string;
    uri: string;
  }[];
}

export enum InputMode {
  URL = 'URL',
  IMAGE = 'IMAGE'
}

export interface LoadingState {
  isLoading: boolean;
  message: string;
}