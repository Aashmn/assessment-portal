# SEAL Assessment Portal - Phase 1 Specification

## Executive Summary

SEAL provides psychometric assessments to corporate clients who conduct these tests for their employees. This portal manages the end-to-end workflow: client onboarding → candidate management → workshop creation → assessment delivery → report generation.

**Phase-1 Modules:**
1. Dashboard
2. Clients (with Workshops nested inside)
3. Test Management
4. Take Assessment

---

## Module 1: Dashboard

### Purpose
Operational command center - answers "What needs attention today?"

### Widgets

| Widget | Data Source | Action |
|--------|-------------|--------|
| **Active Workshops** | Count of workshops with status = Active | Click → Clients list filtered |
| **Pending Invitations** | Invitations created but not sent | Click → Workshop invitations tab |
| **Assessments In Progress** | Attempts started but not submitted | View list |
| **Reports Pending Release** | Completed attempts awaiting release window | View list |
| **Completion Funnel** | Invited → Started → Completed → Report Sent | Visual funnel chart |
| **Recent Activity** | Last 10 system events | Audit trail |

### Design Principles
- No vanity metrics
- Every number is clickable → leads to actionable view
- Real-time or near-real-time data

---

## Module 2: Clients

### 2.1 Client List View

**Features:**
- Searchable, sortable table
- Status filter (Active / Archived)
- Add Client button → modal
- View action → Client Detail page

### 2.2 Client Data Model

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `id` | UUID | Yes | Auto-generated |
| `companyName` | String | Yes | |
| `primaryContactName` | String | Yes | |
| `primaryContactEmail` | Email | Yes | Unique |
| `primaryContactPhone` | String | No | |
| `industry` | Enum | Yes | Controlled list |
| `organizationSize` | Enum | Yes | 1-50, 51-200, 201-500, 501-1000, 1000+ |
| `country` | String | Yes | |
| `timezone` | String | Yes | Critical for scheduling |
| `defaultReportDelayDays` | Number | No | Default: 0 (immediate) |
| `status` | Enum | Yes | Active / Archived |
| `createdAt` | DateTime | Yes | |
| `updatedAt` | DateTime | Yes | |

**Industry Options:**
- Technology
- Financial Services
- Healthcare
- Manufacturing
- Retail
- Consulting
- Education
- Government
- Other

**Why these fields only?**
- GST, billing address, etc. are irrelevant to assessment logic
- Over-collection increases friction
- Client = container for Workshops & Candidates

---

### 2.3 Client Detail View

**Sub-tabs:**
1. Overview
2. Candidates
3. Workshops
4. ~~Tests & Reports~~ (moved inside Workshop)

#### 2.3.1 Overview Tab

**KPIs:**
| Metric | Calculation |
|--------|-------------|
| Total Workshops | Count all workshops |
| Active Workshops | Status = Active |
| Total Candidates | Count all candidates |
| Assessments Completed | Sum of completed attempts |
| Completion Rate | Completed / Total Invited |
| Reports Generated | Count of generated reports |
| Last Activity | Most recent event timestamp |

**Sections:**
- Quick Stats (cards)
- Recent Activity (timeline)
- Client Information (readonly)

#### 2.3.2 Candidates Tab

**Philosophy:** Candidates are **global to the client**, not workshop-specific.
- Same employee may attend multiple workshops
- Enables longitudinal reporting in future phases

**Candidate Data Model:**

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `id` | UUID | Yes | Auto-generated |
| `clientId` | UUID | Yes | FK to Client |
| `fullName` | String | Yes | |
| `email` | Email | Yes | Unique per client |
| `employeeId` | String | Yes | Client-defined format |
| `department` | String | Yes | |
| `designation` | String | Yes | Role/Title |
| `phone` | String | No | |
| `managerName` | String | No | For reporting |
| `location` | String | No | Office/City |
| `grade` | String | No | Level/Band if applicable |
| `status` | Enum | Yes | Active / Inactive |
| `createdAt` | DateTime | Yes | |

**Features:**
- Add Candidate (manual form)
- Bulk Upload (Excel)
- Search & Filter
- Edit / Deactivate actions

**Excel Upload Logic:**
1. Template download available
2. Validate mandatory fields
3. Check duplicates (email + clientId)
4. Allow partial success with error report
5. Show preview before confirm

---

#### 2.3.3 Workshops Tab (THE HEART OF THE SYSTEM)

