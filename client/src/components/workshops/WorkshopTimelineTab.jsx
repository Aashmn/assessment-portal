import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  Send,
  Clock,
  FileText,
  CheckCircle,
  AlertCircle,
  Bell,
  Flag
} from 'lucide-react';

function WorkshopTimelineTab({ workshop }) {
  const startDate = new Date(workshop.startDatetime || workshop.startDate);
  const endDate = new Date(workshop.endDatetime || workshop.endDate);
  const today = new Date();
  const totalDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
  const daysPassed = Math.ceil((today - startDate) / (1000 * 60 * 60 * 24));
  const progress = Math.min(Math.max((daysPassed / totalDays) * 100, 0), 100);

  const timelineEvents = [
    {
      id: 'start',
      date: workshop.startDatetime || workshop.startDate,
      label: 'Workshop Start',
      description: 'Workshop officially begins',
      icon: Flag,
      color: 'green',
      status: today >= startDate ? 'completed' : 'upcoming'
    },
    {
      id: 'invitations',
      date: workshop.startDatetime || workshop.startDate,
      label: 'Invitations Open',
      description: 'Candidates can be invited',
      icon: Send,
      color: 'blue',
      status: today >= startDate ? 'completed' : 'upcoming'
    },
    {
      id: 'assessment_start',
      date: workshop.startDatetime || workshop.startDate,
      label: 'Assessment Window Opens',
      description: 'Candidates can begin assessments',
      icon: Clock,
      color: 'purple',
      status: today >= startDate ? 'active' : 'upcoming'
    },
    {
      id: 'reminder1',
      date: new Date(startDate.getTime() + (endDate - startDate) / 2).toISOString(),
      label: 'Mid-point Reminder',
      description: 'Automated reminder to pending candidates',
      icon: Bell,
      color: 'yellow',
      status: today >= new Date(startDate.getTime() + (endDate - startDate) / 2) ? 'completed' : 'upcoming'
    },
    {
      id: 'reminder2',
      date: new Date(endDate.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      label: 'Final Reminder',
      description: '2 days before close',
      icon: Bell,
      color: 'yellow',
      status: today >= new Date(endDate.getTime() - 2 * 24 * 60 * 60 * 1000) ? 'completed' : 'upcoming'
    },
    {
      id: 'assessment_end',
      date: workshop.endDatetime || workshop.endDate,
      label: 'Assessment Window Closes',
      description: 'No new assessments can be started',
      icon: Clock,
      color: 'red',
      status: today >= endDate ? 'completed' : 'upcoming'
    },
    {
      id: 'end',
      date: workshop.endDatetime || workshop.endDate,
      label: 'Workshop End',
      description: 'Workshop officially ends',
      icon: Flag,
      color: 'neutral',
      status: today >= endDate ? 'completed' : 'upcoming'
    }
  ];

  return (
    <div className="workshop-timeline-tab">
      {/* Progress Bar */}
      <motion.div
        className="content-card timeline-progress-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h3 className="card-title">
          <Calendar size={20} />
          Workshop Progress
        </h3>
        <div className="timeline-progress">
          <div className="timeline-dates">
            <span className="timeline-date">
              {startDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </span>
            <span className="timeline-date">
              {endDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </span>
          </div>
          <div className="timeline-bar">
            <motion.div
              className="timeline-bar-fill"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
            <div 
              className="timeline-marker"
              style={{ left: `${progress}%` }}
            >
              <div className="timeline-marker-dot" />
              <div className="timeline-marker-label">Today</div>
            </div>
          </div>
          <div className="timeline-info">
            <span>{daysPassed} of {totalDays} days elapsed</span>
            <span>{Math.max(totalDays - daysPassed, 0)} days remaining</span>
          </div>
        </div>
      </motion.div>

      {/* Timeline Events */}
      <motion.div
        className="content-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h3 className="card-title">
          <Clock size={20} />
          Timeline Events
        </h3>
        <div className="timeline-events">
          {timelineEvents.map((event, index) => {
            const Icon = event.icon;
            return (
              <motion.div
                key={event.id}
                className={`timeline-event timeline-event-${event.status}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="timeline-event-line">
                  <div className={`timeline-event-dot timeline-event-dot-${event.color}`}>
                    {event.status === 'completed' ? (
                      <CheckCircle size={16} />
                    ) : (
                      <Icon size={16} />
                    )}
                  </div>
                  {index < timelineEvents.length - 1 && (
                    <div className="timeline-connector" />
                  )}
                </div>
                <div className="timeline-event-content">
                  <div className="timeline-event-header">
                    <span className="timeline-event-label">{event.label}</span>
                    <span className={`timeline-status-badge timeline-status-${event.status}`}>
                      {event.status}
                    </span>
                  </div>
                  <p className="timeline-event-description">{event.description}</p>
                  <span className="timeline-event-date">
                    {new Date(event.date).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Note about editing */}
      <motion.div
        className="timeline-note"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <AlertCircle size={16} />
        <span>Timeline events are auto-generated based on workshop dates. Custom milestone editing coming soon.</span>
      </motion.div>
    </div>
  );
}

export default WorkshopTimelineTab;
