import { motion } from 'framer-motion';
import {
  BarChart3,
  Users,
  Calendar,
  TrendingUp
} from 'lucide-react';

function ClientSummaryTab({ client, candidates = [], workshops = [] }) {
  return (
    <div className="client-summary-tab">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          background: 'white',
          borderRadius: '16px',
          padding: '3rem',
          textAlign: 'center',
          border: '1px solid #e5e7eb'
        }}
      >
        <BarChart3 size={48} color="#dc2626" style={{ marginBottom: '1rem' }} />
        <h3 style={{ color: '#111827', margin: '0 0 0.5rem', fontSize: '1.25rem' }}>
          Client Summary Dashboard
        </h3>
        <p style={{ color: '#6b7280', margin: 0 }}>
          Summary charts and KPIs for all workshops under this client will be available soon.
        </p>
        
        {/* Quick Stats Preview */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '2rem',
          marginTop: '2rem',
          paddingTop: '2rem',
          borderTop: '1px solid #e5e7eb'
        }}>
          <div style={{ textAlign: 'center' }}>
            <Users size={24} color="#3b82f6" />
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#111827', marginTop: '0.5rem' }}>
              {candidates.length}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Total Candidates</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <Calendar size={24} color="#22c55e" />
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#111827', marginTop: '0.5rem' }}>
              {workshops.length}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Total Workshops</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <TrendingUp size={24} color="#f59e0b" />
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#111827', marginTop: '0.5rem' }}>
              {workshops.filter(w => w.status?.toLowerCase() === 'active').length}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Active Workshops</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default ClientSummaryTab;
