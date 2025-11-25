import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Status = 'Solved' | 'Business Risk Accepted' | 'Not Resolved' | 'In Progress' | 'Reopened';
export type Severity = 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';

export interface StatusHistory {
  oldStatus: Status | null;
  newStatus: Status;
  changedAt: string;
  note?: string;
  remediationProof?: string; // Base64 or URL
}

export interface Project {
  id: string;
  name: string;
  client: string;
  description: string;
  createdAt: string;
}

export interface Audit {
  id: string;
  projectId: string;
  name: string; // e.g. "Q1 External Penetration Test"
  status: 'Planning' | 'In Progress' | 'Completed';
  startDate: string;
  createdAt: string;
}

export interface Issue {
  id: string;
  auditId: string; // Link to Audit
  displayId: string;
  category: string;
  severity: Severity;
  description: string;
  status: Status;
  comments: string;
  proofs: string[];
  createdAt: string;
  updatedAt: string;
  history: StatusHistory[];
}

interface IssueStore {
  projects: Project[];
  audits: Audit[];
  issues: Issue[];

  // Project Actions
  addProject: (project: Omit<Project, 'id' | 'createdAt'>) => void;
  deleteProject: (id: string) => void;

  // Audit Actions
  addAudit: (audit: Omit<Audit, 'id' | 'createdAt'>) => void;
  deleteAudit: (id: string) => void;

  // Issue Actions
  addIssue: (issue: Omit<Issue, 'id' | 'createdAt' | 'updatedAt' | 'history'>) => void;
  updateIssue: (id: string, updates: Partial<Omit<Issue, 'id' | 'createdAt' | 'history'>>, statusUpdateMeta?: { note?: string, remediationProof?: string }) => void;
  deleteIssue: (id: string) => void;

  // Getters
  getProject: (id: string) => Project | undefined;
  getAudit: (id: string) => Audit | undefined;
  getIssue: (id: string) => Issue | undefined;
  getProjectAudits: (projectId: string) => Audit[];
  getAuditIssues: (auditId: string) => Issue[];
  getAllIssues: () => Issue[]; // Helper for dashboard
}

export const useIssueStore = create<IssueStore>()(
  persist(
    (set, get) => ({
      projects: [],
      audits: [],
      issues: [],

      addProject: (newProject) => {
        const project: Project = {
          ...newProject,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ projects: [project, ...state.projects] }));
      },

      deleteProject: (id) => {
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== id),
          audits: state.audits.filter((a) => a.projectId !== id), // Cascade delete
          issues: state.issues.filter((i) => !state.audits.find(a => a.projectId === id && a.id === i.auditId)) // Cascade delete issues (simplified)
        }));
      },

      addAudit: (newAudit) => {
        const audit: Audit = {
          ...newAudit,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ audits: [audit, ...state.audits] }));
      },

      deleteAudit: (id) => {
        set((state) => ({
          audits: state.audits.filter((a) => a.id !== id),
          issues: state.issues.filter((i) => i.auditId !== id), // Cascade delete
        }));
      },

      addIssue: (newIssue) => {
        const now = new Date().toISOString();
        const issue: Issue = {
          ...newIssue,
          id: crypto.randomUUID(),
          createdAt: now,
          updatedAt: now,
          history: [
            {
              oldStatus: null,
              newStatus: newIssue.status,
              changedAt: now,
            },
          ],
        };
        set((state) => ({ issues: [issue, ...state.issues] }));
      },

      updateIssue: (id, updates, statusUpdateMeta) => {
        const now = new Date().toISOString();
        set((state) => ({
          issues: state.issues.map((issue) => {
            if (issue.id !== id) return issue;

            const updatedIssue = { ...issue, ...updates, updatedAt: now };
            
            if (updates.status && updates.status !== issue.status) {
              updatedIssue.history = [
                ...issue.history,
                {
                  oldStatus: issue.status,
                  newStatus: updates.status,
                  changedAt: now,
                  note: statusUpdateMeta?.note,
                  remediationProof: statusUpdateMeta?.remediationProof
                },
              ];
            }
            
            return updatedIssue;
          }),
        }));
      },

      deleteIssue: (id) => set((state) => ({ issues: state.issues.filter((i) => i.id !== id) })),

      getProject: (id) => get().projects.find((p) => p.id === id),
      getAudit: (id) => get().audits.find((a) => a.id === id),
      getIssue: (id) => get().issues.find((i) => i.id === id),
      getProjectAudits: (projectId) => get().audits.filter((a) => a.projectId === projectId),
      getAuditIssues: (auditId) => get().issues.filter((i) => i.auditId === auditId),
      getAllIssues: () => get().issues,
    }),
    {
      name: 'pentest-storage-v2', 
    }
  )
);
