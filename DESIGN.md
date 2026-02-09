# SEAL Assessment Platform - Design Document

## Overview

SEAL (Skope Executive Assessment Library) is a comprehensive assessment management platform designed for business leaders and professionals. The platform enables organizations to administer, track, and analyze leadership assessments, personality evaluations, and professional development tools.

## Application Architecture

### Technology Stack
- **Framework**: React 18.3+ with Vite
- **Routing**: React Router DOM v7
- **Animation**: Framer Motion
- **UI Components**: Radix UI (Dialog, Dropdown Menu, Separator)
- **Icons**: Lucide React
- **Styling**: Custom CSS with utility classes
- **Font**: Ubuntu (Google Fonts)

### Core Structure
```
/src
  /components       # Reusable UI components
  /pages           # Page-level components
  /context         # React Context providers
  /constants       # Static data and configurations
  /data            # Mock/sample data
  /assets          # Static assets
```

## Design System

### Color Palette

#### Primary Colors
- **Primary Red**: `#dc2626` (Main brand color)
- **Primary Red Dark**: `#b91c1c` (Hover states, gradients)
- **White**: `#ffffff` (Backgrounds)
- **Black**: `#000000` (Primary text)

#### Secondary Colors
- **Gray 50**: `#f9fafb` (Backgrounds)
- **Gray 100**: `#f3f4f6` (Cards, panels)
- **Gray 200**: `#e5e7eb` (Borders, dividers)
- **Gray 300**: `#d1d5db` (Disabled states)
- **Gray 500**: `#737373` (Secondary text)
- **Gray 600**: `#525252` (Tertiary text)
- **Gray 900**: `#a3a3a3` (Muted text)

#### Accent Colors
- **Blue**: `#2563eb` (Info, links)
- **Green**: `#16a34a` (Success, active states)
- **Yellow**: `#eab308` (Warnings, highlights)
- **Purple**: `#9333ea` (Alternative accents)
- **Amber**: `#fbbf24` (Recommendations)

### Typography

#### Font Family
- Primary: Ubuntu (400, 500, 600, 700 weights)
- Fallback: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif

#### Font Sizes
- **Hero Headline**: 56px / 40px (mobile)
- **Page Title Large**: 32px
- **Section Title**: 24-28px
- **Card Title**: 18-20px
- **Body Text**: 14-15px
- **Small Text**: 12-13px
- **Tiny Text**: 11px

#### Font Weights
- Light: 300 (rarely used)
- Regular: 400 (body text)
- Medium: 500 (emphasis)
- Semibold: 600 (labels, buttons)
- Bold: 700 (headings, titles)

### Spacing System
Based on 8px grid system:
- 4px (0.25rem) - Minimal spacing
- 8px (0.5rem) - Tight spacing
- 12px (0.75rem) - Compact spacing
- 16px (1rem) - Standard spacing
- 20px (1.25rem) - Comfortable spacing
- 24px (1.5rem) - Section spacing
- 32px (2rem) - Large spacing
- 40px (2.5rem) - XL spacing
- 48px (3rem) - XXL spacing
- 64px (4rem) - Hero spacing
- 80px (5rem) - Extra large spacing

### Border Radius
- Small: 6-8px (badges, small elements)
- Medium: 10-12px (buttons, inputs)
- Large: 16-20px (cards, panels)
- Extra Large: 24px (modals, hero sections)
- Full: 9999px (circles, pills)

### Shadows
- **Small**: `0 2px 8px rgba(0, 0, 0, 0.04)` - Cards at rest
- **Medium**: `0 4px 16px rgba(0, 0, 0, 0.08)` - Hover states
- **Large**: `0 8px 24px rgba(0, 0, 0, 0.12)` - Active/elevated cards
- **XL**: `0 20px 60px rgba(0, 0, 0, 0.12)` - Deep elevation
- **Colored**: `0 4px 16px rgba(220, 38, 38, 0.3)` - Primary buttons

## Navigation Structure

