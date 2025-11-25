import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Status = 'Solved' | 'Business Risk Accepted' | 'Not Resolved' | 'In Progress' | 'Reopened';

export interface StatusHistory {
  oldStatus: Status | null;
  newStatus: Status;
  changedAt: string; // ISO date
}

export interface Issue {
  id: string; // System ID (UUID)
  displayId: string; // User entered ID (e.g., VULN-001)
  category: string;
  description: string;
  status: Status;
  comments: string;
  proofs: string[]; // Base64 strings for screenshots
  createdAt: string;
  updatedAt: string;
  history: StatusHistory[];
}

interface IssueStore {
  issues: Issue[];
  addIssue: (issue: Omit<Issue, 'id' | 'createdAt' | 'updatedAt' | 'history'>) => void;
  updateIssue: (id: string, updates: Partial<Omit<Issue, 'id' | 'createdAt' | 'history'>>) => void;
  getIssue: (id: string) => Issue | undefined;
  deleteIssue: (id: string) => void;
}

export const useIssueStore = create<IssueStore>()(
  persist(
    (set, get) => ({
      issues: [],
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
      updateIssue: (id, updates) => {
        const now = new Date().toISOString();
        set((state) => ({
          issues: state.issues.map((issue) => {
            if (issue.id !== id) return issue;

            const updatedIssue = { ...issue, ...updates, updatedAt: now };
            
            // Track status change
            if (updates.status && updates.status !== issue.status) {
              updatedIssue.history = [
                ...issue.history,
                {
                  oldStatus: issue.status,
                  newStatus: updates.status,
                  changedAt: now,
                },
              ];
            }
            
            return updatedIssue;
          }),
        }));
      },
      getIssue: (id) => get().issues.find((i) => i.id === id),
      deleteIssue: (id) => set((state) => ({ issues: state.issues.filter((i) => i.id !== id) })),
    }),
    {
      name: 'pentest-issues-storage',
    }
  )
);
