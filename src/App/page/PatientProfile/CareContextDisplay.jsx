import React, { useState } from 'react';
import dayjs from 'dayjs';

// SVG Icons
const ChevronDownIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const ChevronUpIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="18 15 12 9 6 15" />
  </svg>
);

const FileIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

// Styles
const styles = {
  container: {
    fontFamily: 'Inter, Roboto, sans-serif',
    marginTop: 16,
    width: '100%'
  },
  visitCard: {
    border: '1px solid #E2E8F0',
    borderRadius: 8,
    marginBottom: 12,
    background: '#fff',
    overflow: 'hidden',
  },
  visitHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    cursor: 'pointer',
    background: '#F8FAFC',
    borderBottom: '1px solid #E2E8F0',
  },
  visitHeaderNoBottomBorder: {
    borderBottom: 'none',
  },
  visitInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    flexWrap: 'wrap'
  },
  visitId: {
    fontWeight: 600,
    color: '#0F172A',
    fontSize: 14,
  },
  visitDate: {
    color: '#64748B',
    fontSize: 13,
  },
  badgeOP: {
    background: '#DBEAFE',
    color: '#1D4ED8',
    padding: '2px 8px',
    borderRadius: 12,
    fontSize: 12,
    fontWeight: 500,
  },
  badgeIP: {
    background: '#FCE7F3',
    color: '#BE185D',
    padding: '2px 8px',
    borderRadius: 12,
    fontSize: 12,
    fontWeight: 500,
  },
  recordsContainer: {
    padding: '16px',
    background: '#fff',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  recordItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '12px',
    border: '1px solid #F1F5F9',
    borderRadius: 6,
    background: '#F8FAFC',
    gap: '12px',
  },
  recordIcon: {
    color: '#3B82F6',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#EFF6FF',
    padding: 8,
    borderRadius: '50%',
  },
  recordDetails: {
    flex: 1,
  },
  recordTitle: {
    fontWeight: 500,
    color: '#1E293B',
    fontSize: 14,
    marginBottom: 4,
  },
  recordMeta: {
    color: '#64748B',
    fontSize: 12,
  },
  emptyState: {
    textAlign: 'center',
    padding: '24px',
    color: '#94A3B8',
    fontSize: 14,
  }
};

const CareContextDisplay = ({ contexts = [] }) => {
  const [expandedVisits, setExpandedVisits] = useState({});

  const toggleVisit = (id) => {
    setExpandedVisits(prev => ({ ...prev, [id]: !prev[id] }));
  };

  if (!contexts || contexts.length === 0) {
    return (
      <div style={styles.emptyState}>
        No Care Context records available to display.
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {contexts.map((visit) => {
        const isExpanded = expandedVisits[visit.id];
        return (
          <div key={visit.id} style={styles.visitCard}>
            <div 
              style={{
                ...styles.visitHeader, 
                ...(isExpanded ? {} : styles.visitHeaderNoBottomBorder)
              }}
              onClick={() => toggleVisit(visit.id)}
            >
              <div style={styles.visitInfo}>
                <span style={styles.visitId}>Visit ID: {visit.id}</span>
                <span style={styles.visitDate}>{dayjs(visit.date).format('DD MMM YYYY')}</span>
                <span style={visit.type === 'IP' ? styles.badgeIP : styles.badgeOP}>
                  {visit.type === 'IP' ? 'In-Patient' : 'Out-Patient'}
                </span>
                <span style={{ fontSize: 13, color: '#64748B', marginLeft: 8 }}>
                  ({visit.records?.length || 0} records)
                </span>
              </div>
              <div style={{ color: '#64748B', display: 'flex', alignItems: 'center' }}>
                {isExpanded ? <ChevronUpIcon /> : <ChevronDownIcon />}
              </div>
            </div>

            {isExpanded && (
              <div style={styles.recordsContainer}>
                {visit.records && visit.records.length > 0 ? (
                  visit.records.map((record, index) => (
                    <div key={index} style={styles.recordItem}>
                      <div style={styles.recordIcon}>
                        <FileIcon />
                      </div>
                      <div style={styles.recordDetails}>
                        <div style={styles.recordTitle}>
                          {record.title}
                          {record.raw?.is_abnormal && (
                            <span style={{ color: '#EF4444', marginLeft: 8, fontSize: 11, fontWeight: 600 }}>
                              [Abnormal]
                            </span>
                          )}
                        </div>
                        <div style={styles.recordMeta}>
                          {record.type} • {dayjs(record.date).format('DD MMM YYYY, hh:mm A')}
                          {record.raw?.reference_range && ` • Ref: ${record.raw.reference_range}`}
                          {record.raw?.lab_name && ` • ${record.raw.lab_name}`}
                        </div>
                      </div>
                      {record.fileUrl && (
                        <button 
                          onClick={() => window.open(record.fileUrl, '_blank')}
                          style={{
                            padding: '6px 12px',
                            background: '#fff',
                            border: '1px solid #E2E8F0',
                            borderRadius: 6,
                            color: '#0F172A',
                            fontSize: 12,
                            fontWeight: 500,
                            cursor: 'pointer'
                          }}
                        >
                          View
                        </button>
                      )}
                    </div>
                  ))
                ) : (
                  <div style={{ color: '#94A3B8', fontSize: 13 }}>
                    No records found for this visit.
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default CareContextDisplay;
