import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  FileSearch,
  HelpCircle,
  Loader2,
  Send,
  Sparkles,
} from 'lucide-react';
import api from '../api/axios';

// --- Types ---
export interface ConflictItem {
  field: string;
  userProvidedValue: string;
  extractedValue: string;
  source: string;
  question: string;
}

export interface ProjectConflictResponseData {
  finalData: Record<string, unknown>;
  conflicts: ConflictItem[];
}

export interface ResolvedConflictPayloadItem extends ConflictItem {
  finalValue: string;
}

export interface ResolveConflictRequestBody {
  resolvedConflicts: ResolvedConflictPayloadItem[];
}

interface LocationState {
  project?: {
    id?: number;
    uuid?: string;
    business_name?: string;
    owner_name?: string;
    website_type?: string;
    project_status?: string;
  };
}

const fetchProjectConflicts = async (
  projectUuid: string
): Promise<ProjectConflictResponseData> => {
  const data = await api.get<never, ProjectConflictResponseData>(
    `/projectConflict/${projectUuid}`
  );
  console.log(data)
  return {
    finalData: data?.finalData ?? {},
    conflicts: Array.isArray(data?.conflicts) ? data.conflicts : [],
  };
};

const submitResolvedConflicts = async ({
  projectUuid,
  payload,
}: {
  projectUuid: string;
  payload: ResolveConflictRequestBody;
}) => {
  return api.post<never, unknown>(`/resolveConflict/${projectUuid}`, payload);
};

