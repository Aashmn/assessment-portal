import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Home,
  ChevronRight,
  Target,
  Eye,
  Rocket,
  Heart,
  Users,
  Award,
  Lightbulb,
  Shield,
  Zap,
  CheckCircle,
  Quote
} from 'lucide-react';
import Header from '../components/Header';

const values = [
  {
    letter: 'P',
    title: 'Passionate',
    description: 'We display an intense and unwavering commitment to excellence',
    icon: Heart
  },
  {
    letter: 'R',
    title: 'Responsible',
    description: 'Ethical in our conduct & accountable for results',
    icon: Shield
  },
  {
    letter: 'I',
    title: 'Initiative',
    description: 'We are proactive and walk the extra mile',
    icon: Rocket
  },
  {
    letter: 'D',
    title: 'Discipline',
    description: 'Committed to deadlines with diligence & focus',
    icon: Target
  },
  {
    letter: 'E',
    title: 'Engagement',
    description: 'We engage with all stakeholders, creating a happy ecosystem',
    icon: Users
  }
];

const differencePoints = [
  {
    title: 'To Our Customers',
    description: 'We offer seamless experience that adds Value and unparalleled Services.',
    icon: Award
  },
  {
    title: 'To Our Team',
    description: 'We provide challenging, fun-filled and rewarding opportunity.',
    icon: Users
  },
  {
    title: 'To Our Partners',
    description: 'We provide a platform for collaboration and mutual value addition.',
    icon: Zap
  },
  {
    title: 'To Our Society',
    description: 'We endeavour to do our bit for the less fortunate.',
    icon: Heart
  }
];

const testimonials = [
  {
    quote: "Running a business successfully involves serious challenges in terms of managing people, processes and performance. SEAL team worked with us like full time employees, spent time in understanding our business and bringing about transformations. We are now an evolved organization with a fresh breath of energy.",
    author: "Amit Jain",
    role: "Managing Director, Shingora Textiles Limited"
  },
  {
    quote: "SEAL team knows how to maintain a balance between a bird eye view and holistic approach. They are highly organized change management experts. I am overwhelmed with their approach and 100% commitment to clients' interest and timelines.",
    author: "Rajeev Jalnapurkar",
    role: "CEO at Ramoji Film City"
  },
  {
    quote: "This has been the best workshop I have participated in throughout my working life. The course has served as a catalyst for personal change in so many ways at work and outside work. It has opened my mind to many things and what I can be.",
    author: "Jitendra Pandey",
    role: "COO, Satin Creditcare"
  }
];

function AboutPage() {
  return (
    <div className="about-page">
      <Header />

      {/* Breadcrumb */}
      <div className="breadcrumb">
        <div className="breadcrumb-content">
          <Link to="/"><Home size={16} /></Link>
          <ChevronRight size={14} />
          <span>About SEAL</span>
        </div>
      </div>

      {/* Hero Section */}
      <section className="about-hero">
        <div className="about-hero-content">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            About SEAL
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            School of Entrepreneurship and Leadership
          </motion.p>
        </div>
      </section>

      {/* Introduction Section */}
      <section className="about-intro">
        <div className="about-intro-content">
          <p className="intro-text">
            At SEAL, we practice relentlessly to bring business effectiveness by working on three key vectors that drive all businesses and transcend scale. These are — <strong>Strategy</strong>, <strong>People</strong>, and <strong>Processes</strong>. We work with <strong>PRIDE</strong>, which reflects our core values.
          </p>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="vision-mission">
        <div className="vision-mission-content">
          <div className="vision-card">
            <div className="card-icon">
              <Eye size={32} />
            </div>
            <h2>Vision</h2>
            <p>First Choice of Entrepreneurs & Businesses for ScaleUp Solutions; impacting 'People & Processes' that Drive Measurable Outcome.</p>
          </div>
          
          <div className="mission-card">
            <div className="card-icon">
              <Target size={32} />
            </div>
            <h2>Mission</h2>
            <ul>
              <li>Inspire ownership, learning & engagement to build an accountable, growth-oriented & fun-loving workplace</li>
              <li>Invest significantly in research & analytics to create frameworks, tools & benchmarks</li>
              <li>Build a community of experts and collaborate to deliver relevant solutions</li>
              <li>Expand our Learning & Networking platform to more geographies</li>
              <li>Leverage technology to improve efficiencies and decision making</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Values Section - PRIDE */}
      <section className="values-section">
        <div className="values-content">
          <h2>Our Values — <span className="pride-text">PRIDE</span></h2>
          <div className="values-grid">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <motion.div
                  key={value.letter}
                  className="value-card"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <div className="value-letter">{value.letter}</div>
                  <div className="value-icon">
                    <Icon size={24} />
                  </div>
                  <h3>{value.title}</h3>
                  <p>{value.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Discover the Difference */}
      <section className="difference-section">
        <div className="difference-content">
          <h2>Discover the Difference</h2>
          <div className="difference-grid">
            {differencePoints.map((point, index) => {
              const Icon = point.icon;
              return (
                <motion.div
                  key={index}
                  className="difference-card"
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <div className="difference-icon">
                    <Icon size={28} />
                  </div>
                  <h3>{point.title}</h3>
                  <p>{point.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials-section">
        <div className="testimonials-content">
          <h2>What Our Clients Say</h2>
          <div className="testimonials-grid">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                className="testimonial-card"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Quote className="quote-icon" size={32} />
                <p className="testimonial-quote">{testimonial.quote}</p>
                <div className="testimonial-author">
                  <strong>{testimonial.author}</strong>
                  <span>{testimonial.role}</span>
                </div>
              </motion.div>
            ))}
          </div>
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

export default AboutPage;
