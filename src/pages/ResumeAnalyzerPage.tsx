import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  FileText,
  Plus,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { DataStatusBadge } from '../components/common/DataStatusBadge';
import { ProgressRing } from '../components/common/ProgressRing';
import { useApp } from '../context/AppContext';
import { CENTRAL_INTEGRATION_REGISTRY } from '../services/integrationStatus';
import { calculateCompletionPercentage } from '../utils/progress';

export const ResumeAnalyzerPage: React.FC = () => {
  const {
    workspace,
    uploadResumeFile,
    updateResumeTargetRole,
    addResumeSkill,
    removeResumeSkill,
    toggleResumeSection,
    toggleResumeImprovement,
    openConnectionWarning,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [uploadWarnings, setUploadWarnings] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');

  if (!workspace) return null;

  const res = workspace.resume;
  const presentSections = res.sectionsChecklist.filter((s) => s.present).length;
  const completedImprovements = res.improvementChecklist.filter((i) => i.completed).length;
  const readinessPct = calculateCompletionPercentage(
    presentSections + completedImprovements,
    res.sectionsChecklist.length + res.improvementChecklist.length
  );

  const handleFileSelected = (file: File | undefined) => {
    if (!file) return;
    const result = uploadResumeFile(file);
    setUploadErrors(result.errors);
    setUploadWarnings(result.warnings);
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    addResumeSkill(newSkill);
    setNewSkill('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-500" />
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Resume Analyzer — {workspace.profile.displayName}
            </h2>
            <DataStatusBadge status={res.status} />
            <DataStatusBadge status={res.aiConnectionStatus} />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Phase 1 provides PDF/DOCX file validation and a structured resume readiness checklist.
            AI-powered content scoring is NOT CONNECTED yet.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            openConnectionWarning(
              'AI Resume Analysis Service',
              CENTRAL_INTEGRATION_REGISTRY.resumeAnalyzer.officialApiNotes
            )
          }
          data-testid="ai-resume-scan-btn"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold hover:opacity-95 shadow-md shadow-indigo-500/20 shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          Run AI Resume Scan (Phase 2+)
        </button>
      </div>

      {/* Upload + Readiness Score */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Upload Resume (PDF or DOCX)
          </h3>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFileSelected(e.dataTransfer.files?.[0]);
            }}
            className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-6 text-center space-y-3"
          >
            <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
              <Upload className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Drag and drop your resume here, or browse
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Supported formats: .PDF, .DOCX • Max size: 10 MB • Isolated per user
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={(e) => handleFileSelected(e.target.files?.[0])}
              data-testid="resume-file-input"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              data-testid="resume-upload-btn"
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500"
            >
              Choose PDF / DOCX File
            </button>
          </div>

          {uploadErrors.length > 0 && (
            <div
              data-testid="resume-upload-error"
              className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-3.5 space-y-1"
            >
              {uploadErrors.map((err, i) => (
                <p key={i} className="text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{err}</span>
                </p>
              ))}
            </div>
          )}

          {uploadWarnings.length > 0 && uploadErrors.length === 0 && (
            <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3.5 space-y-1">
              {uploadWarnings.map((w, i) => (
                <p key={i} className="text-xs text-amber-800 dark:text-amber-300">
                  • {w}
                </p>
              ))}
            </div>
          )}

          {/* Uploaded file summary */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-800/30 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Current Uploaded File
            </p>
            {res.fileName ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white" data-testid="uploaded-resume-name">
                    {res.fileName}
                  </p>
                  <p className="text-xs text-slate-500">
                    Type: {res.fileType} • Size: {((res.fileSizeBytes ?? 0) / 1024).toFixed(1)} KB
                  </p>
                </div>
                <DataStatusBadge status="MANUALLY ENTERED" compact />
              </div>
            ) : (
              <p className="text-xs text-slate-500">No resume uploaded for {workspace.profile.displayName} yet.</p>
            )}
            <div className="space-y-1 pt-1">
              {res.validationNotes.map((note, idx) => (
                <p key={idx} className="text-xs text-slate-600 dark:text-slate-300">
                  • {note}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Readiness + Target Role + Skills */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex items-center justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Checklist Readiness
              </p>
              <p className="text-xl font-extrabold text-slate-900 dark:text-white">
                {readinessPct}% Structured
              </p>
              <p className="text-xs text-slate-500">
                {presentSections}/{res.sectionsChecklist.length} sections • {completedImprovements}/
                {res.improvementChecklist.length} checks
              </p>
            </div>
            <ProgressRing percentage={readinessPct} colorClass="text-emerald-500" />
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Target 2027 Role
            </label>
            <input
              type="text"
              value={res.targetRole}
              onChange={(e) => updateResumeTargetRole(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold"
            />

            <div className="pt-2 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Tracked Resume Skills
              </p>
              <form onSubmit={handleAddSkill} className="flex gap-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Add skill (e.g., Kubernetes)"
                  className="flex-1 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </form>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {res.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeResumeSkill(skill)}
                      aria-label={`Remove ${skill}`}
                      className="hover:text-rose-500"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Missing Sections + Formatting & Structure Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Section Coverage &amp; Missing Section Finder
          </h3>
          <div className="space-y-2">
            {res.sectionsChecklist.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => toggleResumeSection(sec.id)}
                className="w-full text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 flex items-start gap-3"
              >
                {sec.present ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                )}
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    {sec.sectionName}{' '}
                    <span
                      className={`ml-1 text-[10px] font-semibold ${
                        sec.present ? 'text-emerald-600' : 'text-amber-600'
                      }`}
                    >
                      ({sec.present ? 'Included' : 'Missing / Review'})
                    </span>
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {sec.recommendation}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Formatting &amp; Content Improvement Checklist
          </h3>
          <div className="space-y-2">
            {res.improvementChecklist.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleResumeImprovement(item.id)}
                className="w-full text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5">
                  {item.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                  <span
                    className={`text-xs font-semibold ${
                      item.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {item.title}
                  </span>
                </div>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                  {item.category}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
