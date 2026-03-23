import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Home,
  ChevronRight,
  MapPin,
  Phone,
  Mail,
  Send,
  Building,
  MessageSquare,
  Linkedin,
  Facebook,
  Youtube,
  CheckCircle,
  User,
  X,
  Map
} from 'lucide-react';
import Header from '../components/Header';

const offices = [
  {
    city: 'Gurgaon',
    country: 'India',
    address: 'C-309, 3rd Floor, Nirvana Courtyard, Nirvana Country, Sector 50, 122018',
    phone: '+91 24-4110886',
    email: 'communications@seal.com',
    mapQuery: 'Nirvana+Courtyard+Sector+50+Gurgaon+India'
  },
  {
    city: 'Mumbai',
    country: 'India',
    address: 'Ruby 1002, Pratik Gems, Sector 35, Plot 10 & 11, Kamothe, Navi Mumbai 410206',
    phone: '+91 9674805590',
    email: 'communications@seal.com',
    mapQuery: 'Kamothe+Navi+Mumbai+India'
  },
  {
    city: 'Ludhiana',
    country: 'India',
    address: '108, Civil City, Civil Lines, 141001',
    phone: '+91 9988830088',
    email: 'communications@seal.com',
    mapQuery: 'Civil+Lines+Ludhiana+Punjab+India'
  },
  {
    city: 'Singapore',
    country: 'International',
    address: '7 Tanjong Rhu Road, 13-01, The Waterside, 436887',
    phone: '+65 91822073',
    email: 'communications@seal.com',
    mapQuery: 'Tanjong+Rhu+Road+Singapore'
  }
];

function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [selectedOffice, setSelectedOffice] = useState(null);
  const [showMapModal, setShowMapModal] = useState(false);

  const openMapModal = (office) => {
    setSelectedOffice(office);
    setShowMapModal(true);
  };

  const closeMapModal = () => {
    setShowMapModal(false);
    setSelectedOffice(null);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate form submission
    setSubmitted(true);
    setTimeout(() => {
      setFormData({
        name: '',
        email: '',
        company: '',
        phone: '',
        subject: '',
        message: ''
      });
    }, 500);
  };

  return (
    <div className="contact-page">
      <Header />

      {/* Breadcrumb */}
      <div className="breadcrumb">
        <div className="breadcrumb-content">
          <Link to="/"><Home size={16} /></Link>
          <ChevronRight size={14} />
          <span>Contact Us</span>
        </div>
      </div>

      {/* Hero Section */}
      <section className="contact-hero">
        <div className="contact-hero-content">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Contact Us
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            Let's build your organization's growth story together
          </motion.p>
        </div>
      </section>

      {/* Contact Form & Info Section */}
      <section className="contact-main">
        <div className="contact-main-content">
          {/* Contact Form */}
          <div className="contact-form-wrapper">
            <h2>Send Us a Message</h2>
            <p className="form-intro">
              Simply enter your contact details below, and a SEAL representative will respond shortly. We will never share your contact information with any third party.
            </p>
            
            {submitted ? (
              <motion.div 
                className="form-success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <CheckCircle size={48} />
                <h3>Thank You!</h3>
                <p>Your message has been sent successfully. We'll get back to you soon.</p>
                <button onClick={() => setSubmitted(false)}>Send Another Message</button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="contact-form">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="name">
                      <User size={16} />
                      Full Name *
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      placeholder="Your full name"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="email">
                      <Mail size={16} />
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="your@email.com"
                    />
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="company">
                      <Building size={16} />
                      Company
                    </label>
                    <input
                      type="text"
                      id="company"
                      name="company"
                      value={formData.company}
                      onChange={handleChange}
                      placeholder="Your company name"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="phone">
                      <Phone size={16} />
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </div>
                
                <div className="form-group full-width">
                  <label htmlFor="subject">
                    <MessageSquare size={16} />
                    Subject *
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    placeholder="How can we help you?"
                  />
                </div>
                
                <div className="form-group full-width">
                  <label htmlFor="message">
                    <MessageSquare size={16} />
                    Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={5}
                    placeholder="Tell us more about your requirements..."
                  />
                </div>
                
                <button type="submit" className="submit-btn">
                  <Send size={18} />
                  Send Message
                </button>
              </form>
            )}
          </div>

          {/* Contact Info */}
          <div className="contact-info-wrapper">
            <h2>Our Offices</h2>
            <div className="offices-list">
              {offices.map((office, index) => (
                <motion.div
                  key={index}
                  className="office-card"
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <div className="office-header">
                    <h3>{office.city}</h3>
                    <span className="office-country">{office.country}</span>
                  </div>
                  <div className="office-details">
                    <div className="office-detail">
                      <MapPin size={16} />
                      <span>{office.address}</span>
                    </div>
                    <div className="office-detail">
                      <Phone size={16} />
                      <span>{office.phone}</span>
                    </div>
                    <div className="office-detail">
                      <Mail size={16} />
                      <a href={`mailto:${office.email}`}>{office.email}</a>
                    </div>
                  </div>
                  <button 
                    className="view-map-btn"
                    onClick={() => openMapModal(office)}
                  >
                    <Map size={16} />
                    View on Map
                  </button>
                </motion.div>
              ))}
            </div>

            {/* Social Links */}
            <div className="social-section">
              <h3>Follow Us</h3>
              <div className="social-links">
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="social-link linkedin">
                  <Linkedin size={20} />
                </a>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-link facebook">
                  <Facebook size={20} />
                </a>
                <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="social-link youtube">
                  <Youtube size={20} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Map Modal */}
      {showMapModal && selectedOffice && (
        <div className="map-modal-overlay" onClick={closeMapModal}>
          <motion.div 
            className="map-modal"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="map-modal-header">
              <div className="map-modal-title">
                <MapPin size={20} />
                <h3>{selectedOffice.city} Office</h3>
              </div>
              <button className="map-modal-close" onClick={closeMapModal}>
                <X size={24} />
              </button>
            </div>
            
            <div className="map-modal-tabs">
              {offices.map((office, index) => (
                <button
                  key={index}
                  className={`map-tab ${selectedOffice.city === office.city ? 'active' : ''}`}
                  onClick={() => setSelectedOffice(office)}
                >
                  {office.city}
                </button>
              ))}
            </div>

            <div className="map-modal-content">
              <iframe
                title={`${selectedOffice.city} Office Location`}
                src={`https://www.google.com/maps?q=${selectedOffice.mapQuery}&output=embed`}
                width="100%"
                height="400"
                style={{ border: 0, borderRadius: '8px' }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="map-modal-info">
                <p><strong>{selectedOffice.address}</strong></p>
                <p>{selectedOffice.phone} | {selectedOffice.email}</p>
              </div>
            </div>
          </motion.div>
        </div>
      )}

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

export default ContactPage;