**What is a Workshop?**
A controlled assessment event with defined boundaries - not just a grouping.

**Workshop Data Model:**

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `id` | UUID | Yes | Auto-generated |
| `clientId` | UUID | Yes | FK to Client |
| `name` | String | Yes | e.g., "Q2 Leadership Cohort" |
| `description` | String | No | |
| `startDate` | DateTime | Yes | |
| `endDate` | DateTime | Yes | |
| `assessmentTypes` | Array | Yes | Which assessments allowed |
| `reportReleaseRule` | Enum | Yes | immediate / delayed / manual |
| `reportDelayDays` | Number | No | If delayed, how many days |
| `status` | Enum | Yes | Draft / Active / Closed |
| `createdAt` | DateTime | Yes | |
| `updatedAt` | DateTime | Yes | |

**Status Logic:**
- **Draft**: Being configured, no invitations can be sent
- **Active**: Within date range, invitations can be sent, assessments can be taken
- **Closed**: Past end date or manually closed, no new activity

---

### 2.4 Workshop Detail View (Sub-sub-tabs)

When user clicks "View" on a workshop:

#### A. Overview
- Workshop metadata
- Timeline visualization (start → end)
- Progress summary:
  - Candidates invited
  - Assessments assigned
  - Completion %
  - Reports generated

#### B. Timeline
**Purpose:** Define when things happen within the workshop window.

**Timeline Items (Configurable):**
| Phase | Default | Editable |
|-------|---------|----------|
| Invitations Open | Start Date | Yes |
| Assessment Window Start | Start Date | Yes |
| Assessment Window End | End Date - 2 days | Yes |
| Reminder 1 | Mid-point | Yes |
| Reminder 2 | 2 days before close | Yes |
| Report Generation | On completion | No |
| Report Release | Per rule | Configurable |

**UI:** Gantt-style timeline with draggable milestones

#### C. Invitations
**This is the decision gate.**

**Flow:**
1. **Select Candidates** - From client's candidate pool
2. **Assign Assessments** - Per candidate, one or multiple
3. **Preview** - Show what will be sent
4. **Save** - Creates invitation records
5. **Send** - Triggers email dispatch

**Invitation Data Model:**

| Field | Type | Notes |
|-------|------|-------|
| `id` | UUID | |
| `workshopId` | UUID | FK |
| `candidateId` | UUID | FK |
| `assessmentTypeId` | UUID | FK |
| `accessKey` | String | Unique, system-generated |
| `accessLink` | String | Full URL with key |
| `status` | Enum | Pending / Sent / Opened / Started / Completed / Expired |
| `sentAt` | DateTime | |
| `expiresAt` | DateTime | Workshop end date |
| `createdAt` | DateTime | |

**Important Rules:**
- 1 Candidate + 2 Assessments = 2 Invitations (separate emails)
- Each invitation has unique access key
- Emails must be traceable per invitation
- Resend capability for failed/expired

#### D. Tests & Reports
**Purpose:** "What happened, what's pending, what's usable?"

**Top-level Filters:**
- Assessment Type (dropdown)
- Status: Invited / In Progress / Completed / Report Ready

**Sub-tabs per Assessment Type:**
- AOIO
- Leadership
- (future types)

**Each sub-tab shows:**

| Column | Description |
|--------|-------------|
| Candidate | Name + Email |
| Attempt ID | Unique reference |
| Status | Badge with color |
| Started At | DateTime |
| Completed At | DateTime |
| Score / Band | If completed |
| Report Status | Pending / Generated / Released |
| Actions | View Details / Download Report / Regenerate |

**Report Release Logic:**

| Rule | Behavior |
|------|----------|
| Immediate | Report available to admin on completion |
| Delayed (X days) | Report unlocks X days after completion |
| Manual | Admin must click "Release" |

**Candidate-facing release** (sending report to candidate) is separate action.

---

## Module 3: Test Management

### Purpose
Admin-only module for creating and managing assessment templates.

### 3.1 Test Library View

**Columns:**
| Column | Description |
|--------|-------------|
| Test Name | e.g., "AOIO v2.1" |
| Type | AOIO / Leadership / Custom |
| Version | Semantic versioning |
| Status | Draft / Active / Archived |
| Questions | Count |
| Time Limit | HH:MM |
| Last Modified | DateTime |
| Actions | Edit / Duplicate / Archive |

