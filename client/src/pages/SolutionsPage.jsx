import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Home,
  ChevronRight,
  TrendingUp,
  Users,
  Target,
  Briefcase,
  GraduationCap,
  BarChart3,
  ArrowRight,
  CheckCircle
} from 'lucide-react';
import Header from '../components/Header';

const solutions = [
  {
    id: 'business-strategy',
    title: 'Business Strategy',
    description: 'Strategic planning and execution frameworks to drive sustainable growth and competitive advantage.',
    icon: Target,
    features: [
      'Strategic Vision Development',
      'Market Analysis & Positioning',
      'Growth Strategy Planning',
      'Competitive Analysis'
    ],
    color: '#ca1a21'
  },
  {
    id: 'leadership-development',
    title: 'Leadership Development',
    description: 'Comprehensive programs to develop leaders at all levels who can inspire and drive organizational success.',
    icon: Users,
    features: [
      'Executive Coaching',
      'Leadership Assessments',
      'Management Training',
      'Succession Planning'
    ],
    color: '#2563eb'
  },
  {
    id: 'business-coaching',
    title: 'Business Coaching',
    description: 'One-on-one coaching to help business leaders overcome challenges and achieve their goals.',
    icon: Briefcase,
    features: [
      'Executive Coaching',
      'Performance Coaching',
      'Career Transition Support',
      'Work-Life Integration'
    ],
    color: '#059669'
  },
  {
    id: 'business-training',
    title: 'Business Training',
    description: 'Customized training programs designed to enhance skills and drive performance improvement.',
    icon: GraduationCap,
    features: [
      'Sales Effectiveness',
      'Communication Skills',
      'Team Building',
      'Change Management'
    ],
    color: '#7c3aed'
  },
  {
    id: 'hr-transformation',
    title: 'HR Transformation',
    description: 'Transform your HR function to become a strategic partner in business growth.',
    icon: BarChart3,
    features: [
      'HR Strategy Development',
      'Talent Management',
      'Performance Systems',
      'Employee Engagement'
    ],
    color: '#ea580c'
  },
  {
    id: 'business-scale-up',
    title: 'Business Scale Up',
    description: 'Comprehensive solutions to help growing businesses scale effectively and sustainably.',
    icon: TrendingUp,
    features: [
      'Process Optimization',
      'Team Structuring',
      'Systems Implementation',
      'Growth Acceleration'
    ],
    color: '#0891b2'
  }
];

function SolutionsPage() {
  return (
    <div className="solutions-page">
      <Header />

      {/* Breadcrumb */}
      <div className="breadcrumb">
        <div className="breadcrumb-content">
          <Link to="/"><Home size={16} /></Link>
          <ChevronRight size={14} />
          <span>Solutions</span>
        </div>
      </div>

      {/* Hero Section */}
      <section className="solutions-hero">
        <div className="solutions-hero-content">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Our Solutions
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="solutions-hero-subtitle"
          >
            Strategy, People & Process Solutions for Business Growth
          </motion.p>
        </div>
      </section>

      {/* Introduction */}
      <section className="solutions-intro">
        <div className="solutions-intro-content">
          <p>
            We are partners in equal with our clients and are shaping the future together. With increasing change and unpredictability across industry sectors, finding an optimal balance between new and existing options is more important than ever.
          </p>
          <p>
            SEAL is a catalyst for organizations like yours to increase the rate of transformation that is imperative in a modern economy. We have worked with leaders, managers and front liners with the intent and drive to make a difference to the businesses they are a part of.
          </p>
        </div>
      </section>

      {/* Solutions Grid */}
      <section className="solutions-grid-section">
        <div className="solutions-grid-content">
          <h2>What We Offer</h2>
          <div className="solutions-grid">
            {solutions.map((solution, index) => {
              const Icon = solution.icon;
              return (
                <motion.div
                  key={solution.id}
                  className="solution-card"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                  style={{ borderTopColor: solution.color }}
                >
                  <div className="solution-icon" style={{ backgroundColor: `${solution.color}15`, color: solution.color }}>
                    <Icon size={28} />
                  </div>
                  <h3>{solution.title}</h3>
                  <p>{solution.description}</p>
                  <ul className="solution-features">
                    {solution.features.map((feature, i) => (
                      <li key={i}>
                        <CheckCircle size={14} />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Link to="/contact" className="solution-cta">
                    Learn More <ArrowRight size={16} />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="solutions-cta-section">
        <div className="solutions-cta-content">
          <h2>Ready to Transform Your Organization?</h2>
          <p>Let's discuss how our solutions can help you achieve your business goals.</p>
          <Link to="/contact" className="solutions-cta-btn">
            Get In Touch <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="page-footer">
        <div className="page-footer-content">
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
    </div>
  );
}

export default SolutionsPage;
