import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Mail, MapPin, Globe, Calendar, Video, Users, MessageSquare } from 'lucide-react';
import { coaches } from '../data/coaches';
import Header from '../components/Header';

export default function CoachProfile() {
  const { coachId } = useParams();
  const navigate = useNavigate();

  const coach = coaches.find(c => c.id === coachId);

  if (!coach) {
    return (
      <div className="coach-not-found">
        <h1>Coach Not Found</h1>
        <p>The coach you're looking for doesn't exist.</p>
        <button onClick={() => navigate('/coaches')}>Back to Directory</button>
      </div>
    );
  }

  const getMethodIcon = (method) => {
    switch (method) {
      case 'In-Person': return <Users size={16} />;
      case 'Virtual Sessions': return <Video size={16} />;
      case 'Phone Coaching': return <MessageSquare size={16} />;
      case 'Group Workshops': return <Users size={16} />;
      default: return <Calendar size={16} />;
    }
  };

  return (
    <div className="coach-profile-page">
      <Header />

      {/* Back Navigation */}
      <div className="profile-back-nav">
        <button onClick={() => navigate('/coaches')} className="back-btn">
          <ArrowLeft size={18} />
          <span>Back to Search Results</span>
        </button>
      </div>

      {/* Profile Content */}
      <main className="profile-main">
        <motion.div
          className="profile-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="profile-header">
            <div className="profile-photo">
              <img src={coach.photo} alt={coach.name} />
            </div>

            <div className="profile-basic-info">
              <h1>{coach.name}</h1>
              <p className="profile-location">
                <MapPin size={16} />
                {coach.city}, {coach.state}, {coach.country}
              </p>
              <a href={`mailto:${coach.email}`} className="profile-email">
                <Mail size={16} />
                {coach.email}
              </a>
            </div>
          </div>

          <div className="profile-details">
            <div className="detail-section">
              <h3>Coaching Expertise</h3>
              <div className="expertise-tags">
                {coach.expertise.map(exp => (
                  <span key={exp} className="expertise-tag">{exp}</span>
                ))}
              </div>
            </div>

            <div className="detail-section">
              <h3>Coaching Availability</h3>
              <p className={`availability ${coach.availability === 'Accepting New Clients' ? 'available' : 'limited'}`}>
                {coach.availability}
              </p>
            </div>

            <div className="detail-section">
              <h3>Coaching Methods</h3>
              <div className="methods-list">
                {coach.methods.map(method => (
                  <span key={method} className="method-tag">
                    {getMethodIcon(method)}
                    {method}
                  </span>
                ))}
              </div>
            </div>

            <div className="detail-section">
              <h3>Languages</h3>
              <div className="languages-list">
                {coach.languages.map(lang => (
                  <span key={lang} className="language-tag">
                    <Globe size={14} />
                    {lang}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="profile-about"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h2>About {coach.name.split(' ')[0]}</h2>
          <div className="about-content">
            {coach.about.split('\n\n').map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="contact-cta">
            <h3>Interested in working with {coach.name.split(' ')[0]}?</h3>
            <a href={`mailto:${coach.email}`} className="contact-btn">
              <Mail size={18} />
              Contact Coach
            </a>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-logo">
            <img
              src="https://skopeindia.com/wp-content/uploads/2025/11/cropped-seal1-2.png"
              alt="SEAL Logo"
            />
          </div>
          <div className="footer-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Contact Us</a>
          </div>
          <p className="footer-copyright">© 2026 SEAL. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
