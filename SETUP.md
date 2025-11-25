# Pentesting Issue Tracking Dashboard - Setup Guide

## Quick Start

The dashboard is built with React, Express, and PostgreSQL. The database is automatically created, but you can optionally seed it with sample data.

### Initial Setup (One-time)

1. **Database Schema**: Already created automatically when you first ran the app
   ```bash
   npm run db:push
   ```

2. **Populate Sample Data** (Optional):
   ```bash
   tsx server/seed.ts
   ```
   
   This creates:
   - 2 sample projects (ACME Corp, TechFlow Inc.)
   - 3 sample audits across projects
   - 7 sample security findings with realistic pentesting data
   - Complete status history with remediation tracking

### Running the Application

```bash
npm run dev
```

The app will be available at **http://localhost:5000**

## What Gets Created

### Projects Table
- `id` - UUID primary key
- `name` - Project/engagement name
- `client` - Client organization name
- `description` - Project details
- `createdAt` - Auto-timestamp

### Audits Table
- `id` - UUID primary key
- `projectId` - Reference to project
- `name` - Audit cycle name (e.g., "Q4 2024 External Pentest")
- `status` - Planning | In Progress | Completed
- `startDate` - Audit start date

### Issues Table
- `id` - UUID primary key
- `auditId` - Reference to audit
- `displayId` - User-friendly ID (e.g., "VULN-001")
- `category` - XSS | SQLi | Auth | Config | Logic | Other
- `severity` - Critical | High | Medium | Low | Info
- `description` - Full finding description
- `status` - Not Resolved | In Progress | Solved | Business Risk Accepted | Reopened
- `comments` - Additional notes
- `proofs` - Array of base64 evidence screenshots
- `history` - Status change timeline with timestamps, notes, and remediation proofs
- `createdAt` - Auto-timestamp
- `updatedAt` - Auto-timestamp on changes

## Database Operations

### Reset Database
To start fresh and clear all data:
```bash
npm run db:push -- --force
```
Then re-seed if desired:
```bash
tsx server/seed.ts
```

## Features

### Dashboard Navigation
1. **Projects** - Home page showing all engagements
2. **Project Details** - Manage audits within a project
3. **Audit Dashboard** - View all findings with filters and search
4. **Issue Detail** - Full issue context with history timeline

### Core Workflows

#### Creating a Finding
1. Navigate to an audit
2. Click "Add Issue"
3. Fill in: ID, Category, Severity, Description, Status
4. Optionally upload proof-of-concept screenshots
5. Save

#### Updating Status
1. In the audit dashboard, use the status dropdown on any issue
2. A modal opens for remediation proof upload (optional)
3. Add context notes (optional)
4. Confirm to save status change with full history

#### Generating Reports
1. Select findings via checkboxes in audit dashboard
2. Click "Generate Report"
3. PDF downloads with selected issues, summaries, and proofs

#### Tracking Remediation
- Every status change is logged with timestamp
- Remediation proof images are embedded in history
- Notes capture context for status changes
- Complete timeline visible on issue detail page

## Environment Variables

The following are automatically configured:
- `DATABASE_URL` - Postgres connection
- `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`

All secrets are managed by Replit and never exposed in code.

## Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS, Radix UI
- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL + Drizzle ORM
- **Data Fetching**: React Query
- **Routing**: Wouter
- **PDF Generation**: jsPDF + jsPDF-AutoTable
- **Forms**: React Hook Form + Zod validation

## Troubleshooting

### "Database not initialized"
Run: `npm run db:push`

### "No projects showing"
Run: `npm run seed` to add sample data

### "API endpoints returning 500 errors"
Check server logs in the workflow output for database connection issues

### "Changes not persisting"
Ensure the Express backend is running - check the "Start application" workflow

## Development Notes

- All data is persisted in PostgreSQL
- Changes are real-time with React Query invalidation
- Status history is immutable (append-only)
- Remediation proofs stored as base64 data URLs in JSONB
- PDF generation happens client-side only (no server resources used)

---

For issues or questions, check the application logs in the workflow panel.