### Main Navigation
1. **Dashboard** - Overview and analytics
2. **Clients** - Client organization management
3. **Take Assessments** - Assessment catalog and execution
4. **Test Management** - Assessment configuration
5. **Attempts & Reports** - Results and analytics
6. **Settings** - System configuration

### Layout Components

#### Sidebar
- Fixed left sidebar (260px wide)
- Logo and branding at top
- Vertical navigation menu
- Active state indicators
- Mobile: Transforms to off-canvas drawer

#### Header
- Fixed top header (80px height)
- Responsive hamburger menu (mobile)
- Page title
- Search bar (280px, expands to 320px on focus)
- User profile dropdown

#### Content Area
- Responsive padding (32px desktop, 24px mobile)
- Max-width constraints where appropriate
- Scrollable main content

## Pages & Features

### 1. Take Assessments (Home/Landing Page)
**Route**: `/admin/assessments`

#### Sections
1. **Hero Section**
   - Headline: "Understand How You Lead. Decide. Grow."
   - Subtext explaining SEAL's purpose
   - CTA buttons (Start Assessment, View All)

2. **Credibility Strip**
   - 3 trust indicators with checkmarks
   - Horizontal layout (vertical on mobile)

3. **Recommended Assessment Block** (shown for new users)
   - Highlighted Leadership Assessment
   - Yellow/amber gradient background
   - Outcome preview list
   - Prominent CTA button

4. **Assessment Categories**
   - Grid of assessment cards (2 columns desktop, 1 on mobile)
   - Each card shows:
     - Brand logo
     - Assessment title and description
     - Outcome-focused tagline
     - Focus areas
     - Stats (time, questions)
     - Action button
   - Two types: Built-in (internal) and Redirect (external)

5. **Journey Preview**
   - 3-step process visualization
   - Circular icons with gradients
   - "Complete → Receive → Apply" flow

6. **Differentiators**
   - 2x2 grid (1 column on mobile)
   - Icon + text cards
   - Explains SEAL's unique approach

7. **FAQ Accordion**
   - Expandable Q&A items
   - Animated chevron indicators

#### Assessment Cards
- **Leadership Assessment** (Built-in, Red accent)
- **AOIO Assessment** (Built-in, Blue accent)
- **Gallup CliftonStrengths** (Redirect, Green accent)
- **Mettl HR Assessment** (Redirect, Purple accent)

#### Interactions
- Hover effects with elevation changes
- Search functionality
- Modal detail views
- External link redirects

### 2. Clients Management
**Route**: `/admin/clients`

#### Features
- Client list with search
- Add new client modal
- Client cards showing:
  - Organization name and logo
  - Contact information
  - Active/inactive status
  - Number of candidates
  - Active assessments count
  - Last activity date
  - Action menu (View, Edit, Archive)

#### Add Client Modal
- Organization Details section
- Primary Contact section
- Form validation
- Cancel/Submit actions

### 3. Client Detail Page
**Route**: `/admin/clients/:clientId`

#### Header
- Back button to clients list
- Client name and status
- Action buttons (Add Candidate, Send Email, Export)

#### Tabs
1. **Overview**
   - Key metrics (4 metric cards)
   - Organization details
   - Contact information
   - Active assessments list
   - Recent activity feed

2. **Candidates**
   - Candidates table
   - Add candidate functionality
   - Bulk invite workflow
   - Individual candidate actions
   - Status indicators

3. **Tests & Reports**
   - Sub-tabs:
     - All Reports
     - Completed
     - In Progress
     - Not Started
   - Report list with metadata
   - Export functionality
   - View detailed reports

4. **Management Report**
   - Sidebar navigation (sticky)
   - Report sections:
     - Executive Summary
     - Aggregate Performance
     - Pillar Analysis
     - Recommendations
     - Action Plan
   - Visual score cards
   - Performance bars
   - Downloadable report

### 4. Assessment Flow (AOIO Example)

#### Step 1: Access Gate
**Route**: `/admin/assessments/aoio/access`
- Assessment introduction
- Access code entry (if required)
- Brand logo and description
- Begin button

