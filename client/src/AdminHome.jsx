import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import * as Separator from '@radix-ui/react-separator';
import {
  Target,
  Brain,
  TrendingUp,
  Users,
  Menu,
  Search,
  User,
  LogOut,
  Settings,
  LayoutDashboard,
  ClipboardList,
  FileText,
  Plus,
  ExternalLink,
  Clock,
  ArrowRight,
  CheckCircle,
  X,
  Check,
  Lightbulb,
  Shield,
  Eye,
  ChevronDown,
  Building2,
  PlayCircle
} from 'lucide-react';

const assessmentData = [
  {
    id: 'leadership',
    title: 'Leadership Assessment',
    description: 'A comprehensive leadership diagnostic covering strategic thinking, decision-making, team management, and communication effectiveness.',
    outcomeFocusedLine: 'Designed to help you understand how you lead today and where to focus next.',
    type: 'Built-in',
    action: 'Start Assessment',
    icon: Target,
    route: '/admin/assessments/leadership/start',
    participants: 156,
    avgTime: '35 min',
    completionRate: 94,
    features: ['Strategic Thinking', 'Team Management', 'Decision Making', 'Communication'],
    questions: 45,
    brandLogo: 'https://skopeindia.com/wp-content/uploads/2025/11/cropped-seal1-2.png',
    brandName: 'Skope India',
    accentColor: '#dc2626',
    outcomePreview: [
      'Strategic thinking patterns',
      'Decision-making approach',
      'Leadership strengths and blind spots'
    ]
  },
  {
    id: 'aoio',
    title: 'AOIO Assessment',
    description: 'An in-depth behavioral and personality assessment that maps how you think, respond, and operate across professional situations.',
    outcomeFocusedLine: 'Gain awareness of your behavioral patterns and motivational drivers at work.',
    type: 'Built-in',
    action: 'Start Assessment',
    icon: Brain,
    route: '/admin/assessments/aoio/access',
    participants: 203,
    avgTime: '30 min',
    completionRate: 89,
    features: ['Personality Traits', 'Behavioral Patterns', 'Work Style', 'Motivation'],
    questions: 24,
    brandLogo: 'https://skopeindia.com/wp-content/uploads/2025/11/cropped-seal1-2.png',
    brandName: 'Skope India',
    accentColor: '#2563eb'
  },
  {
    id: 'gallup',
    title: 'Gallup CliftonStrengths',
    description: 'Identify your dominant strengths and understand how to apply them effectively to leadership, collaboration, and performance.',
    outcomeFocusedLine: 'Discover where your natural strengths lie — and how to leverage them intentionally.',
    type: 'Redirect',
    action: 'Open External Assessment',
    icon: TrendingUp,
    url: 'https://www.gallup.com/cliftonstrengths',
    participants: 89,
    avgTime: '45 min',
    completionRate: 97,
    features: ['Talent Themes', 'Strengths Report', 'Development Focus', 'Team Dynamics'],
    questions: 177,
    brandLogo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTkotM3Sos4q4gm5NQ_qOBX6cmv9bmB-dzMlg&s',
    brandName: 'Gallup',
    accentColor: '#059669',
    externalNote: 'You will be redirected to Gallup'
  },
  {
    id: 'mettl',
    title: 'Mettl HR Assessment',
    description: 'An HR-focused assessment evaluating core people-management competencies including recruitment, compliance, and employee relations.',
    outcomeFocusedLine: 'Assess your readiness to manage people, processes, and workplace standards.',
    type: 'Redirect',
    action: 'Open External Assessment',
    icon: Users,
    url: 'https://example.com/hr-test',
    participants: 124,
    avgTime: '30 min',
    completionRate: 91,
    features: ['Recruitment', 'Compliance', 'Employee Relations', 'HR Development'],
    questions: 52,
    brandLogo: 'https://upload.wikimedia.org/wikipedia/commons/9/97/Mettl_Logo.png',
    brandName: 'Mettl',
    accentColor: '#7c3aed',
    externalNote: 'You will be redirected to Mettl'
  }
];

