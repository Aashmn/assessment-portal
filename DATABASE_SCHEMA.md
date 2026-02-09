# SEAL Assessment Portal - Database Schema Documentation

## Overview
This document maps all data points in the application, their current storage method, and the MongoDB schema design.

---

## Current Storage Methods
| Method | Location | Usage |
|--------|----------|-------|
| **Mock JS Files** | `src/data/*.js` | Frontend display (clientsData, mockData, m3mData, testData) |
| **localStorage** | Browser | Test Management persistence (`seal_tests_data`) |
| **Server Models** | `server/models/*.js` | MongoDB schemas (partially implemented) |

---

## Entity Relationship Diagram (Text)
```
Client (1) ──────< (N) Candidate
   │
   └────< (N) Workshop
              │
              ├────< (N) WorkshopCandidate >──── Candidate
              │
              └────< (N) AssessmentVersion (via assessmentVersions[])
                          │
                          ├────< (N) Question
                          ├────< (N) AnswerScale
                          ├────< (N) BandDefinition
                          └────< (N) PillarScoreRule

WorkshopCandidate (1) ────< (N) AssessmentAssignment
                                    │
                                    ├────< (N) AssessmentResponse
                                    ├────< (N) AssessmentResult
                                    └────< (1) Report
```

---

## 1. CLIENT
**Current Storage:** `mockData.js` → `clientsData[]`, `m3mData.js` → `m3mClient`
**Server Model:** `Client.js` ✅ EXISTS

### Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `name` / `companyName` | String | ✅ | Company name |
| `industry` | Enum | No | Technology, Financial Services, Healthcare, etc. |
| `companySize` / `organizationSize` | Enum | No | 1-50, 51-200, 201-500, 501-1000, 1000+ |
| `primaryContactName` | String | No | Main contact person |
| `primaryContactEmail` | String | No | Contact email |
| `primaryContactPhone` | String | No | Contact phone |
| `timezone` | String | No | Default: Asia/Kolkata |
| `country` | String | No | Default: India |
| `status` | Enum | No | active, inactive, archived |
| `defaultReportDelayDays` | Number | No | Days to delay report release |
| `createdAt` | Date | Auto | Timestamp |
| `updatedAt` | Date | Auto | Timestamp |

### Virtual Fields
- `candidateCount` - Count of candidates for this client
- `workshopCount` - Count of workshops for this client

---

## 2. CANDIDATE
**Current Storage:** `mockData.js` → `candidatesData[]`, `m3mData.js` → `m3mCandidates[]`
**Server Model:** `Candidate.js` ✅ EXISTS

### Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `clientId` | ObjectId | ✅ | Reference to Client |
| `name` / `fullName` | String | ✅ | Full name |
| `email` | String | No | Email (unique per client) |
| `employeeId` | String | No | Employee ID |
| `designation` | String | No | Job title |
| `department` | String | No | Department name |
| `phone` | String | No | Phone number |
| `managerName` | String | No | Reporting manager |
| `location` | String | No | Work location |
| `grade` | String | No | Employee grade/level |
| `status` | Enum | No | active, archived |
| `createdAt` | Date | Auto | Timestamp |
| `updatedAt` | Date | Auto | Timestamp |

---

## 3. WORKSHOP
**Current Storage:** `mockData.js` → `workshopsData[]`, `m3mData.js` → `m3mWorkshop`
**Server Model:** `Workshop.js` ✅ EXISTS

### Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `clientId` | ObjectId | ✅ | Reference to Client |
| `name` | String | ✅ | Workshop name |
| `description` | String | No | Description |
| `startDatetime` / `startDate` | Date | ✅ | Start date |
| `endDatetime` / `endDate` | Date | ✅ | End date |
| `assessmentVersions` | [ObjectId] | No | References to AssessmentVersion |
| `assessmentTypes` | [String] | No | ['aoio', 'leadership'] - LEGACY |
| `reportReleaseRule` | Enum | No | IMMEDIATE, AFTER_X_DAYS, MANUAL |
| `reportDelayDays` | Number | No | Days to delay (if AFTER_X_DAYS) |
| `status` | Enum | No | DRAFT, ACTIVE, CLOSED |
| `createdAt` | Date | Auto | Timestamp |
| `updatedAt` | Date | Auto | Timestamp |

---

## 4. WORKSHOP_CANDIDATE (Junction Table)
**Current Storage:** Derived from `invitationsData[]`
**Server Model:** `WorkshopCandidate.js` ✅ EXISTS

### Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `workshopId` | ObjectId | ✅ | Reference to Workshop |
| `candidateId` | ObjectId | ✅ | Reference to Candidate |
| `invitedAt` | Date | No | When invitation was sent |
| `status` | Enum | No | NOT_INVITED, INVITED, IN_PROGRESS, COMPLETED |
| `createdAt` | Date | Auto | Timestamp |
| `updatedAt` | Date | Auto | Timestamp |

