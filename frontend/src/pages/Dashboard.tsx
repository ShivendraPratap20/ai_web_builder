import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  Menu,
  X,
  Plus,
  FolderKanban,
  LayoutTemplate,
  Settings,
  Globe,
  Sparkles,
  AlertCircle,
  RefreshCw,
  LogOut,
  User,
  Play,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import api from '../api/axios';
import { useNavigate } from 'react-router';
import useAuth from '../hooks/useAuth';
import { type ProjectCard } from '../types';

const fetchMyProjects = async (): Promise<ProjectCard[]> => {
  const response = await api.get<never, ProjectCard[]>('/myProject/');
  return Array.isArray(response) ? response : [];
};

const startPreferenceExtraction = async (projectUuid: string) => {
  return api.post<never, unknown>(`/preferenceExtraction/${projectUuid}`);
};

const getStatusBadge = (status: string) => {
  const normalized = status.toLowerCase();
  switch (normalized) {
    case 'published':
    case 'live':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
          Published
        </span>
      );
    case 'drafted':
    case 'draft':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200">
          <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
      );
  }
};

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [extractingUuid, setExtractingUuid] = useState<string | null>(null);
  const navigate = useNavigate();
  const { user, isLoading: profileLoading } = useAuth();

  const {
    data: projects = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery<ProjectCard[]>({
    queryKey: ['myProjects'],
    queryFn: fetchMyProjects,
  });

  const extractionMutation = useMutation({
    mutationFn: (projectUuid: string) => startPreferenceExtraction(projectUuid),
    onMutate: (projectUuid: string) => {
      setExtractingUuid(projectUuid);
    },
    onSuccess: async () => {
      await refetch();
    },
    onSettled: () => {
      setExtractingUuid(null);
    },
  });

  const handleStartExtraction = (
    e: React.MouseEvent<HTMLButtonElement>,
    projectUuid: string
  ) => {
    e.stopPropagation();
    extractionMutation.mutate(projectUuid);
  };

  const navItems = [
    { name: 'My Projects', icon: FolderKanban, active: true },
    { name: 'Templates', icon: LayoutTemplate, active: false },
    { name: 'Settings', icon: Settings, active: false },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col lg:flex-row">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E2E8F0] bg-[#FFFFFF] px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4F46E5] text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="text-base font-bold tracking-tight text-[#0F172A]">
            SiteForge AI
          </span>
        </div>

        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open navigation menu"
          className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-2 text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between border-r border-[#E2E8F0] bg-[#FFFFFF] transition-transform duration-200 ease-in-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div>
          <div className="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4F46E5] text-white shadow-xs">
                <Sparkles className="h-4 w-4" />
              </div>
              <span className="text-lg font-bold tracking-tight text-[#0F172A]">
                SiteForge AI
              </span>
            </div>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="space-y-1 p-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${item.active
                    ? 'bg-[#4F46E5] text-white shadow-xs'
                    : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                    }`}
                >
                  <Icon
                    className={`h-4 w-4 ${item.active ? 'text-white' : 'text-[#94A3B8]'
                      }`}
                  />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-[#E2E8F0] p-4">
          <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#4F46E5] text-xs font-semibold text-white">
                <User />
              </div>
              {!profileLoading && user && (
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#0F172A]">
                    {user.userName}
                  </p>
                  <p className="truncate text-xs text-[#475569]">
                    {user.email}
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              title="Sign out"
              className="ml-1 rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#FFFFFF] hover:text-[#0F172A] transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">

          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
                My Projects
              </h1>
              <p className="mt-1 text-sm text-[#475569]">
                Manage, edit, and publish your AI-generated websites.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => refetch()}
                disabled={isFetching}
                className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-sm font-medium text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] disabled:opacity-50 transition-colors"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
                />
                Refresh
              </button>

              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-[#4338CA] transition-colors"
                onClick={() => navigate('/addProject')}
              >
                <Plus className="h-4 w-4" />
                New Project
              </button>
            </div>
          </div>

          {isLoading && (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-20 animate-pulse rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4"
                />
              ))}
            </div>
          )}

          {isError && (
            <div className="rounded-xl border border-red-200 bg-[#FFFFFF] p-6 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-red-600">
                <AlertCircle className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-[#0F172A]">
                Failed to load projects
              </h3>
              <p className="mt-1 text-sm text-[#475569]">
                {typeof error === 'string'
                  ? error
                  : 'Unable to connect to the server. Please try again.'}
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] transition-colors"
              >
                Retry
              </button>
            </div>
          )}

          {!isLoading && !isError && projects.length === 0 && (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[#4F46E5]">
                <Globe className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-[#0F172A]">
                No websites yet
              </h3>
              <p className="mt-1 text-sm text-[#475569]">
                Generate your first AI-powered website in seconds.
              </p>
              <button
                type="button"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA] transition-colors"
                onClick={() => navigate('/addProject')}
              >
                <Plus className="h-4 w-4" />
                Create Website
              </button>
            </div>
          )}

          {!isLoading && !isError && projects.length > 0 && (
            <div className="space-y-3">
              <div className="hidden md:grid md:grid-cols-12 md:items-center md:gap-4 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                <div className="col-span-3">Business / Project</div>
                <div className="col-span-3">Owner</div>
                <div className="col-span-2">Website Type</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-2 text-right">Actions</div>
              </div>

              {projects.map((project) => {
                const isExtractingThis =
                  extractionMutation.isPending &&
                  extractingUuid === project.uuid;

                return (
                  <div
                    key={project.uuid || project.id}
                    className="group grid grid-cols-1 gap-4 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 sm:px-5 transition-all hover:border-indigo-300 hover:bg-[#F8FAFC]/60 md:grid-cols-12 md:items-center"
                  >
                    <div className="col-span-3 flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#4F46E5] group-hover:bg-[#FFFFFF]">
                        <Globe className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#0F172A]">
                          {project.business_name}
                        </p>
                        <p className="truncate font-mono text-xs text-[#94A3B8]">
                          {project.uuid}
                        </p>
                      </div>
                    </div>

                    <div className="col-span-3 flex items-center justify-between md:block">
                      <span className="text-xs font-medium text-[#94A3B8] md:hidden">
                        Owner
                      </span>
                      <span className="text-sm text-[#475569]">
                        {project.owner_name}
                      </span>
                    </div>

                    <div className="col-span-2 flex items-center justify-between md:block">
                      <span className="text-xs font-medium text-[#94A3B8] md:hidden">
                        Type
                      </span>
                      <span className="inline-flex items-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-xs font-medium capitalize text-[#475569]">
                        {project.website_type}
                      </span>
                    </div>

                    <div className="col-span-2 flex items-center justify-between md:block">
                      <span className="text-xs font-medium text-[#94A3B8] md:hidden">
                        Status
                      </span>
                      {getStatusBadge(project.project_status)}
                    </div>

                    <div className="col-span-2 flex items-center justify-end gap-1.5 border-t border-[#E2E8F0] pt-3 md:border-t-0 md:pt-0">
                      {project.project_status == 'DRAFTED' ? (
                        <button
                          type="button"
                          disabled={isExtractingThis}
                          onClick={(e) =>
                            handleStartExtraction(e, project.uuid)
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-2.5 py-1.5 text-xs font-medium text-white shadow-2xs hover:bg-[#4338CA] disabled:opacity-60 transition-colors"
                        >
                          {isExtractingThis ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Play className="h-3.5 w-3.5" />
                          )}
                          Start Extraction
                        </button>
                      ) : (project.project_status == 'CONFLICTS') ? (
                        <button
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-2.5 py-1.5 text-xs font-medium text-white shadow-2xs hover:bg-[#4338CA] disabled:opacity-60 transition-colors"
                          onClick={() => {
                            navigate(`/project/${project.uuid}`, {
                              state: {
                                project,
                              },
                            });
                          }}
                        >
                          <ExternalLink className="h-3.5 w-3.5"/>
                          Resolve</button>
                      ) :
                        (project.project_status == 'SUCCESS') ? (
                          <a href={`${window.location.origin}/preview/${project.uuid}` || `http://localhost:5173/preview/${project.uuid}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className='col-span-12 text-sm text-green-800'
                          >Preview Website</a>
                        ) :
                          (
                            <p className="text-sm text-[#475569]">No Action Required</p>
                          )}

                    </div>
                    {
                      (project.project_status != 'FAILED' && project.project_status != 'SUCCESS') && (
                        <p className='col-span-12 text-sm text-[#475569]'>The process may take upto 15-20 Mins</p>
                      )
                    }
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}