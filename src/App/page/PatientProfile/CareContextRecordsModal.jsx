import React, { useState } from 'react';
import { Modal } from 'antd';
import { 
  FileText, 
  TestTube2, 
  Stethoscope, 
  Image as ImageIcon, 
  FileBox, 
  X,
  ArrowDownUp,
  FlaskConical,
  ExternalLink
} from 'lucide-react';
import dayjs from 'dayjs';

// -----------------------------------------------------------------------------
// Styles
// -----------------------------------------------------------------------------
const styles = {
  modalBody: {
    display: 'flex',
    height: '650px',
    background: '#F4F7FE',
    borderRadius: '12px',
    overflow: 'hidden',
    fontFamily: 'Inter, Roboto, sans-serif'
  },
  sidebar: {
    width: '260px',
    background: '#F4F7FE',
    padding: '24px 16px',
    borderRight: '1px solid #E2E8F0',
    display: 'flex',
    flexDirection: 'column'
  },
  rightContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    background: '#fff',
    height: '100%',
    overflow: 'hidden'
  },
  header: {
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'center',
    padding: '16px 24px',
    borderBottom: '1px solid #E2E8F0',
    background: '#fff'
  },
  patientInfoBlock: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    paddingBottom: '20px',
    marginBottom: '20px',
    borderBottom: '1px solid #E2E8F0'
  },
  avatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: '#FB7185',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '600',
    fontSize: '14px'
  },
  patientName: {
    fontSize: '15px',
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: '2px',
    lineHeight: '1.2',
    textTransform: 'uppercase'
  },
  abhaText: {
    fontSize: '12px',
    color: '#64748B',
    lineHeight: '1.4'
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  sortBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '168px',
    height: '40px',
    padding: '8px 20px',
    gap: '10px',
    background: '#fff',
    border: '1px solid #BFDBFE',
    borderRadius: '10px',
    fontSize: '15px',
    fontWeight: '400',
    color: '#0F172A',
    cursor: 'pointer',
    transition: 'all 0.2s',
    opacity: 1
  },
  closeBtn: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    border: '1px solid #BFDBFE',
    background: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#006CC7',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  sidebarTitle: {
    fontSize: '11px',
    fontWeight: '600',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '16px',
    paddingLeft: '8px'
  },
  filterItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 12px',
    borderRadius: '8px',
    cursor: 'pointer',
    marginBottom: '4px',
    fontSize: '13px',
    fontWeight: '500',
    transition: 'all 0.2s',
  },
  filterItemActive: {
    background: '#fff',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
    color: '#1E293B'
  },
  filterItemInactive: {
    color: '#64748B'
  },
  filterLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  badge: {
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '11px',
    fontWeight: '600'
  },
  mainContent: {
    flex: 1,
    background: '#fff',
    padding: '24px',
    overflowY: 'auto'
  },
  statsRow: {
    display: 'flex',
    gap: '12px',
    marginBottom: '32px'
  },
  statCard: {
    background: '#F0F9FF',
    borderRadius: '8px',
    padding: '16px',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  statValue: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#0284C7'
  },
  statLabel: {
    fontSize: '12px',
    color: '#64748B',
    fontWeight: '500'
  },
  dateHeader: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '16px'
  },
  recordCard: {
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    padding: '16px',
    marginBottom: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  recordTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  recordTitleRow: {
    display: 'flex',
    gap: '12px',
    alignItems: 'flex-start'
  },
  recordIconBox: {
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    background: '#DCFCE7', // light green
    color: '#16A34A',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  recordInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  recordTitle: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1E293B',
    margin: 0
  },
  recordFacility: {
    fontSize: '12px',
    color: '#64748B'
  },
  recordTime: {
    fontSize: '12px',
    color: '#64748B',
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
  },
  recordDivider: {
    height: '1px',
    background: '#E2E8F0',
    width: '100%'
  },
  recordFooter: {
    display: 'flex',
    justifyContent: 'flex-end'
  },
  recordActionLink: {
    fontSize: '13px',
    fontWeight: '500',
    color: '#006CC7',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    cursor: 'pointer',
    textDecoration: 'none'
  }
};

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------
const CareContextRecordsModal = ({ 
  visible, 
  onClose, 
  visit,
  patientDetails,
  abhaAddress 
}) => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('desc');
  const [hoverSort, setHoverSort] = useState(false);
  const [hoverClose, setHoverClose] = useState(false);

  const patientName = patientDetails?.name || patientDetails?.first_name 
    ? `${patientDetails?.first_name || ''} ${patientDetails?.last_name || ''}`.trim() 
    : 'Unknown Patient';
    
  const getInitials = (details) => {
    if (details?.first_name || details?.last_name) {
      const f = details?.first_name ? details.first_name.trim().charAt(0).toUpperCase() : "";
      const l = details?.last_name ? details.last_name.trim().charAt(0).toUpperCase() : "";
      return (f + l) || "NA";
    }
    const name = details?.name;
    if (!name || name === 'Unknown Patient') return 'NA';
    const parts = name.trim().split(/\s+/);
    const f = parts[0] ? parts[0].charAt(0).toUpperCase() : "";
    const l = parts[parts.length - 1] && parts.length > 1 ? parts[parts.length - 1].charAt(0).toUpperCase() : "";
    return (f + l) || "NA";
  };

  // Derive real data from the visit prop
  const records = visit?.records || [];
  
  const labReports = records.filter(r => r.type === 'lab_report');
  const prescriptions = records.filter(r => r.type === 'prescription');
  const investigations = records.filter(r => r.type === 'investigation');

  const FILTERS = [
    { id: 'all', label: 'All Records', icon: FileText, color: '#F97316', bg: '#FFEDD5', count: records.length },
    { id: 'lab_report', label: 'Lab Reports', icon: TestTube2, color: '#10B981', bg: '#D1FAE5', count: labReports.length },
    { id: 'prescription', label: 'Prescriptions', icon: FileBox, color: '#3B82F6', bg: '#DBEAFE', count: prescriptions.length },
    { id: 'investigation', label: 'Investigations', icon: Stethoscope, color: '#D946EF', bg: '#FAE8FF', count: investigations.length },
    { id: 'imaging', label: 'Imaging', icon: ImageIcon, color: '#F59E0B', bg: '#FEF3C7', count: 0 },
    { id: 'discharge', label: 'Discharge Summary', icon: FileText, color: '#EF4444', bg: '#FEE2E2', count: 0 },
  ];

  const filteredRecords = activeFilter === 'all' 
    ? records 
    : records.filter(r => r.type === activeFilter);

  const sortedRecords = [...filteredRecords].sort((a, b) => {
    const dateA = new Date(a.date || a.created_at || visit?.date).getTime() || 0;
    const dateB = new Date(b.date || b.created_at || visit?.date).getTime() || 0;
    return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
  });

  const getRecordTitle = (rec) => {
    if (rec.type === 'lab_report') return rec.name || 'Lab Report';
    if (rec.type === 'prescription') return 'Prescription Document';
    if (rec.type === 'investigation') return `${rec.parameter || ''} ${rec.investigation_type ? `(${rec.investigation_type})` : ''}`.trim() || 'Investigation';
    return 'Medical Record';
  };

  const getRecordFacility = () => {
    return visit?.branch_name || 'WellDone Clinic';
  };

  const getRecordTime = (rec) => {
    const d = rec.date || rec.created_at || visit?.date;
    return d ? dayjs(d).format('hh:mm A') : '';
  };

  const getRecordLink = (rec) => {
    return rec.file_url || rec.prescription_link || null;
  };

  return (
    <Modal
      open={visible}
      onCancel={onClose}
      footer={null}
      width={1000}
      centered
      closeIcon={null} // custom close icon in header
      styles={{
        body: { padding: 0 },
        content: { padding: 0, overflow: 'hidden' }
      }}
      maskClosable={false}
    >
      <div style={styles.modalBody}>
        {/* SIDEBAR */}
        <div style={styles.sidebar}>
          <div style={styles.patientInfoBlock}>
            {patientDetails?.avatar || patientDetails?.patient__avatar ? (
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', overflow: 'hidden', flexShrink: 0 }}>
                <img 
                  src={patientDetails?.avatar || patientDetails?.patient__avatar} 
                  alt="Profile" 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                />
              </div>
            ) : (
              <div style={styles.avatar}>
                {getInitials(patientDetails)}
              </div>
            )}
            <div>
              <div style={styles.patientName}>{patientName}</div>
              <div style={styles.abhaText}>
                Abha number : <br />
                {abhaAddress || 'Not linked'}
              </div>
            </div>
          </div>

          <div style={styles.sidebarTitle}>RECORDS TYPE</div>
          
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {FILTERS.map(f => {
              const isActive = activeFilter === f.id;
              const Icon = f.icon;
              return (
                <div 
                  key={f.id}
                  style={{
                    ...styles.filterItem,
                    ...(isActive ? styles.filterItemActive : styles.filterItemInactive)
                  }}
                  onClick={() => setActiveFilter(f.id)}
                >
                  <div style={styles.filterLeft}>
                    <Icon size={16} color={isActive ? f.color : '#94A3B8'} />
                    <span>{f.label}</span>
                  </div>
                  <div style={{
                    ...styles.badge,
                    background: f.bg,
                    color: f.color
                  }}>
                    {f.count}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT CONTAINER */}
        <div style={styles.rightContainer}>
          {/* HEADER */}
          <div style={styles.header}>
            <div style={styles.headerActions}>
              <button 
                style={{
                  ...styles.sortBtn,
                  background: hoverSort ? '#F1F5F9' : '#fff'
                }} 
                onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
                onMouseEnter={() => setHoverSort(true)}
                onMouseLeave={() => setHoverSort(false)}
              >
                <ArrowDownUp size={14} /> {sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}
              </button>
              <button 
                style={{
                  ...styles.closeBtn,
                  background: hoverClose ? '#F1F5F9' : '#fff'
                }} 
                onClick={onClose}
                onMouseEnter={() => setHoverClose(true)}
                onMouseLeave={() => setHoverClose(false)}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* MAIN CONTENT */}
          <div style={styles.mainContent}>
            <div style={styles.statsRow}>
              <div style={styles.statCard}>
                <div style={styles.statValue}>{records.length}</div>
                <div style={styles.statLabel}>Total Records</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statValue}>1</div>
                <div style={styles.statLabel}>Facilities</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statValue}>{filteredRecords.length}</div>
                <div style={styles.statLabel}>
                  {activeFilter === 'all' ? 'Displayed' : FILTERS.find(f => f.id === activeFilter)?.label}
                </div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statValue}>{visit?.date ? dayjs(visit.date).format('YYYY') : '-'}</div>
                <div style={styles.statLabel}>Since</div>
              </div>
            </div>

            <div style={styles.dateHeader}>
              {visit?.date ? dayjs(visit.date).format('DD MMM YYYY') : 'Visit Records'}
            </div>

            <div>
              {sortedRecords.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#94A3B8', fontSize: '14px' }}>
                  No records found for this category.
                </div>
              ) : (
                sortedRecords.map((record, index) => {
                  const title = getRecordTitle(record);
                  const facility = getRecordFacility();
                  const timeStr = getRecordTime(record);
                  const link = getRecordLink(record);
                  const Icon = FILTERS.find(f => f.id === record.type)?.icon || FileText;
                  const iconColor = FILTERS.find(f => f.id === record.type)?.color || '#16A34A';
                  const iconBg = FILTERS.find(f => f.id === record.type)?.bg || '#DCFCE7';

                  return (
                    <div key={record.id || index} style={styles.recordCard}>
                      <div style={styles.recordTop}>
                        <div style={styles.recordTitleRow}>
                          <div style={{...styles.recordIconBox, color: iconColor, background: iconBg}}>
                            <Icon size={18} />
                          </div>
                          <div style={styles.recordInfo}>
                            <h4 style={styles.recordTitle}>{title}</h4>
                            <span style={styles.recordFacility}>{facility}</span>
                          </div>
                        </div>
                        <div style={styles.recordTime}>
                          {timeStr && (
                            <>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '4px'}}>
                                <circle cx="12" cy="12" r="10"></circle>
                                <polyline points="12 6 12 12 16 14"></polyline>
                              </svg>
                              {timeStr}
                            </>
                          )}
                        </div>
                      </div>
                      
                      <div style={styles.recordDivider} />
                      
                      <div style={styles.recordFooter}>
                        {link ? (
                          <a 
                            href={link} 
                            target="_blank" 
                            rel="noreferrer" 
                            style={styles.recordActionLink}
                          >
                            <ExternalLink size={14} />
                            View {title}
                          </a>
                        ) : (
                          <span style={{ fontSize: '13px', color: '#94A3B8' }}>No file available</span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default CareContextRecordsModal;