const credibilityData = [
  { text: 'Scientifically grounded frameworks', icon: Check },
  { text: 'Designed for business leaders and professionals', icon: Check },
  { text: 'Actionable insights, not personality labels', icon: Check }
];

const journeySteps = [
  {
    title: 'Complete the Assessment',
    description: 'Answer structured, research-backed questions',
    icon: ClipboardList
  },
  {
    title: 'Receive Your Profile',
    description: 'Clear insights into patterns, strengths, and gaps',
    icon: FileText
  },
  {
    title: 'Apply the Insights',
    description: 'Use results to guide development, coaching, or leadership actions',
    icon: Target
  }
];

const differentiators = [
  {
    text: 'Built for leadership and decision-making contexts',
    icon: Target
  },
  {
    text: 'Focused on clarity, not labels',
    icon: Eye
  },
  {
    text: 'Designed to support real development conversations',
    icon: Lightbulb
  },
  {
    text: 'Confidential and individual-centric by design',
    icon: Shield
  }
];

const faqData = [
  {
    question: 'How long do assessments take?',
    answer: 'Each assessment shows its average time upfront so you can plan accordingly.'
  },
  {
    question: 'Are results confidential?',
    answer: 'Yes. Your results are visible only to you unless explicitly shared.'
  },
  {
    question: 'Can I retake an assessment?',
    answer: 'Retake policies depend on the assessment type and program guidelines.'
  }
];

const recentActivityData = [
  { action: 'Published Leadership Assessment v2.3', timestamp: '2 hours ago', tag: 'Leadership', type: 'success' },
  { action: 'Updated scoring logic for AOIO', timestamp: '5 hours ago', tag: 'AOIO', type: 'update' },
  { action: 'Generated new assessment code: LD-2024-03', timestamp: '1 day ago', tag: 'Leadership', type: 'info' },
  { action: 'Updated Gallup redirect URL', timestamp: '2 days ago', tag: 'Gallup', type: 'update' },
  { action: 'Created new Leadership Assessment draft', timestamp: '3 days ago', tag: 'Leadership', type: 'create' }
];

const navItems = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/clients', label: 'Clients', icon: Building2 },
  { to: '/admin/tests', label: 'Test Management', icon: ClipboardList },
  { to: '/admin/assessments', label: 'Take Assessment', icon: PlayCircle, active: true }
];

