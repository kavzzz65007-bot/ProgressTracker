import type { DataStatus, ResumeData, UserId } from '../../types';
import { CONNECTION_UNAVAILABLE_MESSAGE } from '../integrationStatus';

export interface ResumeValidationResult {
  valid: boolean;
  fileType: 'PDF' | 'DOCX' | null;
  errors: string[];
  warnings: string[];
}

export interface IResumeAdapter {
  getAiConnectionStatus(): DataStatus;
  validateResumeFile(file: File): ResumeValidationResult;
  requestAiAnalysis(userId: UserId, resume: ResumeData): Promise<never>;
}

const MAX_RESUME_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const phase1ResumeAdapter: IResumeAdapter = {
  getAiConnectionStatus(): DataStatus {
    return 'NOT CONNECTED';
  },

  validateResumeFile(file: File): ResumeValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const lowerName = file.name.toLowerCase();

    let detectedType: 'PDF' | 'DOCX' | null = null;
    if (lowerName.endsWith('.pdf') || file.type === 'application/pdf') {
      detectedType = 'PDF';
    } else if (
      lowerName.endsWith('.docx') ||
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      detectedType = 'DOCX';
    } else {
      errors.push('Unsupported file format. Please upload a .pdf or .docx resume file.');
    }

    if (file.size === 0) {
      errors.push('The selected file appears to be empty (0 bytes).');
    } else if (file.size > MAX_RESUME_SIZE_BYTES) {
      errors.push('File size exceeds the 10 MB Phase 1 limit.');
    } else if (file.size < 5 * 1024) {
      warnings.push('File size is very small (< 5 KB). Verify it contains complete resume content.');
    }

    if (file.name.includes(' ')) {
      warnings.push('Tip: Consider using hyphens or underscores in your resume filename (e.g., FirstName_LastName_Resume.pdf).');
    }

    return {
      valid: errors.length === 0,
      fileType: detectedType,
      errors,
      warnings,
    };
  },

  async requestAiAnalysis(_userId: UserId, _resume: ResumeData): Promise<never> {
    throw new Error(CONNECTION_UNAVAILABLE_MESSAGE);
  },
};