#### Step 2: Instructions
**Route**: `/admin/assessments/aoio/instructions`
- Detailed instructions
- Time estimate
- Important notes
- Navigation tips
- Start quiz button

#### Step 3: Assessment Wizard
**Route**: `/admin/assessments/aoio/quiz`
- **Progress Header**
  - Time elapsed indicator
  - Question counter (e.g., "Question 3 of 24")
  - Progress bar with segments
  - Save & Exit button

- **Question Card**
  - Question text
  - Image (if applicable)
  - Multiple choice options (A, B, C, D)
  - Selected state indication
  - Hover effects

- **Navigation Footer**
  - Previous button (disabled on Q1)
  - Question navigator (grid of numbers)
  - Next button / Review button (on last question)

- **Question States**
  - Unanswered (white background)
  - Answered (green checkmark)
  - Current (highlighted)

#### Step 4: Review & Submit
**Route**: `/admin/assessments/aoio/review`
- Overview of all answers
- Question grid with statuses
- Warning for unanswered questions
- Go back option
- Submit assessment button
- Confirmation modal

#### Step 5: Completion
**Route**: `/admin/assessments/aoio/complete`
- Success message
- Celebration icon/animation
- Next steps information
- Download/email report options
- Return to dashboard button

### 5. Placeholder Pages
- Dashboard
- Test Management
- Attempts & Reports
- Settings
- Create Assessment

## Component Library

### Buttons

#### Primary Button
- Red gradient background
- White text
- 12-16px padding
- 10-12px border radius
- Shadow with red tint
- Hover: Elevates with enhanced shadow

#### Secondary Button
- White background
- Black text
- Border
- Hover: Slight background tint

#### Icon Button
- 36x36px or 24x24px
- Transparent background
- Border on larger variant
- Hover: Background tint

#### Link Button
- No background
- Text styling
- Hover: Color change to primary

### Cards

#### Standard Card
- White background
- 1px border (rgba(0,0,0,0.08))
- 16-20px border radius
- Shadow at rest
- Hover: Elevated shadow, slight transform

#### Assessment Card
- Top accent border (4px, colored by brand)
- Brand logo (64x64px in rounded square)
- Header with title and description
- Stats grid (2 columns)
- Footer with CTA button
- Hover: Elevation and scale effects

#### Metric Card
- Icon (48x48px colored background)
- Large value (32px bold)
- Label (14px semibold)
- Description (12px muted)
- Hover: Slight elevation

### Forms

#### Input Fields
- 12-16px padding
- 1-2px border
- 8-10px border radius
- Focus: Primary color border + shadow ring

#### Labels
- 14px semibold
- Positioned above inputs
- Optional icon support

#### Form Groups
- 20px margin bottom
- Grouped related fields

#### Form Rows
- CSS Grid (2 columns)
- 16px gap
- Responsive (1 column on mobile)

### Modals/Dialogs
- Centered on screen
- 560px max width (800px for large)
- 24px border radius
- Backdrop with blur effect
- Header with title and close button
- Body with content
- Footer with actions
- Smooth animations

### Tabs
- Horizontal tab list
- Active indicator (2px underline)
- Smooth transition animations
- Tab content with fade-in effect

### Badges
- Small pill shapes (6-8px border radius)
- Multiple color variants (status-based)
- Icon support
- Uppercase optional for emphasis

### Tables
- Full width
- Alternating row backgrounds (optional)
- Header with uppercase labels
- Cell padding (20px vertical, 24px horizontal)
- Hover: Row highlight

### Dropdowns
- Radix UI powered
- Smooth animations
- Shadow and border
- Item hover states
- Separator support
- Icon support per item

## Responsive Breakpoints

### Desktop (>1024px)
- Full sidebar visible
- 2+ column grids
- Full search bar visible
- Optimal spacing

### Tablet (768px - 1024px)
- Sidebar collapses to hamburger
- 2 column grids
- Reduced spacing
- Smaller search bar

### Mobile (<768px)
- Off-canvas sidebar
- 1 column layouts
- Hamburger menu always visible
- Compact spacing
- Simplified navigation
- Hidden search on smallest screens

