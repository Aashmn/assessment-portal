import { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, MapPin, Globe, Filter, ChevronDown, Mail, ArrowLeft } from 'lucide-react';
import { coaches, filterOptions } from '../data/coaches';
import Header from '../components/Header';

export default function CoachesDirectory() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('All Countries');
  const [selectedState, setSelectedState] = useState('All States');
  const [selectedLanguage, setSelectedLanguage] = useState('All Languages');
  const [selectedExpertise, setSelectedExpertise] = useState('All Expertise');

  const availableStates = useMemo(() => {
    if (selectedCountry === 'All Countries') {
      return ['All States'];
    }
    return filterOptions.states[selectedCountry] || ['All States'];
  }, [selectedCountry]);

  const filteredCoaches = useMemo(() => {
    return coaches.filter(coach => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch = 
          coach.name.toLowerCase().includes(query) ||
          coach.expertise.some(exp => exp.toLowerCase().includes(query)) ||
          coach.city.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      // Country filter
      if (selectedCountry !== 'All Countries' && coach.country !== selectedCountry) {
        return false;
      }

      // State filter
      if (selectedState !== 'All States' && coach.state !== selectedState) {
        return false;
      }

      // Language filter
      if (selectedLanguage !== 'All Languages' && !coach.languages.includes(selectedLanguage)) {
        return false;
      }

      // Expertise filter
      if (selectedExpertise !== 'All Expertise' && !coach.expertise.some(exp => exp.includes(selectedExpertise))) {
        return false;
      }

      return true;
    });
  }, [searchQuery, selectedCountry, selectedState, selectedLanguage, selectedExpertise]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCountry('All Countries');
    setSelectedState('All States');
    setSelectedLanguage('All Languages');
    setSelectedExpertise('All Expertise');
  };

  return (
    <div className="coaches-directory-page">
      <Header />

      {/* Hero Section */}
      <section className="coaches-hero">
        <div className="coaches-hero-overlay">
          <h1>Find a SEAL-Certified Coach</h1>
          <p>
            These coaches are recognized by SEAL as being fully qualified to coach others using 
            strengths-based development. Find the right coach to help you succeed.
          </p>

          <div className="coaches-search-bar">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search by name, expertise, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button className="search-btn">Search</button>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="coaches-main">
        {/* Filters Section */}
        <section className="coaches-filters">
          <div className="filters-header">
            <h2><Filter size={20} /> Search By Filter</h2>
            <p>Not sure what to search for? Try filtering your search.</p>
          </div>

          <div className="filters-grid">
            <div className="filter-group">
              <label>Select Country</label>
              <div className="select-wrapper">
                <select
                  value={selectedCountry}
                  onChange={(e) => {
                    setSelectedCountry(e.target.value);
                    setSelectedState('All States');
                  }}
                >
                  {filterOptions.countries.map(country => (
                    <option key={country} value={country}>{country}</option>
                  ))}
                </select>
                <ChevronDown size={16} />
              </div>
            </div>

            <div className="filter-group">
              <label>Select State/Province</label>
              <div className="select-wrapper">
                <select
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                >
                  {availableStates.map(state => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
                <ChevronDown size={16} />
              </div>
            </div>

            <div className="filter-group">
              <label>Select Language</label>
              <div className="select-wrapper">
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                >
                  {filterOptions.languages.map(lang => (
                    <option key={lang} value={lang}>{lang}</option>
                  ))}
                </select>
                <ChevronDown size={16} />
              </div>
            </div>

            <div className="filter-group">
              <label>Select Expertise</label>
              <div className="select-wrapper">
                <select
                  value={selectedExpertise}
                  onChange={(e) => setSelectedExpertise(e.target.value)}
                >
                  {filterOptions.expertise.map(exp => (
                    <option key={exp} value={exp}>{exp}</option>
                  ))}
                </select>
                <ChevronDown size={16} />
              </div>
            </div>
          </div>

          <div className="filters-actions">
            <button className="clear-filters-btn" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
        </section>

        {/* Results Section */}
        <section className="coaches-results">
          <h2>Search Results ({filteredCoaches.length})</h2>
          
          {filteredCoaches.length === 0 ? (
            <div className="no-results">
              <p>No coaches found matching your criteria. Try adjusting your filters.</p>
            </div>
          ) : (
            <div className="coaches-grid">
              {filteredCoaches.map((coach, index) => (
                <motion.div
                  key={coach.id}
                  className="coach-card"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="coach-photo">
                    <img src={coach.photo} alt={coach.name} />
                  </div>

                  <div className="coach-info">
                    <h3>{coach.name}</h3>
                    <a href={`mailto:${coach.email}`} className="coach-email">
                      {coach.email}
                    </a>

                    <div className="coach-expertise">
                      <strong>Coaching Expertise:</strong>
                      <div className="expertise-tags">
                        {coach.expertise.slice(0, 4).map(exp => (
                          <span key={exp} className="expertise-tag">{exp}</span>
                        ))}
                        {coach.expertise.length > 4 && (
                          <span className="expertise-more">+{coach.expertise.length - 4} more</span>
                        )}
                      </div>
                    </div>

                    <div className="coach-location">
                      <MapPin size={14} />
                      <span>{coach.city}, {coach.state}, {coach.country}</span>
                    </div>

                    <button 
                      className="view-profile-btn"
                      onClick={() => navigate(`/coaches/${coach.id}`)}
                    >
                      View Full Profile
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>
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
