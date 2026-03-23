-- CreateEnum
CREATE TYPE "Industry" AS ENUM ('Technology', 'Financial Services', 'Healthcare', 'Manufacturing', 'Retail', 'Consulting', 'Education', 'Government', 'Real Estate', 'Other');

-- CreateEnum
CREATE TYPE "CompanySize" AS ENUM ('1-50', '51-200', '201-500', '501-1000', '1000+');

-- CreateEnum
CREATE TYPE "ClientStatus" AS ENUM ('active', 'inactive', 'archived');

-- CreateEnum
CREATE TYPE "WorkshopStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'COMPLETED');

-- CreateEnum
CREATE TYPE "ReportReleaseRule" AS ENUM ('IMMEDIATE', 'AFTER_X_DAYS', 'MANUAL');

-- CreateEnum
CREATE TYPE "AssessmentType" AS ENUM ('INTERNAL', 'EXTERNAL');

-- CreateEnum
CREATE TYPE "AssessmentStatus" AS ENUM ('DRAFT', 'COMPLETED', 'ACTIVE', 'INACTIVE');

-- CreateEnum
CREATE TYPE "VersionStatus" AS ENUM ('DRAFT', 'ACTIVE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "Pillar" AS ENUM ('ALIGNMENT', 'OPENNESS', 'INITIATIVE', 'OWNERSHIP', 'STRATEGIC_THINKING', 'DECISION_MAKING', 'TEAM_MANAGEMENT', 'COMMUNICATION');

-- CreateEnum
CREATE TYPE "BandName" AS ENUM ('HOSTILE', 'PASSIVE', 'PARTICIPATIVE', 'COLLABORATIVE', 'GENERATE_EV', 'FOUNDATIONAL', 'EMERGING', 'DEVELOPING', 'STRONG', 'EXCEPTIONAL');

-- CreateEnum
CREATE TYPE "AssignmentStatus" AS ENUM ('ASSIGNED', 'STARTED', 'SUBMITTED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "WorkshopCandidateStatus" AS ENUM ('NOT_INVITED', 'INVITED', 'IN_PROGRESS', 'COMPLETED', 'PAUSED');

-- CreateEnum
CREATE TYPE "CandidateStatus" AS ENUM ('active', 'inactive');

-- CreateTable
CREATE TABLE "Client" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "industry" "Industry" NOT NULL DEFAULT 'Other',
    "companySize" "CompanySize" NOT NULL DEFAULT '1-50',
    "primaryContactName" VARCHAR(100),
    "primaryContactEmail" VARCHAR(255),
    "primaryContactPhone" VARCHAR(50),
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    "country" TEXT NOT NULL DEFAULT 'India',
    "status" "ClientStatus" NOT NULL DEFAULT 'active',
    "defaultReportDelayDays" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Client_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Candidate" (
    "id" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "email" VARCHAR(255),
    "employeeId" VARCHAR(100),
    "designation" VARCHAR(100),
    "department" VARCHAR(100),
    "phone" VARCHAR(50),
    "managerName" VARCHAR(200),
    "location" VARCHAR(200),
    "grade" VARCHAR(50),
    "status" "CandidateStatus" NOT NULL DEFAULT 'active',
    "accessKey" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Candidate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Workshop" (
    "id" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "description" VARCHAR(1000),
    "startDatetime" TIMESTAMP(3) NOT NULL,
    "endDatetime" TIMESTAMP(3) NOT NULL,
    "reportReleaseRule" "ReportReleaseRule" NOT NULL DEFAULT 'IMMEDIATE',
    "reportDelayDays" INTEGER,
    "status" "WorkshopStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Workshop_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkshopAssessmentVersion" (
    "id" TEXT NOT NULL,
    "workshopId" TEXT NOT NULL,
    "assessmentVersionId" TEXT NOT NULL,

    CONSTRAINT "WorkshopAssessmentVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkshopCandidate" (
    "id" TEXT NOT NULL,
    "workshopId" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "invitedAt" TIMESTAMP(3),
    "status" "WorkshopCandidateStatus" NOT NULL DEFAULT 'NOT_INVITED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WorkshopCandidate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Assessment" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "description" VARCHAR(1000),
    "type" "AssessmentType" NOT NULL DEFAULT 'INTERNAL',
    "pillars" "Pillar"[],
    "status" "AssessmentStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssessmentVersion" (
    "id" TEXT NOT NULL,
    "assessmentId" TEXT NOT NULL,
    "versionNumber" VARCHAR(20) NOT NULL,
    "instructions" VARCHAR(5000),
    "timeLimitMinutes" INTEGER NOT NULL,
    "allowCopyPaste" BOOLEAN NOT NULL DEFAULT false,
    "allowPrint" BOOLEAN NOT NULL DEFAULT false,
    "allowRightClick" BOOLEAN NOT NULL DEFAULT false,
    "allowTabSwitch" BOOLEAN NOT NULL DEFAULT false,
    "tabSwitchWarningLimit" INTEGER NOT NULL DEFAULT 3,
    "questionsPerPage" INTEGER NOT NULL DEFAULT 1,
    "allowSkip" BOOLEAN NOT NULL DEFAULT true,
    "allowReview" BOOLEAN NOT NULL DEFAULT true,
    "randomizeQuestions" BOOLEAN NOT NULL DEFAULT false,
    "randomizeOptions" BOOLEAN NOT NULL DEFAULT false,
    "status" "VersionStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AssessmentVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Question" (
    "id" TEXT NOT NULL,
    "assessmentVersionId" TEXT NOT NULL,
    "questionNumber" INTEGER NOT NULL,
    "questionText" VARCHAR(2000) NOT NULL,
    "pillar" "Pillar" NOT NULL,
    "isReverseScored" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL,
    "category" VARCHAR(50),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnswerScale" (
    "id" TEXT NOT NULL,
    "assessmentVersionId" TEXT NOT NULL,
    "label" VARCHAR(100) NOT NULL,
    "value" INTEGER NOT NULL,
    "displayOrder" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AnswerScale_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PillarScoreRule" (
    "id" TEXT NOT NULL,
    "assessmentVersionId" TEXT NOT NULL,
    "pillar" "Pillar" NOT NULL,
    "maxScore" INTEGER NOT NULL,
    "weightage" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PillarScoreRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BandDefinition" (
    "id" TEXT NOT NULL,
    "assessmentVersionId" TEXT NOT NULL,
    "pillar" "Pillar" NOT NULL,
    "bandName" "BandName" NOT NULL,
    "minScore" INTEGER NOT NULL,
    "maxScore" INTEGER NOT NULL,
    "interpretationText" VARCHAR(2000),
    "recommendationText" VARCHAR(2000),
    "recommendedActions" TEXT[],
    "color" TEXT NOT NULL DEFAULT '#6b7280',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BandDefinition_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssessmentAssignment" (
    "id" TEXT NOT NULL,
    "workshopCandidateId" TEXT NOT NULL,
    "assessmentVersionId" TEXT NOT NULL,
    "accessCode" VARCHAR(20) NOT NULL,
    "accessLink" TEXT,
    "accessStart" TIMESTAMP(3) NOT NULL,
    "accessEnd" TIMESTAMP(3) NOT NULL,
    "status" "AssignmentStatus" NOT NULL DEFAULT 'ASSIGNED',
    "startedAt" TIMESTAMP(3),
    "submittedAt" TIMESTAMP(3),
    "timeSpentSeconds" INTEGER NOT NULL DEFAULT 0,
    "tabSwitchCount" INTEGER NOT NULL DEFAULT 0,
    "browserInfo" TEXT,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AssessmentAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssessmentResponse" (
    "id" TEXT NOT NULL,
    "assignmentId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "answerValue" INTEGER NOT NULL,
    "answeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AssessmentResponse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssessmentResult" (
    "id" TEXT NOT NULL,
    "assignmentId" TEXT NOT NULL,
    "pillar" "Pillar" NOT NULL,
    "rawScore" INTEGER NOT NULL,
    "maxPossibleScore" INTEGER NOT NULL,
    "percentageScore" INTEGER,
    "bandName" "BandName" NOT NULL,
    "interpretationText" TEXT,
    "recommendedActions" TEXT[],
    "calculatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AssessmentResult_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Report" (
    "id" TEXT NOT NULL,
    "assignmentId" TEXT NOT NULL,
    "executiveSummary" TEXT,
    "strengths" TEXT[],
    "watchOuts" TEXT[],
    "recommendations" TEXT[],
    "pillarDetails" JSONB,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "releasedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ActivityLog" (
    "id" TEXT NOT NULL,
    "entityType" VARCHAR(50) NOT NULL,
    "entityId" TEXT NOT NULL,
    "action" VARCHAR(50) NOT NULL,
    "performedBy" VARCHAR(100),
    "details" JSONB,
    "ipAddress" VARCHAR(50),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ActivityLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Client_status_idx" ON "Client"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Candidate_accessKey_key" ON "Candidate"("accessKey");

-- CreateIndex
CREATE INDEX "Candidate_clientId_status_idx" ON "Candidate"("clientId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Candidate_clientId_email_key" ON "Candidate"("clientId", "email");

-- CreateIndex
CREATE INDEX "Workshop_clientId_status_idx" ON "Workshop"("clientId", "status");

-- CreateIndex
CREATE INDEX "Workshop_startDatetime_endDatetime_idx" ON "Workshop"("startDatetime", "endDatetime");

-- CreateIndex
CREATE UNIQUE INDEX "WorkshopAssessmentVersion_workshopId_assessmentVersionId_key" ON "WorkshopAssessmentVersion"("workshopId", "assessmentVersionId");

-- CreateIndex
CREATE INDEX "WorkshopCandidate_workshopId_status_idx" ON "WorkshopCandidate"("workshopId", "status");

-- CreateIndex
CREATE INDEX "WorkshopCandidate_candidateId_idx" ON "WorkshopCandidate"("candidateId");

-- CreateIndex
CREATE UNIQUE INDEX "WorkshopCandidate_workshopId_candidateId_key" ON "WorkshopCandidate"("workshopId", "candidateId");

-- CreateIndex
CREATE UNIQUE INDEX "Assessment_code_key" ON "Assessment"("code");

-- CreateIndex
CREATE INDEX "AssessmentVersion_assessmentId_status_idx" ON "AssessmentVersion"("assessmentId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "AssessmentVersion_assessmentId_versionNumber_key" ON "AssessmentVersion"("assessmentId", "versionNumber");

-- CreateIndex
CREATE INDEX "Question_assessmentVersionId_displayOrder_idx" ON "Question"("assessmentVersionId", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX "Question_assessmentVersionId_questionNumber_key" ON "Question"("assessmentVersionId", "questionNumber");

-- CreateIndex
CREATE INDEX "AnswerScale_assessmentVersionId_displayOrder_idx" ON "AnswerScale"("assessmentVersionId", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX "AnswerScale_assessmentVersionId_value_key" ON "AnswerScale"("assessmentVersionId", "value");

-- CreateIndex
CREATE UNIQUE INDEX "PillarScoreRule_assessmentVersionId_pillar_key" ON "PillarScoreRule"("assessmentVersionId", "pillar");

-- CreateIndex
CREATE INDEX "BandDefinition_assessmentVersionId_pillar_minScore_maxScore_idx" ON "BandDefinition"("assessmentVersionId", "pillar", "minScore", "maxScore");

-- CreateIndex
CREATE UNIQUE INDEX "BandDefinition_assessmentVersionId_pillar_bandName_key" ON "BandDefinition"("assessmentVersionId", "pillar", "bandName");

-- CreateIndex
CREATE UNIQUE INDEX "AssessmentAssignment_accessCode_key" ON "AssessmentAssignment"("accessCode");

-- CreateIndex
CREATE INDEX "AssessmentAssignment_status_idx" ON "AssessmentAssignment"("status");

-- CreateIndex
CREATE UNIQUE INDEX "AssessmentAssignment_workshopCandidateId_assessmentVersionI_key" ON "AssessmentAssignment"("workshopCandidateId", "assessmentVersionId");

-- CreateIndex
CREATE INDEX "AssessmentResponse_assignmentId_idx" ON "AssessmentResponse"("assignmentId");

-- CreateIndex
CREATE UNIQUE INDEX "AssessmentResponse_assignmentId_questionId_key" ON "AssessmentResponse"("assignmentId", "questionId");

-- CreateIndex
CREATE INDEX "AssessmentResult_assignmentId_idx" ON "AssessmentResult"("assignmentId");

-- CreateIndex
CREATE UNIQUE INDEX "AssessmentResult_assignmentId_pillar_key" ON "AssessmentResult"("assignmentId", "pillar");

-- CreateIndex
CREATE UNIQUE INDEX "Report_assignmentId_key" ON "Report"("assignmentId");

-- CreateIndex
CREATE INDEX "ActivityLog_entityType_entityId_idx" ON "ActivityLog"("entityType", "entityId");

-- CreateIndex
CREATE INDEX "ActivityLog_createdAt_idx" ON "ActivityLog"("createdAt");

-- AddForeignKey
ALTER TABLE "Candidate" ADD CONSTRAINT "Candidate_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Workshop" ADD CONSTRAINT "Workshop_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkshopAssessmentVersion" ADD CONSTRAINT "WorkshopAssessmentVersion_workshopId_fkey" FOREIGN KEY ("workshopId") REFERENCES "Workshop"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkshopAssessmentVersion" ADD CONSTRAINT "WorkshopAssessmentVersion_assessmentVersionId_fkey" FOREIGN KEY ("assessmentVersionId") REFERENCES "AssessmentVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkshopCandidate" ADD CONSTRAINT "WorkshopCandidate_workshopId_fkey" FOREIGN KEY ("workshopId") REFERENCES "Workshop"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkshopCandidate" ADD CONSTRAINT "WorkshopCandidate_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssessmentVersion" ADD CONSTRAINT "AssessmentVersion_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES "Assessment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_assessmentVersionId_fkey" FOREIGN KEY ("assessmentVersionId") REFERENCES "AssessmentVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnswerScale" ADD CONSTRAINT "AnswerScale_assessmentVersionId_fkey" FOREIGN KEY ("assessmentVersionId") REFERENCES "AssessmentVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PillarScoreRule" ADD CONSTRAINT "PillarScoreRule_assessmentVersionId_fkey" FOREIGN KEY ("assessmentVersionId") REFERENCES "AssessmentVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BandDefinition" ADD CONSTRAINT "BandDefinition_assessmentVersionId_fkey" FOREIGN KEY ("assessmentVersionId") REFERENCES "AssessmentVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssessmentAssignment" ADD CONSTRAINT "AssessmentAssignment_workshopCandidateId_fkey" FOREIGN KEY ("workshopCandidateId") REFERENCES "WorkshopCandidate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssessmentAssignment" ADD CONSTRAINT "AssessmentAssignment_assessmentVersionId_fkey" FOREIGN KEY ("assessmentVersionId") REFERENCES "AssessmentVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssessmentResponse" ADD CONSTRAINT "AssessmentResponse_assignmentId_fkey" FOREIGN KEY ("assignmentId") REFERENCES "AssessmentAssignment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssessmentResponse" ADD CONSTRAINT "AssessmentResponse_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssessmentResult" ADD CONSTRAINT "AssessmentResult_assignmentId_fkey" FOREIGN KEY ("assignmentId") REFERENCES "AssessmentAssignment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_assignmentId_fkey" FOREIGN KEY ("assignmentId") REFERENCES "AssessmentAssignment"("id") ON DELETE CASCADE ON UPDATE CASCADE;
