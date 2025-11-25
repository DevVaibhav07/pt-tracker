import type { Project, Audit, Issue, InsertProject, InsertAudit, InsertIssue } from "@shared/schema";

const API_BASE = "/api";

// Projects API
export async function getProjects(): Promise<Project[]> {
  const res = await fetch(`${API_BASE}/projects`);
  if (!res.ok) throw new Error("Failed to fetch projects");
  return res.json();
}

export async function getProject(id: string): Promise<Project> {
  const res = await fetch(`${API_BASE}/projects/${id}`);
  if (!res.ok) throw new Error("Failed to fetch project");
  return res.json();
}

export async function createProject(project: InsertProject): Promise<Project> {
  const res = await fetch(`${API_BASE}/projects`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(project),
  });
  if (!res.ok) throw new Error("Failed to create project");
  return res.json();
}

export async function deleteProject(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/projects/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete project");
}

// Audits API
export async function getAudits(): Promise<Audit[]> {
  const res = await fetch(`${API_BASE}/audits`);
  if (!res.ok) throw new Error("Failed to fetch audits");
  return res.json();
}

export async function getAudit(id: string): Promise<Audit> {
  const res = await fetch(`${API_BASE}/audits/${id}`);
  if (!res.ok) throw new Error("Failed to fetch audit");
  return res.json();
}

export async function getProjectAudits(projectId: string): Promise<Audit[]> {
  const res = await fetch(`${API_BASE}/projects/${projectId}/audits`);
  if (!res.ok) throw new Error("Failed to fetch project audits");
  return res.json();
}

export async function createAudit(audit: InsertAudit): Promise<Audit> {
  const res = await fetch(`${API_BASE}/audits`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(audit),
  });
  if (!res.ok) throw new Error("Failed to create audit");
  return res.json();
}

export async function deleteAudit(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/audits/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete audit");
}

// Issues API
export async function getIssues(): Promise<Issue[]> {
  const res = await fetch(`${API_BASE}/issues`);
  if (!res.ok) throw new Error("Failed to fetch issues");
  return res.json();
}

export async function getIssue(id: string): Promise<Issue> {
  const res = await fetch(`${API_BASE}/issues/${id}`);
  if (!res.ok) throw new Error("Failed to fetch issue");
  return res.json();
}

export async function getAuditIssues(auditId: string): Promise<Issue[]> {
  const res = await fetch(`${API_BASE}/audits/${auditId}/issues`);
  if (!res.ok) throw new Error("Failed to fetch audit issues");
  return res.json();
}

export async function createIssue(issue: InsertIssue): Promise<Issue> {
  const res = await fetch(`${API_BASE}/issues`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(issue),
  });
  if (!res.ok) throw new Error("Failed to create issue");
  return res.json();
}

export async function updateIssue(id: string, updates: Partial<Omit<Issue, 'id' | 'createdAt'>>): Promise<Issue> {
  const res = await fetch(`${API_BASE}/issues/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw new Error("Failed to update issue");
  return res.json();
}

export async function deleteIssue(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/issues/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete issue");
}
