import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  Mail,
  CheckCircle,
  Clock,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

// Score interpretation bands based on AOIO Assessment
const SCORE_BANDS = {
  LOW: { min: 0, max: 5, label: 'Low', color: '#ef4444' },
  MIDDLE_LOW: { min: 6, max: 10, label: 'Middle Low', color: '#f59e0b' },
  MIDDLE_HIGH: { min: 11, max: 15, label: 'Middle High', color: '#3b82f6' },
  HIGH: { min: 16, max: 18, label: 'High', color: '#22c55e' }
};

const PILLARS = ['alignment', 'openness', 'initiative', 'ownership'];

const PILLAR_LABELS = {
  alignment: 'Alignment',
  openness: 'Openness',
  initiative: 'Initiative',
  ownership: 'Ownership'
};

const getBandFromScore = (score) => {
  if (score >= SCORE_BANDS.HIGH.min) return 'HIGH';
  if (score >= SCORE_BANDS.MIDDLE_HIGH.min) return 'MIDDLE_HIGH';
  if (score >= SCORE_BANDS.MIDDLE_LOW.min) return 'MIDDLE_LOW';
  return 'LOW';
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div style={{
        background: 'white',
        padding: '12px 16px',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        border: '1px solid #e5e7eb'
      }}>
        <p style={{ margin: 0, fontWeight: 600, color: data.color }}>
          {data.name}
        </p>
        <p style={{ margin: '4px 0 0', color: '#374151' }}>
          {data.value} candidates ({data.percentage}%)
        </p>
      </div>
    );
  }
  return null;
};