**Filters:**
- Type
- Status

### 3.2 Test Builder

**Sections:**

#### A. Basic Info
- Test Name
- Test Type (AOIO, Leadership, Custom)
- Version
- Description
- Status

#### B. Configuration
- Time Limit (minutes)
- Questions per page
- Allow skip
- Allow review before submit
- Randomize questions (Yes/No)
- Randomize options (Yes/No)

#### C. Instructions
- Rich text editor
- Preview mode

#### D. Question Bank

**Question Data Model:**

| Field | Type | Notes |
|-------|------|-------|
| `id` | UUID | |
| `testId` | UUID | FK |
| `questionText` | String | |
| `questionType` | Enum | Likert / MCQ / Text |
| `options` | Array | For Likert/MCQ |
| `pillar` | String | For AOIO: Alignment/Openness/Initiative/Ownership |
| `weight` | Number | Scoring weight |
| `order` | Number | Display order |
| `isReversed` | Boolean | Reverse scoring |

**Question Types:**
1. **Likert Scale** - 5 options (Strongly Disagree → Strongly Agree)
2. **Multiple Choice** - Single correct answer
3. **Text Response** - Open-ended (future)

**UI Features:**
- Add question (form)
- Reorder (drag-drop)
- Edit inline
- Delete with confirmation
- Import from Excel

#### E. Scoring & Bands

**For AOIO (from PDF spec):**

| Band | Score Range | Interpretation |
|------|-------------|----------------|
| Very High | 85-100 | Exceptional alignment |
| High | 70-84 | Strong performance |
| Medium-High | 55-69 | Adequate with growth areas |
| Medium | 40-54 | Development needed |
| Low | 0-39 | Significant concerns |

**Pillar Scores:**
- Each pillar calculated separately
- Overall = weighted average

**Configurable per test:**
- Band thresholds
- Pillar weights
- Interpretation text per band

#### F. Report Template
- Which sections to include
- Text blocks mapped to score ranges
- Branding options (logo, colors)

### 3.3 Duplication Logic

**When duplicating a test:**
1. Creates copy with "-copy" suffix
2. Status = Draft
3. Version = Original + ".1"
4. All questions copied
5. All scoring rules copied
6. Admin can modify freely
7. Save as new version

**Immutability Rule:**
Once a test has been used in any workshop, it becomes immutable. Only duplication allowed.

---

## Module 4: Take Assessment

### Purpose
Candidate-facing, minimal, secure assessment interface.

### 4.1 Access Flow

```
Landing Page
    ↓
Enter Access Key
    ↓
Validate (Key + Workshop Active + Not Expired + Not Completed)
    ↓
Instructions Screen
    ↓
Start Assessment
    ↓
Question Flow
    ↓
Review Screen
    ↓
Submit
    ↓
Completion Screen
```

### 4.2 Access Validation

**Checks:**
1. Access key exists
2. Linked to valid invitation
3. Workshop status = Active
4. Current time within workshop window
5. Invitation not already completed
6. Invitation not expired

**Error Messages:**
- Invalid key → "Access key not recognized"
- Workshop closed → "This assessment is no longer available"
- Already completed → "You have already completed this assessment"

### 4.3 Anti-Misuse Controls

**Per SEAL requirement - for credibility, not cheating prevention:**

| Control | Implementation |
|---------|----------------|
| Disable right-click | `oncontextmenu` handler |
| Disable copy/paste | CSS `user-select: none` + JS handlers |
| Disable print | CSS `@media print { display: none }` |
| Fullscreen mode | Request on start, warn on exit |
| Tab switch warning | `visibilitychange` event → modal warning |
| Time tracking | Log time per question |

### 4.4 Assessment Interface

**Components:**
- Progress Header (timer + progress bar)
- Question Card (current question)
- Question Navigator (grid for jump)
- Navigation (Previous / Next / Review)

**State Persistence:**
- Save to localStorage on each answer
- Save to server every 30 seconds
- Resume capability if browser closed

### 4.5 Attempt Data Model

