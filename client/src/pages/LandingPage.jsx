import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Target,
  Brain,
  TrendingUp,
  Users,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ExternalLink,
  ArrowRight,
  Clock,
  ClipboardList,
  FileText,
  Eye,
  Lightbulb,
  Shield,
  Check,
  Play,
  BarChart3,
  Zap,
  Building2,
  GraduationCap,
  UserCircle,
  UsersRound
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import AuthModal from '../components/modals/AuthModal';
import AccessKeyModal from '../components/modals/AccessKeyModal';
import TestDetailsModal from '../components/modals/TestDetailsModal';

// Hero carousel slides with images and quotes
// Using gradient backgrounds as placeholders - replace with actual image URLs
const heroSlides = [
  {
    image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1600&q=80',
    quote: 'Illuminate Your Potential',
    subtext: 'Discover the leader within through structured self-assessment'
  },
  {
    image: 'https://images.unsplash.com/photo-1530099486328-e021101a494a?w=1600&q=80',
    quote: 'Navigate Challenges Together',
    subtext: 'Build resilient teams that thrive under pressure'
  },
  {
    image: 'https://images.unsplash.com/photo-1452421822248-d4c2b47f0c81?w=1600&q=80',
    quote: 'Chart Your Path to Success',
    subtext: 'Strategic insights to guide your leadership journey'
  },
  {
    image: 'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?w=1600&q=80',
    quote: 'Strategic Thinking, Winning Moves',
    subtext: 'Master the art of decision-making'
  },
  {
    image: 'https://images.unsplash.com/photo-1553484771-371a605b060b?w=1600&q=80',
    quote: 'Solve Complex Problems',
    subtext: 'Develop systematic approaches to business challenges'
  }
];

// Assessment data with pricing and provider info
const assessmentData = [
  {
    id: 'leadership',
    title: 'Leadership Assessment',
    description: 'A comprehensive leadership diagnostic covering strategic thinking, decision-making, and team management.',
    fullDescription: 'The SEAL Leadership Assessment is a comprehensive diagnostic tool designed to evaluate your leadership capabilities across multiple dimensions including strategic thinking, decision-making, team management, communication, and emotional intelligence. This assessment provides detailed insights into your leadership strengths and areas for development.',
    type: 'Built-in',
    action: 'Start Assessment',
    icon: Target,
    route: '/admin/assessments/leadership/access',
    avgTime: '35 min',
    questions: 45,
    brandLogo: 'https://skopeindia.com/wp-content/uploads/2025/11/cropped-seal1-2.png',
    accentColor: '#ca1a21',
    isComingSoon: false,
    price: 0,
    provider: 'SEAL',
    totalAttempts: '15,000'
  },
  {
    id: 'aoio',
    title: 'AOIO Assessment',
    description: 'An in-depth behavioral and personality assessment that maps how you think and operate.',
    fullDescription: 'The AOIO Assessment is an in-depth behavioral and personality assessment that maps how you think, operate, and interact with others. It provides comprehensive insights into your cognitive patterns, work style preferences, and interpersonal dynamics to help you understand yourself better and optimize your professional effectiveness.',
    type: 'Built-in',
    action: 'Start Assessment',
    icon: Brain,
    route: '/admin/assessments/aoio/access',
    avgTime: '30 min',
    questions: 24,
    brandLogo: 'https://skopeindia.com/wp-content/uploads/2025/11/cropped-seal1-2.png',
    accentColor: '#2563eb',
    isComingSoon: false,
    price: 0,
    provider: 'SEAL',
    totalAttempts: '12,500'
  },
  {
    id: 'gallup',
    title: 'Gallup CliftonStrengths',
    description: 'Identify your dominant strengths and understand how to apply them effectively.',
    type: 'Redirect',
    action: 'Open External Assessment',
    icon: TrendingUp,
    url: 'https://www.gallup.com/cliftonstrengths',
    avgTime: '45 min',
    questions: 177,
    brandLogo: '/images/gallup_logo.png',
    accentColor: '#059669',
    isComingSoon: false
  },
  {
    id: 'mettl',
    title: 'Mettl HR Assessment',
    description: 'An HR-focused assessment evaluating core people-management competencies.',
    type: 'Redirect',
    action: 'Open External Assessment',
    icon: Users,
    url: 'https://example.com/hr-test',
    avgTime: '30 min',
    questions: 52,
    brandLogo: 'https://upload.wikimedia.org/wikipedia/commons/9/97/Mettl_Logo.png',
    accentColor: '#7c3aed',
    isComingSoon: false
  },
  {
    id: 'coming-soon-1',
    title: 'Team Dynamics',
    description: 'Assess team collaboration, communication patterns, and synergy.',
    type: 'Coming Soon',
    icon: Users,
    avgTime: 'TBD',
    questions: '-',
    isComingSoon: true
  },
  {
    id: 'coming-soon-2',
    title: 'Communication Skills',
    description: 'Evaluate verbal, written, and interpersonal communication abilities.',
    type: 'Coming Soon',
    icon: Target,
    avgTime: 'TBD',
    questions: '-',
    isComingSoon: true
  },
  {
    id: 'coming-soon-3',
    title: 'DISC Profile',
    description: 'Understand your behavioral style and how you interact with others.',
    type: 'Coming Soon',
    icon: Brain,
    avgTime: 'TBD',
    questions: '-',
    isComingSoon: true
  },
  {
    id: 'coming-soon-4',
    title: 'Emotional Intelligence',
    description: 'Measure your ability to recognize, understand, and manage emotions.',
    type: 'Coming Soon',
    icon: Lightbulb,
    avgTime: 'TBD',
    questions: '-',
    isComingSoon: true
  }
];