export default function ProjectConflictPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const state = (location.state as LocationState | null) ?? null;
  const projectUuid = id || state?.project?.uuid || '';
  const projectTitle = state?.project?.business_name || 'Project';

  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<ProjectConflictResponseData>({
    queryKey: ['projectConflicts', projectUuid],
    queryFn: () => fetchProjectConflicts(projectUuid),
    enabled: Boolean(projectUuid),
  });

  const conflicts = data?.conflicts ?? [];

  useEffect(() => {
    if (conflicts.length > 0) {
      setInputs((prev) => {
        const next: Record<string, string> = { ...prev };
        conflicts.forEach((item, idx) => {
          const key = `${idx}-${item.field}`;
          if (next[key] === undefined) {
            next[key] = item.extractedValue || item.userProvidedValue || '';
          }
        });
        return next;
      });
    }
  }, [conflicts]);

  const resolveMutation = useMutation({
    mutationFn: submitResolvedConflicts,
    onSuccess: async () => {
      setValidationError(null);
      setSubmitSuccess(true);
      await queryClient.invalidateQueries({ queryKey: ['myProjects'] });
      await queryClient.invalidateQueries({
        queryKey: ['projectConflicts', projectUuid],
      });
    },
  });

  const handleInputChange = (key: string, value: string) => {
    setSubmitSuccess(false);
    setValidationError(null);
    setInputs((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectUuid) return;

    const resolvedConflicts: ResolvedConflictPayloadItem[] = conflicts.map(
      (item, idx) => {
        const key = `${idx}-${item.field}`;
        return {
          field: item.field,
          userProvidedValue: item.userProvidedValue,
          extractedValue: item.extractedValue,
          source: item.source,
          question: item.question,
          finalValue: (inputs[key] ?? '').trim(),
        };
      }
    );

    const hasEmpty = resolvedConflicts.some((c) => !c.finalValue);
    if (hasEmpty) {
      setValidationError(
        'Please enter a value for every conflict before submitting.'
      );
      return;
    }

    resolveMutation.mutate({
      projectUuid,
      payload: { resolvedConflicts },
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">

      <header className="sticky top-0 z-20 border-b border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-sm font-medium text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 shrink-0 text-[#4F46E5]" />
                <h1 className="truncate text-lg font-bold text-[#0F172A]">
                  Resolve AI Conflicts — {projectTitle}
                </h1>
              </div>
              <p className="truncate font-mono text-xs text-[#94A3B8]">
                Project UUID: {projectUuid || 'Missing'}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">

        {isLoading && (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-48 animate-pulse rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6"
              />
            ))}
          </div>
        )}

        {isError && (
          <div className="rounded-xl border border-red-200 bg-[#FFFFFF] p-6 text-center">
            <AlertTriangle className="mx-auto h-8 w-8 text-red-600" />
            <h2 className="mt-3 text-base font-semibold text-[#0F172A]">
              Could not load project conflicts
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              {typeof error === 'string'
                ? error
                : 'An error occurred while fetching conflict details.'}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 inline-flex items-center rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {submitSuccess && (
          <div className="mb-6 flex flex-col gap-3 rounded-xl border border-emerald-200 bg-[#FFFFFF] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">
                  Conflicts resolved and submitted
                </p>
                <p className="text-xs text-[#475569]">
                  Your updated values have been sent to the AI pipeline.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center justify-center rounded-lg bg-[#4F46E5] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#4338CA] transition-colors"
            >
              Back to Projects
            </button>
          </div>
        )}

        {!isLoading && !isError && (
          <form onSubmit={handleSubmit} className="space-y-5">
            {conflicts.length === 0 ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
                <h2 className="mt-3 text-base font-semibold text-[#0F172A]">
                  No conflicts found for this project
                </h2>
                <p className="mt-1 text-sm text-[#475569]">
                  All extracted fields match without ambiguity.
                </p>
              </div>
            ) : (
              conflicts.map((conflict, index) => {
                const key = `${index}-${conflict.field}`;
                return (
                  <section
                    key={key}
                    className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 sm:p-6 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                          Field
                        </span>
                        <h2 className="font-mono text-sm font-semibold text-[#0F172A]">
                          {conflict.field}
                        </h2>
                      </div>
                      <span className="rounded-full bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-1 text-xs font-medium text-[#475569]">
                        Conflict #{index + 1}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                        <p className="text-xs font-medium text-[#94A3B8]">
                          User Provided Value
                        </p>
                        <p className="mt-1 break-words text-sm font-medium text-[#0F172A]">
                          {conflict.userProvidedValue || (
                            <span className="italic text-[#94A3B8]">Empty</span>
                          )}
                        </p>
                      </div>

                      <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                        <p className="text-xs font-medium text-[#94A3B8]">
                          Extracted Value
                        </p>
                        <p className="mt-1 break-words text-sm font-medium text-[#0F172A]">
                          {conflict.extractedValue || (
                            <span className="italic text-[#94A3B8]">Empty</span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3">
                      <FileSearch className="mt-0.5 h-4 w-4 shrink-0 text-[#4F46E5]" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#475569]">
                          Source
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#475569]">
                          {conflict.source}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-start gap-2.5">
                      <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#4F46E5]" />
                      <p className="text-sm font-medium text-[#0F172A]">
                        {conflict.question}
                      </p>
                    </div>

                    <div className="mt-4">
                      <label
                        htmlFor={`final-value-${key}`}
                        className="block text-xs font-semibold uppercase tracking-wider text-[#475569]"
                      >
                        Enter New / Final Value
                      </label>
                      <input
                        id={`final-value-${key}`}
                        type="text"
                        value={inputs[key] ?? ''}
                        onChange={(e) => handleInputChange(key, e.target.value)}
                        placeholder="Type the resolved value..."
                        className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20"
                      />
                    </div>
                  </section>
                );
              })
            )}

            {(validationError || resolveMutation.isError) && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {validationError ||
                  (typeof resolveMutation.error === 'string'
                    ? resolveMutation.error
                    : 'Failed to submit resolved conflicts. Please try again.')}
              </div>
            )}

            {conflicts.length > 0 && (
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={resolveMutation.isPending}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#4F46E5] px-5 py-2.5 text-sm font-medium text-white shadow-2xs hover:bg-[#4338CA] disabled:opacity-60 transition-colors"
                >
                  {resolveMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Submit Resolutions
                    </>
                  )}
                </button>
              </div>
            )}
          </form>
        )}
      </main>
    </div>
  );
}