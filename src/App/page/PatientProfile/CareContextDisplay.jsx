import React, { useState } from 'react';
import dayjs from 'dayjs';
import CareContextRecordsModal from './CareContextRecordsModal';

// SVG Icons
const ClipboardMedicalIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
    <path d="M15 2H9a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1z"></path>
    <path d="M12 11v6"></path>
    <path d="M9 14h6"></path>
  </svg>
);

const ViewIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
    <circle cx="12" cy="12" r="3"></circle>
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
    border: '1px dashed #CBD5E1',
    borderRadius: 8,
    padding: '12px',
    marginBottom: 8,
    background: '#FAFAFA',
    display: 'flex',
    gap: '12px',
    alignItems: 'flex-start'
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 8,
    background: '#EEF2FF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#006CC7', // Blue color matching typical Ant Design primary
    flexShrink: 0
  },
  contentBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    flex: 1
  },
  visitId: {
    fontWeight: 600,
    color: '#1E293B',
    fontSize: 14,
    margin: 0
  },
  visitDate: {
    color: '#64748B',
    fontSize: 12,
  },
  statusBadge: {
    background: '#F0FDF4',
    color: '#16A34A',
    border: '1px solid #BBF7D0',
    padding: '2px 8px',
    borderRadius: 12,
    fontSize: 11,
    fontWeight: 500,
    display: 'inline-block',
    width: 'fit-content'
  },
  viewBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    background: '#fff',
    border: '1px solid #CBD5E1',
    color: '#006CC7',
    padding: '6px 12px',
    borderRadius: 6,
    fontSize: 12,
    fontWeight: 500,
    cursor: 'pointer',
    width: 'fit-content',
    transition: 'all 0.2s ease',
    alignSelf: 'center',
    marginRight: 4
  },
  emptyState: {
    textAlign: 'center',
    padding: '24px',
    color: '#94A3B8',
    fontSize: 14,
  }
};

const CareContextDisplay = ({ contexts = [], patientDetails, abhaAddress }) => {
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const handleViewRecords = (visit) => {
    setSelectedVisit(visit);
    setIsModalVisible(true);
  };

  if (!contexts || contexts.length === 0) {
    return (
      <div style={styles.emptyState}>
        No Care Context records available to display.
      </div>
    );
  }

  return (
    <>
      <style>{`
        .abdm-outline-btn:hover {
          background: #F8FAFC !important;
          border-color: #94A3B8 !important;
        }
      `}</style>
      <div style={styles.container}>
        {contexts.map((visit, index) => {
          return (
            <div key={visit.id || index} style={styles.visitCard}>
              <div style={styles.iconBox}>
                <ClipboardMedicalIcon />
              </div>
              <div style={styles.contentBox}>
                <div style={styles.visitId}>
                  {visit.isPendingRequest ? (visit.id === 'Pending Request' ? 'Consent Request' : `Request ID - ${visit.id}`) : `Visit ID - ${visit.id}`}
                </div>
                <div style={styles.visitDate}>Date on {dayjs(visit.date).format('DD/MM/YYYY')}</div>
                <div style={{
                  ...styles.statusBadge,
                  ...(visit.isPendingRequest ? {
                    background: '#FFFBEB',
                    color: '#D97706',
                    border: '1px solid #FDE68A'
                  } : {})
                }}>
                  {visit.isPendingRequest ? 'Requested' : 'Access Granted'}
                </div>
              </div>
              {!visit.isPendingRequest && (
                <button 
                  className="abdm-outline-btn"
                  style={styles.viewBtn}
                  onClick={() => handleViewRecords(visit)}
                >
                  <ViewIcon />
                  View Records
                </button>
              )}
            </div>
          );
        })}
      </div>

      <CareContextRecordsModal
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        visit={selectedVisit}
        patientDetails={patientDetails}
        abhaAddress={abhaAddress}
      />
    </>
  );
};

export default CareContextDisplay;