| Field | Type | Notes |
|-------|------|-------|
| `id` | UUID | |
| `invitationId` | UUID | FK |
| `candidateId` | UUID | FK |
| `workshopId` | UUID | FK |
| `assessmentTypeId` | UUID | FK |
| `status` | Enum | Started / In Progress / Completed / Abandoned |
| `startedAt` | DateTime | |
| `completedAt` | DateTime | |
| `timeSpentSeconds` | Number | Total time |
| `responses` | JSON | Array of {questionId, response, timeSpent} |
| `rawScore` | Number | Calculated on submit |
| `pillarScores` | JSON | Per-pillar breakdown |
| `overallBand` | String | |
| `metadata` | JSON | Browser, IP, warnings |

---

## Data Model Summary

```
Client (1) ─────────────── (*) Candidate
   │                            │
   │                            │
   └──── (*) Workshop ──────────┘
              │         (many-to-many via Invitation)
              │
              ├──── (*) Invitation
              │           │
              │           └──── (1) Attempt
              │                      │
              │                      └──── (1) Report
              │
              └──── (*) AssessmentType (selected from Test Library)


Test (from Test Management)
   │
   ├──── (*) Question
   │
   └──── ScoringRules / BandThresholds
```

---

## UI/UX Structure

### Navigation (Sidebar)

```
┌─────────────────────────┐
│  SEAL Assessment        │
│  ─────────────────────  │
│  📊 Dashboard           │
│  🏢 Clients             │
│  📝 Test Management     │
│  ▶️  Take Assessment     │
│  ⚙️  Settings           │
└─────────────────────────┘
```

### Page Hierarchy

```
/admin/dashboard
/admin/clients
/admin/clients/:clientId
/admin/clients/:clientId/workshops/:workshopId
/admin/tests
/admin/tests/:testId
/admin/tests/new
/assessment/access
/assessment/:invitationId/instructions
/assessment/:invitationId/quiz
/assessment/:invitationId/review
/assessment/:invitationId/complete
```

---

## Implementation Priority (Recommended Order)

### Phase 1A: Foundation
1. ✅ Sidebar navigation update (4 modules)
2. Data models finalized
3. Client CRUD (list + add + view)
4. Client Overview tab

### Phase 1B: Candidate Management
5. Candidates tab (manual add)
6. Candidates Excel upload
7. Candidate edit/deactivate

### Phase 1C: Workshop Core
8. Workshop list within client
9. Workshop creation
10. Workshop Overview sub-tab
11. Workshop Timeline sub-tab

### Phase 1D: Invitation Flow
12. Invitation sub-tab UI
13. Candidate selection
14. Assessment assignment
15. Email dispatch (mock first, then real)

### Phase 1E: Assessment Taking
16. Access gate with validation
17. Assessment flow (already exists for AOIO)
18. Anti-misuse controls
19. Attempt persistence

### Phase 1F: Reports
20. Tests & Reports sub-tab
21. Report generation logic
22. Report release rules
23. PDF export

### Phase 1G: Test Management
24. Test library view
25. Test builder (basic)
26. Question management
27. Scoring configuration
28. Test duplication

### Phase 1H: Dashboard
29. Dashboard widgets
30. Real-time data connections

---

## Technical Decisions

### Frontend
- React 18 + Vite (current stack)
- React Router for navigation
- Framer Motion for animations
- Radix UI for accessible primitives
- Custom CSS (maintain current approach)

### Backend (Recommended for Phase-1)
- Supabase (PostgreSQL + Auth + Storage + Realtime)
- Row Level Security for client isolation
- Edge Functions for email dispatch

### State Management
- React Context for assessment state (current)
- Consider Zustand for complex state in future

### Email Service
- Resend or SendGrid for transactional emails
- Templates for: Invitation, Reminder, Report Ready

---

## Security Considerations

1. **Client Isolation**: Clients must never see other clients' data
2. **Assessment Integrity**: Anti-misuse controls enforced
3. **Access Keys**: Cryptographically random, single-use
4. **Report Access**: Only authorized admin/candidate
5. **Audit Trail**: All actions logged

---

## Questions to Resolve Before Implementation

1. **Email Service**: Which provider? (Resend recommended)
2. **PDF Generation**: Client-side or server-side?
3. **AOIO Scoring Logic**: Confirm band thresholds from PDF
4. **Branding**: SEAL logo and color scheme for reports?
5. **Multi-language**: Required for Phase-1?

---

## Next Steps

1. Review and approve this specification
2. Finalize data models
3. Set up Supabase project (or chosen backend)
4. Begin implementation in priority order

---

*Document Version: 1.0*
*Created: January 2026*
*Status: Draft - Pending Approval*
