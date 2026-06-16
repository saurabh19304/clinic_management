import React, { useState, useEffect } from 'react';
import { Popover } from 'antd';
import axios from 'axios';
import ABHALinkedLogo from '../../../assest/abhalogos/abha_linked_logo.svg';
import AbhaLinkedPopoverContent from './AbhaLinkedPopoverContent';

const AbhaLinkedBadge = ({ patient }) => {
  const [open, setOpen] = useState(false);
  const [prescriptionCount, setPrescriptionCount] = useState(0);

  useEffect(() => {
    if (patient?.id) {
      axios.get('/apiV1/prescription/', { params: { patient: patient?.id } })
        .then(res => {
          if (Array.isArray(res.data)) {
            setPrescriptionCount(res.data.length);
          } else if (res.data?.count !== undefined) {
            setPrescriptionCount(res.data.count);
          } else if (res.data?.results) {
            setPrescriptionCount(res.data.results.length);
          }
        })
        .catch(err => console.error("Error fetching prescriptions:", err));
    }
  }, [patient?.id]);

  const handleOpenChange = (newOpen) => {
    setOpen(newOpen);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const isLinked = !!(patient?.abha_address || patient?.health_id);

  const content = (
    <AbhaLinkedPopoverContent 
      patient={patient} 
      onClose={handleClose} 
      prescriptionCount={prescriptionCount}
    />
  );

  if (!isLinked) {
    return (
      <div style={{ flexShrink: 0, display: "flex", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", height: "30px", background: "linear-gradient(90deg, #FEE2E2 0%, #FECACA 100%)", borderRadius: "8px", padding: "4px 12px", boxSizing: "border-box" }}>
          <img
            src={ABHALinkedLogo}
            alt="ABHA Logo"
            style={{ width: "20px", height: "20px", opacity: 1, flexShrink: 0 }}
          />
          <span style={{ fontFamily: "Roboto, sans-serif", fontWeight: 500, fontSize: "14px", lineHeight: "100%", color: "#991B1B" }}>
            Not Linked
          </span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#991B1B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginLeft: "4px" }}>
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
            <line x1="2" y1="2" x2="22" y2="22"></line>
          </svg>
        </div>
      </div>
    );
  }

  return (
    <Popover
      content={content}
      trigger="click"
      open={open}
      onOpenChange={handleOpenChange}
      placement="bottom"
      overlayStyle={{ borderRadius: '16px' }}
      overlayInnerStyle={{ borderRadius: '16px', padding: '16px' }}
    >
      <div style={{ flexShrink: 0, display: "flex", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", height: "30px", background: "linear-gradient(90deg, #9DF2C7 0%, #FDF4A6 100%)", borderRadius: "8px", padding: "4px 12px", boxSizing: "border-box", cursor: "pointer" }}>
          <img
            src={ABHALinkedLogo}
            alt="ABHA Linked Logo"
            style={{ width: "20px", height: "20px", opacity: 1, flexShrink: 0 }}
          />
          <span style={{ fontFamily: "Roboto, sans-serif", fontWeight: 500, fontSize: "14px", lineHeight: "100%", color: "#0F172A" }}>
            {prescriptionCount} Count
          </span>
          <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0, marginLeft: "4px" }}>
            <path d="M1 1L5 5L9 1" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </div>
    </Popover>
  );
};

export default AbhaLinkedBadge;
