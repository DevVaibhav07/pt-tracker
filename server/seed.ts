import { db } from "./db";
import { projects, audits, issues } from "@shared/schema";
import { format, subDays } from "date-fns";

async function seed() {
  console.log("🌱 Starting database seed...");

  // Create sample projects
  const project1 = await db.insert(projects).values({
    name: "ACME Corp Web App",
    client: "ACME International Ltd.",
    description: "Security assessment of ACME's primary web application and API infrastructure.",
  }).returning().then(r => r[0]);

  const project2 = await db.insert(projects).values({
    name: "TechFlow Mobile App",
    client: "TechFlow Inc.",
    description: "Comprehensive penetration test of iOS and Android applications.",
  }).returning().then(r => r[0]);

  console.log(`✓ Created 2 projects`);

  // Create sample audits
  const audit1 = await db.insert(audits).values({
    projectId: project1.id,
    name: "Q4 2024 External Pentest",
    status: "Completed",
    startDate: format(subDays(new Date(), 45), 'yyyy-MM-dd'),
  }).returning().then(r => r[0]);

  const audit2 = await db.insert(audits).values({
    projectId: project1.id,
    name: "Q1 2025 Security Review",
    status: "In Progress",
    startDate: format(subDays(new Date(), 10), 'yyyy-MM-dd'),
  }).returning().then(r => r[0]);

  const audit3 = await db.insert(audits).values({
    projectId: project2.id,
    name: "Mobile App Security Audit",
    status: "Planning",
    startDate: format(new Date(), 'yyyy-MM-dd'),
  }).returning().then(r => r[0]);

  console.log(`✓ Created 3 audits`);

  // Create sample issues
  const issuesData = [
    {
      auditId: audit1.id,
      displayId: "VULN-001",
      category: "SQLi",
      severity: "Critical",
      description: "SQL injection vulnerability in user search parameter. Attacker can execute arbitrary database queries through the /api/search endpoint.",
      status: "Solved",
      comments: "Input validation was insufficient. Implemented prepared statements and parameterized queries.",
      proofs: [],
      history: [
        {
          oldStatus: null,
          newStatus: "Not Resolved",
          changedAt: subDays(new Date(), 42).toISOString(),
        },
        {
          oldStatus: "Not Resolved",
          newStatus: "In Progress",
          changedAt: subDays(new Date(), 35).toISOString(),
          note: "Development team began implementing fix",
        },
        {
          oldStatus: "In Progress",
          newStatus: "Solved",
          changedAt: subDays(new Date(), 5).toISOString(),
          note: "Fix deployed to production. Validated with penetration test.",
        },
      ],
    },
    {
      auditId: audit1.id,
      displayId: "VULN-002",
      category: "XSS",
      severity: "High",
      description: "Stored XSS in comment section. User-supplied data is reflected in HTML without proper sanitization.",
      status: "Solved",
      comments: "Implemented HTML entity encoding and CSP headers.",
      proofs: [],
      history: [
        {
          oldStatus: null,
          newStatus: "Not Resolved",
          changedAt: subDays(new Date(), 40).toISOString(),
        },
        {
          oldStatus: "Not Resolved",
          newStatus: "Solved",
          changedAt: subDays(new Date(), 8).toISOString(),
          note: "Applied sanitization library and HTML escaping",
        },
      ],
    },
    {
      auditId: audit1.id,
      displayId: "VULN-003",
      category: "Auth",
      severity: "Critical",
      description: "Authentication bypass via JWT token manipulation. Missing signature verification allows forged tokens.",
      status: "Business Risk Accepted",
      comments: "Client decided to accept risk due to roadmap constraints. Implementing in next quarter.",
      proofs: [],
      history: [
        {
          oldStatus: null,
          newStatus: "Not Resolved",
          changedAt: subDays(new Date(), 42).toISOString(),
        },
        {
          oldStatus: "Not Resolved",
          newStatus: "Business Risk Accepted",
          changedAt: subDays(new Date(), 2).toISOString(),
          note: "Risk accepted by stakeholders. Scheduled for Q1 2025 remediation.",
        },
      ],
    },
    {
      auditId: audit1.id,
      displayId: "VULN-004",
      category: "Config",
      severity: "Medium",
      description: "Sensitive information exposed in error messages. Stack traces and database errors visible to end users.",
      status: "Solved",
      comments: "Implemented custom error handling and removed debug mode from production.",
      proofs: [],
      history: [
        {
          oldStatus: null,
          newStatus: "Not Resolved",
          changedAt: subDays(new Date(), 40).toISOString(),
        },
        {
          oldStatus: "Not Resolved",
          newStatus: "Solved",
          changedAt: subDays(new Date(), 12).toISOString(),
        },
      ],
    },
    {
      auditId: audit2.id,
      displayId: "VULN-005",
      category: "Logic",
      severity: "High",
      description: "Race condition in payment processing. Duplicate charges possible when multiple requests received simultaneously.",
      status: "In Progress",
      comments: "Team implementing database-level locking mechanism.",
      proofs: [],
      history: [
        {
          oldStatus: null,
          newStatus: "Not Resolved",
          changedAt: subDays(new Date(), 8).toISOString(),
        },
        {
          oldStatus: "Not Resolved",
          newStatus: "In Progress",
          changedAt: subDays(new Date(), 4).toISOString(),
          note: "Development started on fix",
        },
      ],
    },
    {
      auditId: audit2.id,
      displayId: "VULN-006",
      category: "Config",
      severity: "Medium",
      description: "Outdated SSL/TLS certificate with weak cipher suites configured.",
      status: "Not Resolved",
      comments: "Requires coordination with infrastructure team.",
      proofs: [],
      history: [
        {
          oldStatus: null,
          newStatus: "Not Resolved",
          changedAt: subDays(new Date(), 8).toISOString(),
        },
      ],
    },
    {
      auditId: audit2.id,
      displayId: "VULN-007",
      category: "XSS",
      severity: "Low",
      description: "Reflected XSS in search parameter (low impact due to Content-Security-Policy header).",
      status: "Not Resolved",
      comments: "CSP headers partially mitigate impact but input validation should be improved.",
      proofs: [],
      history: [
        {
          oldStatus: null,
          newStatus: "Not Resolved",
          changedAt: subDays(new Date(), 8).toISOString(),
        },
      ],
    },
  ];

  await db.insert(issues).values(issuesData);
  console.log(`✓ Created ${issuesData.length} issues`);

  console.log("\n✅ Seed completed successfully!");
  console.log("📊 Database populated with sample pentesting data");
}

seed().catch((error) => {
  console.error("❌ Seed failed:", error);
  process.exit(1);
});