## Animation & Interaction

### Page Transitions
- Fade in (opacity 0 → 1)
- Slide up (translateY 10-20px → 0)
- Stagger for lists (0.1s delay increments)

### Hover States
- Scale (1 → 1.05)
- Elevation (shadow increase)
- Color transitions
- Transform Y (-2px to -4px)

### Active States
- Immediate feedback
- Scale down (0.95)
- Color change
- Shadow reduction

### Loading States
- Spinning indicators
- Opacity changes
- Disabled visual feedback

### Micro-interactions
- Button ripples (implicit via scale)
- Icon rotations (e.g., chevrons)
- Smooth color transitions (0.2-0.3s)
- Progress bar animations

## Data Models

### Client
```javascript
{
  id: string,
  name: string,
  logo: string (URL),
  contactName: string,
  contactEmail: string,
  contactPhone: string,
  status: 'active' | 'inactive' | 'archived',
  candidatesCount: number,
  activeAssessments: number,
  lastActivity: string (date),
  createdAt: string (date)
}
```

### Assessment
```javascript
{
  id: string,
  title: string,
  description: string,
  outcomeFocusedLine: string,
  type: 'Built-in' | 'Redirect',
  action: string,
  icon: Component,
  route: string (optional),
  url: string (optional),
  participants: number,
  avgTime: string,
  completionRate: number,
  features: string[],
  questions: number,
  brandLogo: string (URL),
  brandName: string,
  accentColor: string (hex),
  outcomePreview: string[] (optional),
  externalNote: string (optional)
}
```

### Candidate
```javascript
{
  id: string,
  name: string,
  email: string,
  department: string,
  status: 'invited' | 'in_progress' | 'completed',
  invitedDate: string (date),
  lastActive: string (date),
  completionRate: number,
  assignedAssessments: Assessment[]
}
```

### Question
```javascript
{
  id: number,
  pillar: string,
  text: string,
  image: string (URL, optional),
  options: Array<{
    id: string,
    text: string
  }>
}
```

### Assessment Context
```javascript
{
  currentQuestion: number,
  answers: Record<number, string>,
  startTime: number,
  elapsedTime: number,
  isComplete: boolean
}
```

## Accessibility Features

- Semantic HTML elements
- ARIA labels on interactive elements
- Focus visible styles (outline on focus-visible)
- Keyboard navigation support
- Color contrast compliance (WCAG AA)
- Responsive font sizes
- Alt text on images
- Screen reader friendly labels

## Performance Optimizations

- Vite for fast builds and HMR
- React lazy loading (potential for code splitting)
- CSS animations using transform and opacity
- Debounced search inputs
- Optimized images (external CDN)
- Minimal bundle size through tree-shaking
- Efficient re-renders with React Context

## Future Enhancements

1. **Authentication System**
   - User login/logout
   - Role-based access control
   - Session management

2. **Database Integration**
   - Supabase backend
   - Real-time data sync
   - Persistent storage

3. **Advanced Analytics**
   - Data visualizations
   - Trend analysis
   - Comparative reports

4. **Email Integration**
   - Automated invitations
   - Report delivery
   - Reminder notifications

5. **Export Functionality**
   - PDF generation
   - CSV exports
   - Custom report templates

6. **Multi-language Support**
   - Internationalization (i18n)
   - RTL language support

7. **Dark Mode**
   - Theme toggle
   - System preference detection

## Design Principles

1. **Clarity Over Complexity** - Simple, clear interfaces that guide users
2. **Professional Aesthetic** - Clean, sophisticated design suitable for business context
3. **Outcome-Focused** - Always communicate the value and results
4. **Accessible by Default** - Design for all users from the start
5. **Mobile-First Mindset** - Responsive across all devices
6. **Consistent Patterns** - Reusable components with predictable behavior
7. **Feedback-Rich** - Clear visual feedback for all interactions
8. **Data-Driven** - Surface insights, not just data points

---

**Last Updated**: January 2026
**Version**: 1.0
**Platform**: SEAL Assessment Management System
