import React from 'react';
import { Button, Space, Avatar } from 'antd';
import { LeftOutlined, EditOutlined, AppstoreOutlined, FilePdfOutlined, RightOutlined, ScanOutlined, UploadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

function TestComponent({ vitals, mapPatientPrefix, setEditPatientModal, calculateAge, formatAgeDisplay, details, setPaymentModal, handleCaseStudyAction, prescriptionHistory, handleRepeatLastCase, loadingLastCase, AbhaHealthRecordsPanel, setFileUploadModal, fileHistory, extraFileList }) {
  return (
    <div className=""
      style={{
        width: "100%",
        padding: "0 10px",
        height: "100%",
      }}
    >
      {/* HEADER SECTION */}
      <div className="th-br-8 py-3 px-4 mb-4"
        style={{ 
          width: "100%", 
          backgroundColor: "#fff", 
          borderRadius: "12px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
        }}
      >
        <div className="d-flex align-items-center">
          <Button
            shape="circle"
            icon={<LeftOutlined style={{ color: "#0ea5e9" }} />}
            style={{ 
              marginRight: "20px", 
              border: "1px solid #0ea5e9",
              display: "flex",
              justifyContent: "center",
              alignItems: "center"
            }}
            onClick={() => {
              window.history.back();
            }}
          />
          <Space size={16}>
            {vitals?.avatar ? (
              <Avatar size={50} src={vitals?.avatar} />
            ) : (
              <Avatar size={50} className="text-capitalize" style={{ backgroundColor: "#3b82f6", fontWeight: "bold" }}>
                {[
                  vitals?.first_name?.substring(0, 1) ?? "",
                  vitals?.last_name?.substring(0, 1) ?? "",
                ]?.join("")}
              </Avatar>
            )}
            <div>
              <h5 className="m-0 text-capitalize d-flex align-items-center" style={{ color: "#0f172a", fontWeight: "700", fontSize: "18px" }}>
                {[
                  vitals?.prefix
                    ? mapPatientPrefix[vitals?.prefix?.toString()]
                    : "",
                  vitals?.first_name ?? "",
                  vitals?.last_name ?? "",
                ]?.join(" ")}
                <EditOutlined
                  className="ml-2 th-pointer"
                  style={{ color: "#f59e0b", fontSize: "16px" }}
                  onClick={() => setEditPatientModal(true)}
                />
              </h5>
              <div className="d-flex align-items-center" style={{ gap: "12px", color: "#64748b", fontSize: "14px", marginTop: "4px" }}>
                <span>
                  {vitals?.gender} | {(() => {
                    const age = vitals?.dob ? calculateAge(vitals?.dob) : null;
                    if (age && age.years !== undefined && age.months !== undefined) {
                      return formatAgeDisplay(age);
                    }
                    return vitals?.age || 'N/A';
                  })()}
                </span>
                <span>
                  abha address: {details?.patient__abha_number || "not linked"}
                </span>
              </div>
            </div>
          </Space>
        </div>
        <div className="d-flex align-items-center">
          <Space className="mr-4" size={12}>
            {details?.paid_amount && (
              <div
                className="th-pointer d-flex align-items-center justify-content-center"
                style={{ 
                  backgroundColor: "#a7f3d0", 
                  color: "#065f46", 
                  padding: "4px 12px", 
                  borderRadius: "20px",
                  fontWeight: "600",
                  fontSize: "13px"
                }}
                onClick={() => setPaymentModal(true)}
              >
                Paid <i className="fas fa-play ml-2" style={{ fontSize: "10px" }}></i>
              </div>
            )}
            {details?.patient__abha_number && (
              <div
                className="d-flex flex-column align-items-center"
                style={{ position: "relative" }}
              >
                <div style={{ position: "absolute", top: "-18px", fontSize: "10px", color: "#059669", fontWeight: "600", backgroundColor: "#a7f3d0", padding: "2px 6px", borderRadius: "8px 8px 0 0", zIndex: 0 }}>
                  ABHA Linked
                </div>
                <div
                  className="th-pointer d-flex align-items-center justify-content-center"
                  style={{ 
                    background: "linear-gradient(90deg, #34d399 0%, #fbbf24 100%)", 
                    color: "#064e3b", 
                    padding: "4px 12px", 
                    borderRadius: "20px",
                    fontWeight: "700",
                    fontSize: "13px",
                    position: "relative",
                    zIndex: 1
                  }}
                >
                  <img src="https://cdn-icons-png.flaticon.com/128/6124/6124997.png" height={16} className="mr-1" alt="star"/>
                  1 Count <i className="fas fa-play ml-2" style={{ fontSize: "10px" }}></i>
                </div>
              </div>
            )}
          </Space>
          <Button 
            icon={<AppstoreOutlined />} 
            style={{ 
              borderRadius: "8px", 
              backgroundColor: "#f1f5f9", 
              border: "1px solid #cbd5e1",
              color: "#475569",
              fontWeight: "600"
            }}
          >
            Adjust View
          </Button>
        </div>
      </div>

      {/* MAIN 3-COLUMN GRID */}
      <div className="row m-0" style={{ gap: "20px", flexWrap: "nowrap" }}>
        
        {/* COLUMN 1 */}
        <div className="d-flex flex-column" style={{ flex: 1, minWidth: "300px" }}>
          <Button 
            type="primary" 
            block 
            size="large"
            style={{ height: "48px", borderRadius: "8px", fontWeight: "600", fontSize: "16px", backgroundColor: "#0ea5e9", borderColor: "#0ea5e9", marginBottom: "12px" }}
            onClick={handleCaseStudyAction}
          >
            New case study
          </Button>
          <Button 
            block 
            size="large"
            style={{ height: "48px", borderRadius: "8px", fontWeight: "600", fontSize: "16px", color: "#0ea5e9", borderColor: "#0ea5e9", marginBottom: "20px" }}
          >
            Vaccination Chart
          </Button>
          
          {/* CHECK LAST RECORD WIDGET */}
          <div style={{ backgroundColor: "#fff", borderRadius: "12px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
            <h6 style={{ color: "#334155", fontWeight: "700", marginBottom: "16px" }}>Check last record</h6>
            <div 
              style={{ 
                width: "100%", 
                height: "200px", 
                backgroundColor: "#f8fafc", 
                border: "1px dashed #cbd5e1", 
                borderRadius: "8px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                color: "#64748b"
              }}
            >
              {prescriptionHistory?.length > 0 ? (
                <>
                  <FilePdfOutlined style={{ fontSize: "32px", color: "#94a3b8", marginBottom: "8px" }} />
                  <span style={{ fontSize: "14px", fontWeight: "500", marginBottom: "12px" }}>
                    Last Case: {dayjs(prescriptionHistory[0]?.created_at).format("DD MMM YYYY")}
                  </span>
                  <Button 
                    type="primary" 
                    onClick={handleRepeatLastCase}
                    loading={loadingLastCase}
                    style={{ backgroundColor: "#0ea5e9", borderColor: "#0ea5e9", borderRadius: "6px" }}
                  >
                    Load Data
                  </Button>
                </>
              ) : (
                <span>No previous records</span>
              )}
            </div>
          </div>
        </div>

        {/* COLUMN 2 */}
        <div className="d-flex flex-column" style={{ flex: 1.5, minWidth: "400px" }}>
          <div style={{ backgroundColor: "#fff", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", overflow: "hidden", marginBottom: "20px" }}>
            <AbhaHealthRecordsPanel
              patientId={details?.patient}
              patientDetails={{
                ...details,
                ...vitals,
              }}
            />
          </div>
          
          {/* CARE CONTEXT WIDGET */}
          <div style={{ backgroundColor: "#fff", borderRadius: "12px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 style={{ color: "#334155", fontWeight: "700", margin: 0 }}>CARE CONTEXT (VISITS)</h6>
              <div style={{ color: "#0ea5e9", fontSize: "14px", fontWeight: "600", cursor: "pointer" }}>View <RightOutlined style={{ fontSize: "10px" }} /></div>
            </div>
            {prescriptionHistory?.length > 0 ? (
              <div className="d-flex align-items-center justify-content-between p-3" style={{ border: "1px solid #e2e8f0", borderRadius: "8px", backgroundColor: "#f8fafc" }}>
                <div>
                  <div style={{ color: "#64748b", fontSize: "12px", fontWeight: "600", marginBottom: "4px" }}>
                    OPD Visit - {dayjs(prescriptionHistory[0]?.created_at).format("DD MMM YYYY")}
                  </div>
                  <div style={{ color: "#0f172a", fontSize: "14px", fontWeight: "600" }}>
                    {prescriptionHistory[0]?.prescription?.diagnosis?.length > 0 ? prescriptionHistory[0].prescription.diagnosis.join(", ") : "General Consultation"}
                  </div>
                </div>
                {details?.patient__abha_number && (
                  <div style={{ backgroundColor: "#e0f2fe", color: "#0369a1", padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "600" }}>
                    Linked
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center p-3" style={{ color: "#94a3b8" }}>No visits recorded yet</div>
            )}
          </div>
        </div>

        {/* COLUMN 3 */}
        <div className="d-flex flex-column" style={{ flex: 1.5, minWidth: "400px" }}>
          <div style={{ backgroundColor: "#fff", borderRadius: "12px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", height: "100%" }}>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h6 style={{ color: "#334155", fontWeight: "700", margin: 0 }}>EHR Document</h6>
              <div className="d-flex align-items-center" style={{ gap: "12px" }}>
                <span style={{ color: "#64748b", fontSize: "14px", fontWeight: "600", cursor: "pointer" }}><ScanOutlined className="mr-1" /> Scan Document</span>
                <span style={{ color: "#0ea5e9", fontSize: "14px", fontWeight: "600", cursor: "pointer" }} onClick={() => setFileUploadModal(true)}><UploadOutlined className="mr-1" /> Upload Files</span>
              </div>
            </div>
            
            <div className="d-flex mb-3" style={{ gap: "20px", borderBottom: "1px solid #e2e8f0", paddingBottom: "8px" }}>
              <span style={{ color: "#0ea5e9", fontWeight: "600", fontSize: "14px", borderBottom: "2px solid #0ea5e9", paddingBottom: "8px", marginBottom: "-9px", cursor: "pointer" }}>Upload Files</span>
              <span style={{ color: "#94a3b8", fontWeight: "600", fontSize: "14px", cursor: "pointer" }}>Generated Text</span>
            </div>

            {/* Drag and Drop Area */}
            <div 
              className="d-flex flex-column align-items-center justify-content-center"
              style={{ 
                height: "120px", 
                backgroundColor: "#f8fafc", 
                border: "2px dashed #cbd5e1", 
                borderRadius: "8px",
                marginBottom: "20px",
                cursor: "pointer"
              }}
              onClick={() => setFileUploadModal(true)}
            >
              <UploadOutlined style={{ fontSize: "24px", color: "#94a3b8", marginBottom: "8px" }} />
              <div style={{ color: "#64748b", fontSize: "14px" }}>Drop files here or click to upload</div>
            </div>

            <h6 style={{ color: "#64748b", fontSize: "12px", fontWeight: "700", marginBottom: "12px" }}>LAST 3 RECORDS</h6>
            
            <div className="d-flex flex-column" style={{ gap: "12px" }}>
              {[...(fileHistory || []), ...(extraFileList || [])]?.slice(0, 3).map((each, index) => {
                const getFileName = () => {
                  if (each.file_name) return each.file_name;
                  if (each.file && each.file.file_name) return each.file.file_name;
                  const fileUrl = each.file_url || (each.file && each.file.file_url) || (typeof each.file === 'string' ? each.file : null);
                  if (fileUrl && typeof fileUrl === 'string') {
                    const urlParts = fileUrl.split('/');
                    const fileName = urlParts[urlParts.length - 1];
                    return fileName || 'Document';
                  }
                  return 'Document';
                };
                
                return (
                  <div key={index} className="d-flex align-items-center justify-content-between p-3" style={{ border: "1px solid #e2e8f0", borderRadius: "8px" }}>
                    <div className="d-flex align-items-center">
                      <div style={{ width: "36px", height: "36px", borderRadius: "8px", backgroundColor: "#fee2e2", color: "#ef4444", display: "flex", alignItems: "center", justifyContent: "center", marginRight: "12px" }}>
                        <FilePdfOutlined />
                      </div>
                      <div>
                        <div style={{ color: "#0f172a", fontSize: "14px", fontWeight: "600" }}>{getFileName()}</div>
                        <div style={{ color: "#94a3b8", fontSize: "12px" }}>{each.date || dayjs().format("YYYY-MM-DD")} • EHR Record</div>
                      </div>
                    </div>
                    <Button 
                      type="text" 
                      onClick={() => {
                        const url = each.file_url || (each.file && each.file.file_url) || (typeof each.file === 'string' ? each.file : null) || (each.file && each.file.url);
                        if(url) window.open(url, "_blank");
                      }}
                      style={{ color: "#0ea5e9", fontWeight: "600" }}
                    >
                      View
                    </Button>
                  </div>
                );
              })}
              {([...(fileHistory || []), ...(extraFileList || [])]?.length === 0) && (
                 <div className="text-center" style={{ color: "#94a3b8", padding: "10px" }}>No files uploaded</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* PATIENT HEALTH TRENDS CHART SECTION */}
      <div className="mt-4" style={{ backgroundColor: "#fff", borderRadius: "12px", padding: "20px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", margin: "0 2px 20px 2px" }}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h6 style={{ color: "#334155", fontWeight: "700", margin: 0 }}>Patient Health Trends</h6>
          <div className="d-flex" style={{ backgroundColor: "#f1f5f9", padding: "4px", borderRadius: "24px" }}>
            <div style={{ padding: "6px 16px", backgroundColor: "#fff", borderRadius: "20px", fontSize: "13px", fontWeight: "600", color: "#0f172a", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", cursor: "pointer" }}>Vitals</div>
            <div style={{ padding: "6px 16px", borderRadius: "20px", fontSize: "13px", fontWeight: "600", color: "#64748b", cursor: "pointer" }}>Investigations</div>
            <div style={{ padding: "6px 16px", borderRadius: "20px", fontSize: "13px", fontWeight: "600", color: "#64748b", cursor: "pointer" }}>Blood Sugar</div>
          </div>
        </div>
        
        {/* Simple SVG Chart Visualization */}
        <div style={{ width: "100%", height: "250px", position: "relative", paddingLeft: "10px", paddingBottom: "30px" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: "30px", width: "1px", backgroundColor: "#e2e8f0" }}></div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: "30px", height: "1px", backgroundColor: "#e2e8f0" }}></div>
          
          {(() => {
            const chartData = (prescriptionHistory || []).slice(0, 10).reverse();
            if (chartData.length === 0) return <div className="w-100 h-100 d-flex align-items-center justify-content-center text-muted">No vitals data available to trend</div>;

            const maxVal = 200; // max Y axis value
            const minVal = 0;
            const points = chartData.map((record, index) => {
              const x = (index / Math.max(chartData.length - 1, 1)) * 100; // percentage
              const sys = parseFloat(record?.prescription?.vital_sign?.high_bp || 0);
              const dia = parseFloat(record?.prescription?.vital_sign?.low_bp || 0);
              const pulse = parseFloat(record?.prescription?.vital_sign?.pulse || 0);
              return { x, sys, dia, pulse, date: dayjs(record.created_at).format("DD MMM") };
            });

            // generate path strings
            const sysPath = points.filter(p => p.sys > 0).map((p, i) => `${i===0?'M':'L'} ${p.x}% ${100 - (p.sys/maxVal)*100}%`).join(' ');
            const diaPath = points.filter(p => p.dia > 0).map((p, i) => `${i===0?'M':'L'} ${p.x}% ${100 - (p.dia/maxVal)*100}%`).join(' ');
            const pulsePath = points.filter(p => p.pulse > 0).map((p, i) => `${i===0?'M':'L'} ${p.x}% ${100 - (p.pulse/maxVal)*100}%`).join(' ');

            return (
              <>
                <svg style={{ width: "100%", height: "100%", overflow: "visible" }}>
                  {sysPath && <path d={sysPath} fill="none" stroke="#ef4444" strokeWidth="3" strokeLinejoin="round" />}
                  {diaPath && <path d={diaPath} fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinejoin="round" />}
                  {pulsePath && <path d={pulsePath} fill="none" stroke="#10b981" strokeWidth="3" strokeLinejoin="round" />}

                  {/* Draw points */}
                  {points.map((p, i) => (
                    <g key={i}>
                      {p.sys > 0 && <circle cx={`${p.x}%`} cy={`${100 - (p.sys/maxVal)*100}%`} r="5" fill="#ef4444" stroke="#fff" strokeWidth="2" />}
                      {p.dia > 0 && <circle cx={`${p.x}%`} cy={`${100 - (p.dia/maxVal)*100}%`} r="5" fill="#3b82f6" stroke="#fff" strokeWidth="2" />}
                      {p.pulse > 0 && <circle cx={`${p.x}%`} cy={`${100 - (p.pulse/maxVal)*100}%`} r="5" fill="#10b981" stroke="#fff" strokeWidth="2" />}
                    </g>
                  ))}
                </svg>

                {/* X-axis labels */}
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "25px" }}>
                  {points.map((p, i) => (
                    <div key={i} style={{ position: "absolute", left: `${p.x}%`, transform: "translateX(-50%)", fontSize: "12px", color: "#64748b" }}>
                      {p.date}
                    </div>
                  ))}
                </div>
              </>
            );
          })()}
          
          {/* Legend */}
          <div style={{ position: "absolute", top: 0, right: 0, display: "flex", gap: "16px" }}>
            <div className="d-flex align-items-center"><div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#ef4444", marginRight: "6px" }}></div><span style={{ fontSize: "12px", color: "#64748b" }}>Systolic</span></div>
            <div className="d-flex align-items-center"><div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#3b82f6", marginRight: "6px" }}></div><span style={{ fontSize: "12px", color: "#64748b" }}>Diastolic</span></div>
            <div className="d-flex align-items-center"><div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#10b981", marginRight: "6px" }}></div><span style={{ fontSize: "12px", color: "#64748b" }}>Pulse</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TestComponent;