---

## 5. ASSESSMENT (Test Type Definition)
**Current Storage:** `mockData.js` → `assessmentTypes[]`
**Server Model:** `Assessment.js` ✅ EXISTS

### Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `name` | String | ✅ | Assessment name (e.g., "AOIO") |
| `code` | String | ✅ | Unique code (e.g., "AOIO") |
| `description` | String | No | Description |
| `type` | Enum | No | INTERNAL, EXTERNAL |
| `pillars` | [String] | No | ALIGNMENT, OPENNESS, etc. |
| `createdAt` | Date | Auto | Timestamp |
| `updatedAt` | Date | Auto | Timestamp |

---

## 6. ASSESSMENT_VERSION (Test Configuration)
**Current Storage:** `testData.js` → `testsData[]`, localStorage `seal_tests_data`
**Server Model:** `AssessmentVersion.js` ✅ EXISTS

### Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `assessmentId` | ObjectId | ✅ | Reference to Assessment |
| `versionNumber` | String | ✅ | Version (e.g., "1.0", "2.0") |
| `instructions` | String | No | Test instructions |
| `timeLimitMinutes` | Number | ✅ | Time limit in minutes |
| `allowCopyPaste` | Boolean | No | Default: false |
| `allowPrint` | Boolean | No | Default: false |
| `allowRightClick` | Boolean | No | Default: false |
| `allowTabSwitch` | Boolean | No | Default: false |
| `tabSwitchWarningLimit` | Number | No | Default: 3 |
| `questionsPerPage` | Number | No | Default: 1 |
| `allowSkip` | Boolean | No | Default: true |
| `allowReview` | Boolean | No | Default: true |
| `randomizeQuestions` | Boolean | No | Default: false |
| `randomizeOptions` | Boolean | No | Default: false |
| `status` | Enum | No | DRAFT, ACTIVE, ARCHIVED |
| `createdAt` | Date | Auto | Timestamp |
| `updatedAt` | Date | Auto | Timestamp |

### Additional Fields from testData.js (Need to add to model)
| Field | Type | Description |
|-------|------|-------------|
| `userAccessDuration` | Number | Days user can access after invite |
| `escapeVelocity.enabled` | Boolean | Whether escape velocity is enabled |
| `escapeVelocity.threshold` | Number | Threshold percentage |

---

## 7. QUESTION
**Current Storage:** `m3mData.js` → `aoioQuestions[]`, `testData.js` → `testsData[].questions[]`
**Server Model:** `Question.js` ✅ EXISTS

### Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `assessmentVersionId` | ObjectId | ✅ | Reference to AssessmentVersion |
| `questionNumber` | Number | ✅ | Question number |
| `questionText` / `text` | String | ✅ | Question text |
| `pillar` | Enum | ✅ | ALIGNMENT, OPENNESS, INITIATIVE, OWNERSHIP |
| `isReverseScored` / `isReversed` | Boolean | No | Default: false |
| `displayOrder` / `order` | Number | ✅ | Display order |
| `category` | String | No | Category code (A, O, I, OW) |
| `isDeleted` | Boolean | No | Soft delete flag |
| `createdAt` | Date | Auto | Timestamp |
| `updatedAt` | Date | Auto | Timestamp |

---

## 8. ANSWER_SCALE (Likert Scale)
**Current Storage:** `testData.js` → `LIKERT_SCALE[]`, `m3mData.js` → `aoioScoringCriteria.responseOptions[]`
**Server Model:** `AnswerScale.js` ✅ EXISTS

### Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `assessmentVersionId` | ObjectId | ✅ | Reference to AssessmentVersion |
| `label` | String | ✅ | Display label (Never, Rarely, Sometimes, Always) |
| `value` | Number | ✅ | Score value (0, 1, 2, 3) |
| `reversedValue` | Number | ✅ | Reversed score (3, 2, 1, 0) |
| `displayOrder` | Number | ✅ | Display order |
| `createdAt` | Date | Auto | Timestamp |
| `updatedAt` | Date | Auto | Timestamp |

---

## 9. BAND_DEFINITION (Behavioral Bands)
**Current Storage:** `testData.js` → `BEHAVIORAL_BANDS{}`, `m3mData.js` → `aoioScoringCriteria.pillarBands{}`
**Server Model:** `BandDefinition.js` ✅ EXISTS

### Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `assessmentVersionId` | ObjectId | ✅ | Reference to AssessmentVersion |
| `pillar` | Enum | ✅ | ALIGNMENT, OPENNESS, etc. |
| `bandName` | Enum | ✅ | HOSTILE, PASSIVE, PARTICIPATIVE, COLLABORATIVE |
| `minScore` | Number | ✅ | Minimum score for this band |
| `maxScore` | Number | ✅ | Maximum score for this band |
| `interpretationText` | String | No | Band interpretation |
| `recommendationText` | String | No | Recommendation text |
| `recommendedActions` | [String] | No | List of recommended actions |
| `color` | String | No | Display color (e.g., #dc2626) |
| `createdAt` | Date | Auto | Timestamp |
| `updatedAt` | Date | Auto | Timestamp |

---

## 10. PILLAR_SCORE_RULE
**Current Storage:** Derived from `testData.js` → `testsData[].scoring.pillars[]`
**Server Model:** `PillarScoreRule.js` ✅ EXISTS

### Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `assessmentVersionId` | ObjectId | ✅ | Reference to AssessmentVersion |
| `pillar` | Enum | ✅ | ALIGNMENT, OPENNESS, etc. |
| `minScore` | Number | ✅ | Minimum possible score |
| `maxScore` | Number | ✅ | Maximum possible score |
| `questionCount` | Number | ✅ | Number of questions for this pillar |
| `createdAt` | Date | Auto | Timestamp |
| `updatedAt` | Date | Auto | Timestamp |

---

## 11. ASSESSMENT_ASSIGNMENT (Invitation)
**Current Storage:** `mockData.js` → `invitationsData[]`, `clientsData.js` → `invitationsData[]`
**Server Model:** `AssessmentAssignment.js` ✅ EXISTS

### Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `workshopCandidateId` | ObjectId | ✅ | Reference to WorkshopCandidate |
| `assessmentVersionId` | ObjectId | ✅ | Reference to AssessmentVersion |
| `accessCode` | String | Auto | Unique access code (e.g., "AOIO-TC001-2024") |
| `accessLink` | String | Auto | Access URL |
| `accessStart` | Date | ✅ | When access begins |
| `accessEnd` | Date | ✅ | When access expires |
| `status` | Enum | No | ASSIGNED, STARTED, SUBMITTED, EXPIRED |
| `startedAt` | Date | No | When candidate started |
| `submittedAt` | Date | No | When candidate submitted |
| `timeSpentSeconds` | Number | No | Time spent in seconds |
| `tabSwitchCount` | Number | No | Number of tab switches |
| `metadata.browser` | String | No | Browser info |
| `metadata.ip` | String | No | IP address |
| `metadata.userAgent` | String | No | User agent |
| `createdAt` | Date | Auto | Timestamp |
| `updatedAt` | Date | Auto | Timestamp |

---

## 12. ASSESSMENT_RESPONSE (Individual Answers)
**Current Storage:** `mockData.js` → `attemptsData[].responses[]`
**Server Model:** `AssessmentResponse.js` ✅ EXISTS

### Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `assignmentId` | ObjectId | ✅ | Reference to AssessmentAssignment |
| `questionId` | ObjectId | ✅ | Reference to Question |
| `selectedValue` | Number | ✅ | Selected answer value (0-3) |
| `adjustedScore` | Number | ✅ | Score after reverse adjustment |
| `answeredAt` | Date | No | When answered |
| `createdAt` | Date | Auto | Timestamp |
| `updatedAt` | Date | Auto | Timestamp |

---

## 13. ASSESSMENT_RESULT (Pillar Scores)
**Current Storage:** `mockData.js` → `attemptsData[].pillarScores{}`
**Server Model:** `AssessmentResult.js` ✅ EXISTS

### Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `assignmentId` | ObjectId | ✅ | Reference to AssessmentAssignment |
| `pillar` | Enum | ✅ | ALIGNMENT, OPENNESS, etc. |
| `rawScore` | Number | ✅ | Raw score for this pillar |
| `maxPossibleScore` | Number | ✅ | Maximum possible score |
| `percentageScore` | Number | Auto | Calculated percentage |
| `bandName` | Enum | ✅ | HOSTILE, PASSIVE, etc. |
| `interpretationText` | String | No | Interpretation for this band |
| `recommendedActions` | [String] | No | Recommended actions |
| `calculatedAt` | Date | No | When calculated |
| `createdAt` | Date | Auto | Timestamp |
| `updatedAt` | Date | Auto | Timestamp |

---

## 14. REPORT
**Current Storage:** `mockData.js` → `reportsData[]`, `clientsData.js` → `reportsData[]`
**Server Model:** `Report.js` ✅ EXISTS

### Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `assignmentId` | ObjectId | ✅ | Reference to AssessmentAssignment |
| `reportType` | Enum | No | INDIVIDUAL, MANAGEMENT, COHORT |
| `templateVersion` | String | No | Template version |
| `generatedAt` | Date | No | When generated |
| `releasedAt` | Date | No | When released to candidate |
| `status` | Enum | No | GENERATED, RELEASED, ARCHIVED |
| `sections.executiveSummary` | String | No | Executive summary text |
| `sections.strengths` | [String] | No | List of strengths |
| `sections.watchOuts` | [String] | No | Areas to watch |
| `sections.recommendations` | [String] | No | Recommendations |
| `sections.pillarDetails` | [Object] | No | Per-pillar details |
| `filePath` | String | No | PDF file path |
| `htmlBlob` | String | No | HTML content |
| `createdAt` | Date | Auto | Timestamp |
| `updatedAt` | Date | Auto | Timestamp |

---

## 15. ACTIVITY_LOG (NEW - Needs to be created)
**Current Storage:** `mockData.js` → `activityData[]`, `clientsData.js` → `activityData[]`
**Server Model:** ❌ MISSING

### Fields
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `clientId` | ObjectId | No | Reference to Client (if applicable) |
| `workshopId` | ObjectId | No | Reference to Workshop (if applicable) |
| `candidateId` | ObjectId | No | Reference to Candidate (if applicable) |
| `userId` | String | No | User who performed action |
| `type` | Enum | ✅ | client_created, candidate_added, invitation_sent, etc. |
| `description` | String | ✅ | Human-readable description |
| `metadata` | Object | No | Additional context data |
| `timestamp` | Date | ✅ | When action occurred |
| `createdAt` | Date | Auto | Timestamp |

---

## Summary: Collections Needed

| # | Collection | Server Model | Status |
|---|------------|--------------|--------|
| 1 | `clients` | Client.js | ✅ Ready |
| 2 | `candidates` | Candidate.js | ✅ Ready |
| 3 | `workshops` | Workshop.js | ✅ Ready |
| 4 | `workshopcandidates` | WorkshopCandidate.js | ✅ Ready |
| 5 | `assessments` | Assessment.js | ✅ Ready |
| 6 | `assessmentversions` | AssessmentVersion.js | ✅ Ready (needs minor updates) |
| 7 | `questions` | Question.js | ✅ Ready |
| 8 | `answerscales` | AnswerScale.js | ✅ Ready |
| 9 | `banddefinitions` | BandDefinition.js | ✅ Ready |
| 10 | `pillarscoreRules` | PillarScoreRule.js | ✅ Ready |
| 11 | `assessmentassignments` | AssessmentAssignment.js | ✅ Ready |
| 12 | `assessmentresponses` | AssessmentResponse.js | ✅ Ready |
| 13 | `assessmentresults` | AssessmentResult.js | ✅ Ready |
| 14 | `reports` | Report.js | ✅ Ready |
| 15 | `activitylogs` | **MISSING** | ❌ Need to create |

---

## Action Items

### 1. Create Missing Model
- [ ] `ActivityLog.js` - For tracking all system activities

### 2. Update Existing Models
- [ ] `AssessmentVersion.js` - Add `userAccessDuration`, `escapeVelocity` fields
- [ ] `Question.js` - Add `isDeleted` field for soft delete

### 3. Seed Data Migration
- [ ] Create seed scripts to migrate mock data to MongoDB
- [ ] M3M client and 40 candidates
- [ ] AOIO questions (24 questions)
- [ ] Behavioral bands and interpretations

### 4. API Routes Needed
- [ ] `/api/clients` - CRUD for clients
- [ ] `/api/candidates` - CRUD for candidates
- [ ] `/api/workshops` - CRUD for workshops
- [ ] `/api/tests` - CRUD for assessment versions (Test Management)
- [ ] `/api/assignments` - Manage invitations
- [ ] `/api/assessments` - Take assessment flow
- [ ] `/api/reports` - Generate and retrieve reports

---

## End-to-End Workflow Data Flow

```
1. ADMIN: Create Client
   └─> Client collection

2. ADMIN: Add Candidates (or import from Excel)
   └─> Candidate collection (linked to Client)

3. ADMIN: Create Test (Assessment Version)
   └─> Assessment + AssessmentVersion + Questions + AnswerScale + BandDefinition

4. ADMIN: Create Workshop
   └─> Workshop collection (linked to Client + AssessmentVersions)

5. ADMIN: Add Candidates to Workshop
   └─> WorkshopCandidate collection

6. ADMIN: Send Invitations
   └─> AssessmentAssignment collection (generates access codes)

7. CANDIDATE: Access Assessment
   └─> Update AssessmentAssignment (startedAt, status=STARTED)

8. CANDIDATE: Answer Questions
   └─> AssessmentResponse collection (per question)

9. CANDIDATE: Submit Assessment
   └─> Calculate AssessmentResult (per pillar)
   └─> Generate Report
   └─> Update AssessmentAssignment (submittedAt, status=SUBMITTED)

10. ADMIN: View Reports
    └─> Query Report collection
    └─> Release reports based on Workshop rules
```