const credibilityData = [
  { text: 'Scientifically grounded frameworks', icon: Check },
  { text: 'Designed for business leaders and professionals', icon: Check },
  { text: 'Actionable insights, not personality labels', icon: Check }
];

const journeySteps = [
  {
    step: 1,
    title: 'Take the Assessment',
    description: 'During this focused 30-minute assessment, you\'ll respond to carefully crafted questions designed to reveal your unique leadership patterns and strengths.',
    cta: 'Start Now',
    ctaLink: '#assessments',
    image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&q=80',
    imageAlt: 'Person taking assessment on laptop'
  },
  {
    step: 2,
    title: 'Get Your Personalized Results',
    description: 'Your customized reports and guides will give you an "aha" moment as you experience new ways to understand what makes you uniquely effective.',
    cta: 'View Sample Report',
    ctaLink: '#',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80',
    imageAlt: 'Dashboard showing personalized results'
  },
  {
    step: 3,
    title: 'Apply Your Strengths Throughout Your Career',
    description: 'Now it\'s time to aim your strengths at anything that comes your way. Use our resources and coaching to better leverage your strengths for success.',
    cta: 'Explore Resources',
    ctaLink: '#',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&q=80',
    imageAlt: 'Team collaborating in modern office'
  }
];

const audienceCards = [
  {
    id: 'myself',
    title: 'Myself',
    description: 'Learn how to use your strengths to succeed at work and live your best possible life.',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80',
    link: '#',
    icon: UserCircle
  },
  {
    id: 'teams',
    title: 'Teams and Managers',
    description: 'Discover how to create and sustain exceptional team performance.',
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&q=80',
    link: '#',
    icon: UsersRound
  },
  {
    id: 'organization',
    title: 'My Organization',
    description: 'Embed a strengths-based culture today so you can win for years to come.',
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&q=80',
    link: '#',
    icon: Building2
  },
  {
    id: 'educators',
    title: 'Educators and Students',
    description: 'Empower your students and faculty to learn, grow and succeed in and out of school.',
    image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=400&q=80',
    link: '#',
    icon: GraduationCap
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

function LandingPage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  // Modal states
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showAccessKeyModal, setShowAccessKeyModal] = useState(false);
  const [showTestDetailsModal, setShowTestDetailsModal] = useState(false);
  const [selectedAssessment, setSelectedAssessment] = useState(null);

  // Auto-rotate carousel every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const handleAssessmentAction = (assessment) => {
    if (assessment.isComingSoon) return;
    
    // External assessments - open directly
    if (assessment.type === 'Redirect') {
      window.open(assessment.url, '_blank', 'noopener,noreferrer');
      return;
    }
    
    // Built-in assessments - check login first
    if (assessment.type === 'Built-in') {
      setSelectedAssessment(assessment);
      
      if (!isLoggedIn) {
        // User not logged in - show auth modal
        setShowAuthModal(true);
      } else {
        // User logged in - show access key modal
        setShowAccessKeyModal(true);
      }
    }
  };

  const handleAuthSuccess = () => {
    // After successful login, show access key modal
    setShowAuthModal(false);
    if (selectedAssessment) {
      setShowAccessKeyModal(true);
    }
  };

  const handleHasAccessKey = () => {
    // User has access key - navigate to access page
    setShowAccessKeyModal(false);
    if (selectedAssessment?.route) {
      navigate(selectedAssessment.route);
    }
  };

  const handleBuyAccessKey = () => {
    // User needs to buy - show test details modal
    setShowAccessKeyModal(false);
    setShowTestDetailsModal(true);
  };

  const handlePaymentSuccess = () => {
    // After payment, navigate to access page
    setShowTestDetailsModal(false);
    if (selectedAssessment?.route) {
      navigate(selectedAssessment.route);
    }
  };

  const closeAllModals = () => {
    setShowAuthModal(false);
    setShowAccessKeyModal(false);
    setShowTestDetailsModal(false);
    setSelectedAssessment(null);
  };

  return (
    <div className="landing-page">
      <Header onLoginClick={() => setShowAuthModal(true)} />

      {/* Hero Carousel */}
      <section className="hero-carousel">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            className="hero-slide"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div 
              className="hero-image"
              style={{ backgroundImage: `url(${heroSlides[currentSlide].image})` }}
            />
            <div className="hero-overlay">
              <motion.h1
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="hero-quote"
              >
                {heroSlides[currentSlide].quote}
              </motion.h1>
                          </div>
          </motion.div>
        </AnimatePresence>

        <button className="carousel-btn carousel-btn-prev" onClick={prevSlide}>
          <ChevronLeft size={32} />
        </button>
        <button className="carousel-btn carousel-btn-next" onClick={nextSlide}>
          <ChevronRight size={32} />
        </button>

        <div className="carousel-dots">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              className={`carousel-dot ${index === currentSlide ? 'active' : ''}`}
              onClick={() => setCurrentSlide(index)}
            />
          ))}
        </div>
      </section>

      {/* Credibility Strip */}
      <section className="landing-credibility">
        <div className="credibility-content">
          {credibilityData.map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={index} className="credibility-item">
                <Icon size={18} className="credibility-icon" />
                <span>{item.text}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Assessments Grid */}
      <section className="landing-assessments">
        <div className="landing-section-header">
          <h2>Available Assessments</h2>
          <p>Choose an assessment based on what you want to understand or develop next.</p>
        </div>

        <div className="landing-assessments-grid">
          {assessmentData.map((assessment, index) => (
            <AssessmentCard
              key={assessment.id}
              assessment={assessment}
              index={index}
              onAction={() => handleAssessmentAction(assessment)}
            />
          ))}
        </div>
      </section>

      {/* Stats Banner Section */}
      <section className="stats-banner">
        <div className="stats-banner-content">
          <h2 className="stats-headline">
            Join <span className="stats-number">50,000+</span> Leaders Using SEAL Assessments to Thrive at Work and Beyond
          </h2>
          <div className="stats-visual">
            <div className="stats-bar-container">
              {[...Array(30)].map((_, i) => (
                <div 
                  key={i} 
                  className="stats-bar" 
                  style={{ 
                    height: `${Math.random() * 60 + 40}%`,
                    backgroundColor: i % 3 === 0 ? '#ca1a21' : i % 3 === 1 ? '#2563eb' : '#059669'
                  }}
                />
              ))}
            </div>
          </div>
          <button className="stats-cta-btn">
            Discover Your Strengths
          </button>
        </div>
      </section>

      {/* Motivational Quote Section */}
      <section className="motivation-section">
        <div className="motivation-content">
          <h2 className="motivation-headline">You Are Unique. You Are Powerful. Be Confident With Who You Are.</h2>
          <p className="motivation-subtext">Understanding your strengths unlocks your potential and leads you to greater performance.</p>
        </div>
      </section>

      {/* Step-by-Step Journey Section */}
      <section className="journey-steps-section">
        <div className="journey-steps-header">
          <h2>Your Assessment Journey</h2>
          <p>Three simple steps to unlock your potential</p>
        </div>
        
        {journeySteps.map((step, index) => (
          <div 
            key={step.step} 
            className={`journey-step-row ${index % 2 === 1 ? 'reverse' : ''}`}
          >
            <div className="journey-step-content">
              <div className="journey-step-badge">
                <span className="step-number">{step.step}</span>
                <span className="step-label">Step {step.step}</span>
              </div>
              <h3 className="journey-step-title">{step.title}</h3>
              <p className="journey-step-description">{step.description}</p>
              <button className="journey-step-cta">
                {step.cta}
              </button>
            </div>
            <div className="journey-step-image">
              <img src={step.image} alt={step.imageAlt} />
            </div>
          </div>
        ))}
      </section>

      {/* Who Is This For Section */}
      <section className="audience-section">
        <div className="audience-header">
          <h2>I'm interested in SEAL Assessments for:</h2>
        </div>
        <div className="audience-grid">
          {audienceCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.id} className="audience-card">
                <div className="audience-card-image">
                  <img src={card.image} alt={card.title} />
                </div>
                <div className="audience-card-content">
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                  <a href={card.link} className="audience-card-link">
                    Learn More <ArrowRight size={16} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Differentiators Section - Redesigned */}
      <section className="differentiators-section">
        <div className="differentiators-content">
          <h2>Why Choose SEAL Assessments?</h2>
          <div className="differentiators-cards">
            {differentiators.map((item, index) => {
              const Icon = item.icon;
              return (
                <div key={index} className="differentiator-card">
                  <div className="differentiator-card-icon">
                    <Icon size={28} />
                  </div>
                  <p>{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="landing-faq">
        <div className="landing-section-header">
          <h2>Frequently Asked Questions</h2>
        </div>
        <div className="faq-accordion">
          {faqData.map((faq, index) => (
            <div
              key={index}
              className={`faq-item ${openFaqIndex === index ? 'faq-item-open' : ''}`}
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
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-footer-content">
          <div className="footer-logo">
            <img
              src="https://skopeindia.com/wp-content/uploads/2025/11/cropped-seal1-2.png"
              alt="SEAL Logo"
            />
            <p>School of Entrepreneurship and Leadership</p>
          </div>
          <div className="footer-links">
            <Link to="/">Home</Link>
            <Link to="/about">About SEAL</Link>
            <Link to="/solutions">Solutions</Link>
            <Link to="/coaches">Coaches</Link>
            <Link to="/contact">Contact Us</Link>
          </div>
          <div className="footer-copyright">
            <p>© {new Date().getFullYear()} SEAL. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={handleAuthSuccess}
      />

      <AccessKeyModal
        isOpen={showAccessKeyModal}
        onClose={() => setShowAccessKeyModal(false)}
        onHasKey={handleHasAccessKey}
        onBuyKey={handleBuyAccessKey}
        assessmentTitle={selectedAssessment?.title}
      />

      <TestDetailsModal
        isOpen={showTestDetailsModal}
        onClose={() => setShowTestDetailsModal(false)}
        assessment={selectedAssessment}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
}

function AssessmentCard({ assessment, index, onAction }) {
  const Icon = assessment.icon;

  return (
    <motion.div
      className={`landing-assessment-card ${assessment.isComingSoon ? 'coming-soon' : ''}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      style={!assessment.isComingSoon ? { borderTop: '3px solid #ca1a21' } : {}}
    >
      {assessment.isComingSoon && (
        <div className="coming-soon-badge">Coming Soon</div>
      )}

      <div className="card-header">
        {assessment.brandLogo ? (
          <img src={assessment.brandLogo} alt="" className="card-brand-logo" />
        ) : (
          <div className="card-icon-wrapper">
            <Icon size={24} />
          </div>
        )}
        <div className="card-title-wrapper">
          <h3 className="card-title">{assessment.title}</h3>
        </div>
      </div>

      <p className="card-description">{assessment.description}</p>

      <div className="card-stats">
        <div className="card-stat">
          <Clock size={14} />
          <span>{assessment.avgTime}</span>
        </div>
        <div className="card-stat">
          <Target size={14} />
          <span>{assessment.questions} Questions</span>
        </div>
      </div>

      {!assessment.isComingSoon && (
        <button
          className={`card-action-btn ${assessment.type === 'Built-in' ? 'primary' : 'secondary'}`}
          onClick={onAction}
        >
          <span>{assessment.action}</span>
          {assessment.type === 'Redirect' ? (
            <ExternalLink size={16} />
          ) : (
            <ArrowRight size={16} />
          )}
        </button>
      )}
    </motion.div>
  );
}

export default LandingPage;