function WorkshopSummaryTab({ workshop, invitations = [], assessmentData = [] }) {
  const [pillarDistributions, setPillarDistributions] = useState({});

  // Calculate KPIs from invitations
  const kpis = {
    invited: invitations.filter(i => i.status === 'INVITED' || i.status === 'IN_PROGRESS' || i.status === 'COMPLETED').length,
    notInvited: invitations.filter(i => i.status === 'NOT_INVITED' || i.status === 'PAUSED').length,
    completed: invitations.filter(i => i.status === 'COMPLETED').length,
    notCompleted: invitations.filter(i => i.status !== 'COMPLETED').length
  };

  useEffect(() => {
    // Process assessment data to calculate pillar distributions
    const distributions = {};
    
    PILLARS.forEach(pillar => {
      distributions[pillar] = {
        LOW: 0,
        MIDDLE_LOW: 0,
        MIDDLE_HIGH: 0,
        HIGH: 0
      };
    });

    // Filter completed assessments with results
    const completedAssessments = assessmentData.filter(
      item => item.status === 'SUBMITTED' && item.results && item.results.length > 0
    );

    completedAssessments.forEach(assessment => {
      const results = assessment.results || [];
      results.forEach(result => {
        const pillarName = (result.pillar || '').toLowerCase();
        if (PILLARS.includes(pillarName)) {
          const score = result.rawScore || 0;
          const band = getBandFromScore(score);
          distributions[pillarName][band]++;
        }
      });
    });

    setPillarDistributions(distributions);
  }, [assessmentData]);

  // Convert distribution to chart data
  const getChartData = (pillar) => {
    const dist = pillarDistributions[pillar] || { LOW: 0, MIDDLE_LOW: 0, MIDDLE_HIGH: 0, HIGH: 0 };
    const total = Object.values(dist).reduce((a, b) => a + b, 0);
    
    return Object.entries(SCORE_BANDS).map(([key, band]) => ({
      name: band.label,
      value: dist[key] || 0,
      color: band.color,
      percentage: total > 0 ? Math.round((dist[key] / total) * 100) : 0
    })).filter(item => item.value > 0);
  };

  const hasData = Object.values(pillarDistributions).some(
    dist => Object.values(dist).reduce((a, b) => a + b, 0) > 0
  );

  return (
    <div className="workshop-summary-tab">
      {/* KPI Cards */}
      <motion.div
        className="summary-kpis"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '1.5rem',
          marginBottom: '2rem'
        }}
      >
        <motion.div
          className="kpi-card"
          whileHover={{ scale: 1.02 }}
          style={{
            background: 'linear-gradient(135deg, #dbeafe 0%, #fff 100%)',
            borderRadius: '16px',
            padding: '1.5rem',
            border: '1px solid #bfdbfe'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <div style={{
              background: '#3b82f6',
              borderRadius: '10px',
              padding: '0.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Mail size={20} color="white" />
            </div>
            <span style={{ fontSize: '0.875rem', color: '#1e40af', fontWeight: 500 }}>Invited</span>
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: '#1e3a8a' }}>{kpis.invited}</div>
          <div style={{ fontSize: '0.75rem', color: '#3b82f6', marginTop: '0.25rem' }}>candidates invited</div>
        </motion.div>

        <motion.div
          className="kpi-card"
          whileHover={{ scale: 1.02 }}
          style={{
            background: 'linear-gradient(135deg, #fef3c7 0%, #fff 100%)',
            borderRadius: '16px',
            padding: '1.5rem',
            border: '1px solid #fde68a'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <div style={{
              background: '#f59e0b',
              borderRadius: '10px',
              padding: '0.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Users size={20} color="white" />
            </div>
            <span style={{ fontSize: '0.875rem', color: '#92400e', fontWeight: 500 }}>Not Invited</span>
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: '#78350f' }}>{kpis.notInvited}</div>
          <div style={{ fontSize: '0.75rem', color: '#f59e0b', marginTop: '0.25rem' }}>candidates pending</div>
        </motion.div>

        <motion.div
          className="kpi-card"
          whileHover={{ scale: 1.02 }}
          style={{
            background: 'linear-gradient(135deg, #d1fae5 0%, #fff 100%)',
            borderRadius: '16px',
            padding: '1.5rem',
            border: '1px solid #a7f3d0'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <div style={{
              background: '#22c55e',
              borderRadius: '10px',
              padding: '0.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <CheckCircle size={20} color="white" />
            </div>
            <span style={{ fontSize: '0.875rem', color: '#166534', fontWeight: 500 }}>Completed</span>
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: '#14532d' }}>{kpis.completed}</div>
          <div style={{ fontSize: '0.75rem', color: '#22c55e', marginTop: '0.25rem' }}>tests completed</div>
        </motion.div>

        <motion.div
          className="kpi-card"
          whileHover={{ scale: 1.02 }}
          style={{
            background: 'linear-gradient(135deg, #fce7f3 0%, #fff 100%)',
            borderRadius: '16px',
            padding: '1.5rem',
            border: '1px solid #fbcfe8'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <div style={{
              background: '#ec4899',
              borderRadius: '10px',
              padding: '0.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Clock size={20} color="white" />
            </div>
            <span style={{ fontSize: '0.875rem', color: '#9d174d', fontWeight: 500 }}>Not Completed</span>
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: '#831843' }}>{kpis.notCompleted}</div>
          <div style={{ fontSize: '0.75rem', color: '#ec4899', marginTop: '0.25rem' }}>tests pending</div>
        </motion.div>
      </motion.div>

      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          marginBottom: '1.5rem'
        }}
      >
        <BarChart3 size={24} color="#dc2626" />
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#111827', margin: 0 }}>
          AOIO Assessment Score Distribution
        </h2>
      </motion.div>

      {/* Pie Charts Grid */}
      {hasData ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '1.5rem'
          }}
        >
          {PILLARS.map((pillar, index) => {
            const chartData = getChartData(pillar);
            const totalCount = chartData.reduce((sum, item) => sum + item.value, 0);
            
            return (
              <motion.div
                key={pillar}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 * (index + 1) }}
                style={{
                  background: 'white',
                  borderRadius: '16px',
                  padding: '1.5rem',
                  border: '1px solid #e5e7eb',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                }}
              >
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '1rem'
                }}>
                  <h3 style={{
                    fontSize: '1.125rem',
                    fontWeight: 600,
                    color: '#111827',
                    margin: 0,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <TrendingUp size={18} color="#6b7280" />
                    {PILLAR_LABELS[pillar]}
                  </h3>
                  <span style={{
                    fontSize: '0.75rem',
                    color: '#6b7280',
                    background: '#f3f4f6',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '9999px'
                  }}>
                    {totalCount} responses
                  </span>
                </div>

                {chartData.length > 0 ? (
                  <div style={{ height: '280px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData}
                          cx="50%"
                          cy="45%"
                          innerRadius={50}
                          outerRadius={90}
                          paddingAngle={3}
                          dataKey="value"
                          animationBegin={100 * index}
                          animationDuration={800}
                        >
                          {chartData.map((entry, idx) => (
                            <Cell key={`cell-${idx}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                        <Legend
                          verticalAlign="bottom"
                          height={36}
                          formatter={(value, entry) => (
                            <span style={{ color: '#374151', fontSize: '0.875rem' }}>
                              {value}
                            </span>
                          )}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div style={{
                    height: '280px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#9ca3af'
                  }}>
                    No data available
                  </div>
                )}
              </motion.div>
            );
          })}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{
            background: 'white',
            borderRadius: '16px',
            padding: '3rem',
            textAlign: 'center',
            border: '1px solid #e5e7eb'
          }}
        >
          <BarChart3 size={48} color="#d1d5db" style={{ marginBottom: '1rem' }} />
          <h3 style={{ color: '#6b7280', margin: '0 0 0.5rem' }}>No Assessment Results Yet</h3>
          <p style={{ color: '#9ca3af', margin: 0 }}>
            Charts will appear here once candidates complete their AOIO assessments.
          </p>
        </motion.div>
      )}

      {/* Legend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        style={{
          marginTop: '2rem',
          padding: '1rem 1.5rem',
          background: '#f9fafb',
          borderRadius: '12px',
          display: 'flex',
          justifyContent: 'center',
          gap: '2rem',
          flexWrap: 'wrap'
        }}
      >
        {Object.values(SCORE_BANDS).map((band) => (
          <div key={band.label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{
              width: '14px',
              height: '14px',
              borderRadius: '4px',
              background: band.color
            }} />
            <span style={{ fontSize: '0.875rem', color: '#374151' }}>
              {band.label} ({band.min}-{band.max})
            </span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export default WorkshopSummaryTab;
