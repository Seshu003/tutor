export interface CodeIssue {
  line: number;
  message: string;
  severity: 'critical' | 'warning' | 'info';
  suggestion?: string;
}

export interface AnalysisResult {
  qualityScore: number;
  summary: string;
  issues: CodeIssue[];
  correctedCode?: string;
  bestPractices?: string[];
}

export interface File {
  id: string;
  name: string;
  language: 'typescript' | 'javascript' | 'python' | 'css' | 'html' | 'json';
  content: string;
}

export interface EditorState {
  activeFileId: string;
  files: File[];
  isAnalyzing: boolean;
  analysis: Record<string, AnalysisResult | null>; // Map fileId to analysis result
}