function AdminHome() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [assessmentCode, setAssessmentCode] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(null);
  const [hasCompletedAssessments] = useState(false);
  const navigate = useNavigate();

  const handleAssessmentAction = (assessment) => {
    if (assessment.type === 'Redirect') {
      window.open(assessment.url, '_blank', 'noopener,noreferrer');
    } else if (assessment.type === 'Built-in' && assessment.route) {
      navigate(assessment.route);
    }
  };

  const scrollToAssessments = () => {
    document.getElementById('assessment-categories')?.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredAssessments = assessmentData.filter(a =>
    a.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="app-container">
      <aside
        className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}
      >
        <div className="sidebar-header">
          <motion.div
            className="logo"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <img
              src="https://skopeindia.com/wp-content/uploads/2025/11/cropped-seal1-2.png"
              alt="SEAL Logo"
              className="logo-image"
            />
          </motion.div>
          <p className="logo-subtitle">Admin Portal</p>
        </div>

        <nav className="nav">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.to}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={item.to}
                  className={`nav-item ${item.active ? 'nav-item-active' : ''}`}
                >
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.9 }}
                    className="nav-icon-wrapper"
                  >
                    <Icon size={20} />
                  </motion.div>
                  <span>{item.label}</span>
                  {item.active && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="active-indicator"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    />
                  )}
                </Link>
              </motion.div>
            );
          })}
        </nav>
      </aside>

      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            className="mobile-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      <div className="main">
        <motion.header
          className="header"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <motion.button
            className="hamburger"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Toggle menu"
          >
            <Menu size={24} />
          </motion.button>

          <motion.h1
            className="page-title"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Take Assessments
          </motion.h1>

          <div className="header-right">
            <motion.div
              className={`search-wrapper ${searchFocused ? 'search-focused' : ''}`}
              animate={{
                width: searchFocused ? '320px' : '280px',
                scale: searchFocused ? 1.02 : 1
              }}
              transition={{ type: 'spring', damping: 20 }}
            >
              <Search size={18} className="search-icon" />
              <input
                type="search"
                placeholder="Search assessments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                className="search-input"
                aria-label="Search assessments"
              />
            </motion.div>

            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <motion.button
                  className="profile-button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label="Admin menu"
                >
                  <div className="avatar">
                    <User size={20} />
                  </div>
                </motion.button>
              </DropdownMenu.Trigger>

              <DropdownMenu.Portal>
                <DropdownMenu.Content className="dropdown-content" sideOffset={5}>
                  <DropdownMenu.Item className="dropdown-item">
                    <User size={16} />
                    Profile
                  </DropdownMenu.Item>
                  <DropdownMenu.Item className="dropdown-item">
                    <Users size={16} />
                    Team
                  </DropdownMenu.Item>
                  <Separator.Root className="dropdown-separator" />
                  <DropdownMenu.Item className="dropdown-item logout">
                    <LogOut size={16} />
                    Logout
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        </motion.header>

        <div className="content">
          <motion.section
            className="hero-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="hero-headline">Understand How You Lead. Decide. Grow.</h1>
            <p className="hero-subtext">
              SEAL assessments are structured leadership diagnostics designed to help you understand how you think, make decisions, and operate in complex environments — with clarity, not assumptions.
            </p>
            <div className="hero-cta-group">
              <motion.button
                className="hero-primary-button"
                onClick={scrollToAssessments}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Start with a Recommended Assessment
              </motion.button>
              <motion.button
                className="hero-secondary-link"
                onClick={scrollToAssessments}
                whileHover={{ scale: 1.05 }}
              >
                View all assessments
                <ArrowRight size={16} />
              </motion.button>
            </div>
          </motion.section>

          <motion.section
            className="credibility-strip"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="credibility-content">
              {credibilityData.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={index}
                    className="credibility-item"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                  >
                    <Icon size={18} className="credibility-icon" />
                    <span>{item.text}</span>
                  </motion.div>
                );
              })}
            </div>
          </motion.section>

          {!hasCompletedAssessments && (
            <motion.section
              className="recommended-block"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="recommended-card">
                <div className="recommended-content">
                  <div className="recommended-label">
                    <Target size={14} />
                    Recommended Starting Point
                  </div>
                  <h2 className="recommended-title">Leadership Assessment</h2>
                  <p className="recommended-description">
                    Establish a clear leadership baseline by understanding how you think strategically, make decisions, manage teams, and communicate under pressure.
                  </p>
                  <div className="outcome-preview">
                    <h3 className="outcome-preview-title">You will gain clarity on:</h3>
                    <ul className="outcome-list">
                      {assessmentData[0].outcomePreview.map((outcome, idx) => (
                        <li key={idx}>{outcome}</li>
                      ))}
                    </ul>
                  </div>
                  <motion.button
                    className="recommended-cta"
                    onClick={() => handleAssessmentAction(assessmentData[0])}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Start Leadership Assessment
                    <ArrowRight size={18} />
                  </motion.button>
                </div>
              </div>
            </motion.section>
          )}

          <motion.section
            id="assessment-categories"
            className="assessment-categories-section"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="categories-header">
              <h2 className="categories-title">Assessment Categories</h2>
              <p className="categories-subtext">
                Choose an assessment based on what you want to understand or develop next.
              </p>
            </div>

            <motion.div
              className="cards-grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              {filteredAssessments.map((assessment, index) => (
                <AssessmentCard
                  key={assessment.id}
                  assessment={assessment}
                  index={index}
                  onAction={() => handleAssessmentAction(assessment)}
                  onViewDetails={() => setSelectedAssessment(assessment)}
                />
              ))}
            </motion.div>

            {filteredAssessments.length === 0 && (
              <motion.div
                className="empty-state"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <Search size={48} />
                <p>No assessments found matching "{searchQuery}"</p>
              </motion.div>
            )}
          </motion.section>

          <motion.section
            className="journey-section"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <div className="journey-content">
              <h2 className="journey-title">What Happens After You Take an Assessment</h2>
              <div className="journey-steps">
                {journeySteps.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <motion.div
                      key={index}
                      className="journey-step"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.7 + index * 0.1 }}
                    >
                      <div className="journey-icon-wrapper">
                        <Icon size={32} />
                      </div>
                      <h3 className="journey-step-title">{step.title}</h3>
                      <p className="journey-step-description">{step.description}</p>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.section>

          <motion.section
            className="differentiators-section"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <h2 className="differentiators-title">How SEAL Assessments Are Different</h2>
            <div className="differentiators-grid">
              {differentiators.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={index}
                    className="differentiator-item"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 + index * 0.1 }}
                  >
                    <div className="differentiator-icon-wrapper">
                      <Icon size={24} />
                    </div>
                    <p className="differentiator-text">{item.text}</p>
                  </motion.div>
                );
              })}
            </div>
          </motion.section>

          <motion.section
            className="faq-section"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
          >
            <h2 className="faq-title">Frequently Asked Questions</h2>
            <div className="faq-accordion">
              {faqData.map((faq, index) => (
                <motion.div
                  key={index}
                  className={`faq-item ${openFaqIndex === index ? 'faq-item-open' : ''}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9 + index * 0.05 }}
                >
                  <button
                    className="faq-question-button"
                    onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
                  >
                    <span>{faq.question}</span>
                    <ChevronDown size={20} className="faq-chevron" />
                  </button>
                  <AnimatePresence>
                    {openFaqIndex === index && (
                      <motion.p
                        className="faq-answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        {faq.answer}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </motion.section>
        </div>
      </div>

      <AnimatePresence>
        {selectedAssessment && (
          <Dialog.Root open={!!selectedAssessment} onOpenChange={() => setSelectedAssessment(null)}>
            <Dialog.Portal>
              <Dialog.Overlay asChild>
                <motion.div
                  className="dialog-overlay"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                />
              </Dialog.Overlay>
              <Dialog.Content asChild>
                <motion.div
                  className="dialog-content"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                >
                  <div className="dialog-header">
                    <Dialog.Title className="dialog-title">{selectedAssessment.name}</Dialog.Title>
                    <Dialog.Close asChild>
                      <motion.button
                        className="close-button"
                        whileHover={{ scale: 1.1, rotate: 90 }}
                        whileTap={{ scale: 0.9 }}
                        aria-label="Close"
                      >
                        <X size={20} />
                      </motion.button>
                    </Dialog.Close>
                  </div>

                  <div className="dialog-body">
                    <div className={`dialog-badge ${selectedAssessment.type === 'Built-in' ? 'built-in' : 'redirect'}`}>
                      {selectedAssessment.type}
                    </div>

                    <div className="dialog-stats">
                      <div className="stat">
                        <Users size={18} />
                        <span>{selectedAssessment.participants} participants</span>
                      </div>
                      <div className="stat">
                        <Clock size={18} />
                        <span>{selectedAssessment.avgTime}</span>
                      </div>
                    </div>

                    <h4 className="dialog-subtitle">Overview</h4>
                    <p className="dialog-text">{selectedAssessment.description}</p>

                    <h4 className="dialog-subtitle">Details</h4>
                    <dl className="details-list">
                      <dt>Target Audience</dt>
                      <dd>
                        {selectedAssessment.id === 'leadership' && 'Managers and team leads'}
                        {selectedAssessment.id === 'aoio' && 'All organizational levels'}
                        {selectedAssessment.id === 'gallup' && 'Individual contributors and leaders'}
                        {selectedAssessment.id === 'mettl' && 'New hires and candidates'}
                      </dd>

                      {selectedAssessment.type === 'Redirect' && (
                        <>
                          <dt>External URL</dt>
                          <dd>
                            <a href={selectedAssessment.url} target="_blank" rel="noopener noreferrer" className="link">
                              {selectedAssessment.url}
                            </a>
                          </dd>
                        </>
                      )}
                    </dl>
                  </div>

                  <div className="dialog-footer">
                    <Dialog.Close asChild>
                      <motion.button
                        className="secondary-button"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Close
                      </motion.button>
                    </Dialog.Close>
                    <motion.button
                      className="primary-button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        handleAssessmentAction(selectedAssessment);
                        setSelectedAssessment(null);
                      }}
                    >
                      {selectedAssessment.action}
                      <ArrowRight size={18} />
                    </motion.button>
                  </div>
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        )}
      </AnimatePresence>
    </div>
  );
}

function AssessmentCard({ assessment, index, onAction, onViewDetails }) {
  const Icon = assessment.icon;
  const [isHovered, setIsHovered] = useState(false);

  const cardClassName = `assessment-card ${
    assessment.type === 'Built-in'
      ? `seal ${assessment.id}`
      : `redirect ${assessment.id}`
  }`;

  return (
    <motion.div
      className={cardClassName}
      style={{ borderTop: `4px solid ${assessment.accentColor}` }}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: index * 0.15,
        type: 'spring',
        damping: 20
      }}
      whileHover={{
        y: -12,
        transition: { type: 'spring', damping: 15, stiffness: 300 }
      }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <div className="assessment-card-header">
        <motion.div
          className="assessment-brand-logo"
          animate={{
            scale: isHovered ? 1.05 : 1
          }}
          transition={{ duration: 0.3 }}
        >
          <img
            src={assessment.brandLogo}
            alt={`${assessment.brandName} logo`}
            className="brand-logo-image"
          />
        </motion.div>

        <div className="assessment-header-content">
          <h3 className="assessment-title">{assessment.title}</h3>
          <p className="assessment-description">{assessment.description}</p>
          <p className="outcome-focused-line">{assessment.outcomeFocusedLine}</p>
        </div>
      </div>

      <div className="focus-areas">
        {assessment.features.join(' · ')}
      </div>

      <div className="assessment-stats-grid">
        <div className="stat-box">
          <Clock size={18} strokeWidth={2.5} />
          <div className="stat-content">
            <span className="stat-value">{assessment.avgTime}</span>
            <span className="stat-label">Avg Time</span>
          </div>
        </div>
        <div className="stat-box">
          <Target size={18} strokeWidth={2.5} />
          <div className="stat-content">
            <span className="stat-value">{assessment.questions}</span>
            <span className="stat-label">Questions</span>
          </div>
        </div>
      </div>

      <div className="assessment-footer">
        <motion.button
          className="assessment-action-button"
          onClick={onAction}
          whileHover={{ scale: 1.05, x: 3 }}
          whileTap={{ scale: 0.95 }}
        >
          <span>{assessment.action}</span>
          <motion.div
            animate={{ x: isHovered ? 3 : 0 }}
            transition={{ duration: 0.2 }}
          >
            {assessment.type === 'Redirect' ? (
              <ExternalLink size={20} strokeWidth={2.5} />
            ) : (
              <ArrowRight size={20} strokeWidth={2.5} />
            )}
          </motion.div>
        </motion.button>
        {assessment.externalNote && (
          <p className="external-note">{assessment.externalNote}</p>
        )}
      </div>
    </motion.div>
  );
}

export default AdminHome;
