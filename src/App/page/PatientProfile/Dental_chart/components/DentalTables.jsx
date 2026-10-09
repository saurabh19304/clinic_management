import React from "react";
import { DeleteOutlined } from "@ant-design/icons";

const DentalTables = ({
  treatmentPlans,
  planSubtotal,
  onDeletePlan,
  oralFindings,
  onDeleteFinding,
  procedures,
  onDeleteProcedure,
}) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* CARD 1: Treatment Plan */}
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: "18px",
          padding: "20px 24px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: "12px", marginBottom: "16px" }}>
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "10px",
              backgroundColor: "#E2EFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#003056",
              fontSize: "18px",
            }}
          >
            🦷
          </div>
          <div>
            <h4 style={{ margin: 0, fontSize: "16px", fontWeight: "700", color: "#003056" }}>
              Treatment Plan
            </h4>
            <div style={{ fontSize: "12px", color: "#64748B", marginTop: "2px" }}>
              Every tooth that isn't marked Healthy, kept in sync with the chart above
            </div>
          </div>
        </div>

        {treatmentPlans.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "36px 0",
              color: "#64748B",
              fontSize: "13px",
            }}
          >
            Nothing planned yet - select teeth on the chart above and set a status to get started.
          </div>
        ) : (
          <div>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
              <thead>
                <tr style={{ color: "#64748B", textAlign: "left", borderBottom: "1px solid #F1F5F9" }}>
                  <th style={{ padding: "10px 8px", fontWeight: "600" }}>TOOTH</th>
                  <th style={{ padding: "10px 8px", fontWeight: "600" }}>TYPE</th>
                  <th style={{ padding: "10px 8px", fontWeight: "600" }}>STATUS</th>
                  <th style={{ padding: "10px 8px", fontWeight: "600" }}>STAGE</th>
                  <th style={{ padding: "10px 8px", fontWeight: "600" }}>DATE</th>
                  <th style={{ padding: "10px 8px", fontWeight: "600" }}>PRICE</th>
                  <th style={{ padding: "10px 8px", width: "40px" }}></th>
                </tr>
              </thead>
              <tbody>
                {treatmentPlans.map((plan) => (
                  <tr key={plan.id} style={{ borderBottom: "1px solid #F8FAFC" }}>
                    <td style={{ padding: "12px 8px", fontWeight: "700", color: "#003056", fontSize: "15px" }}>
                      {plan.toothNumber}
                    </td>
                    <td style={{ padding: "12px 8px", color: "#334155" }}>{plan.type}</td>
                    <td style={{ padding: "12px 8px" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                        <span
                          style={{
                            width: "7px",
                            height: "7px",
                            borderRadius: "50%",
                            backgroundColor: plan.statusColor,
                          }}
                        />
                        <strong style={{ color: plan.statusColor }}>{plan.statusLabel}</strong>
                      </span>
                    </td>
                    <td style={{ padding: "12px 8px", color: "#334155" }}>{plan.stage}</td>
                    <td style={{ padding: "12px 8px", color: "#64748B" }}>{plan.date}</td>
                    <td style={{ padding: "12px 8px", fontWeight: "700", color: "#0F172A" }}>
                      ₹{plan.price}
                    </td>
                    <td style={{ padding: "12px 8px", textAlign: "right" }}>
                      <DeleteOutlined
                        onClick={() => onDeletePlan(plan.id)}
                        style={{ color: "#94A3B8", cursor: "pointer" }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Subtotal Footer */}
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                padding: "16px 8px 4px 8px",
                borderTop: "1px solid #F1F5F9",
                marginTop: "8px",
              }}
            >
              <span style={{ fontSize: "14px", fontWeight: "700", color: "#003056" }}>
                Subtotal: ₹{planSubtotal}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* CARD 2: Oral Findings */}
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: "18px",
          padding: "20px 24px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: "12px", marginBottom: "16px" }}>
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "10px",
              backgroundColor: "#FEF2F2",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#EF4444",
              fontSize: "18px",
            }}
          >
            🔍
          </div>
          <div>
            <h4 style={{ margin: 0, fontSize: "16px", fontWeight: "700", color: "#003056" }}>
              Oral Findings
            </h4>
            <div style={{ fontSize: "12px", color: "#64748B", marginTop: "2px" }}>
              Kept in sync with the chart above
            </div>
          </div>
        </div>

        {oralFindings.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "36px 0",
              color: "#64748B",
              fontSize: "13px",
            }}
          >
            Nothing planned yet - select teeth on the chart above and set a status to get started.
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
            <thead>
              <tr style={{ color: "#64748B", textAlign: "left", borderBottom: "1px solid #F1F5F9" }}>
                <th style={{ padding: "10px 8px", fontWeight: "600" }}>TOOTH</th>
                <th style={{ padding: "10px 8px", fontWeight: "600" }}>FINDING</th>
                <th style={{ padding: "10px 8px", fontWeight: "600" }}>AREA</th>
                <th style={{ padding: "10px 8px", fontWeight: "600" }}>DATE</th>
                <th style={{ padding: "10px 8px", fontWeight: "600" }}>NOTES</th>
                <th style={{ padding: "10px 8px", width: "40px" }}></th>
              </tr>
            </thead>
            <tbody>
              {oralFindings.map((finding) => (
                <tr key={finding.id} style={{ borderBottom: "1px solid #F8FAFC" }}>
                  <td style={{ padding: "12px 8px", fontWeight: "700", color: "#003056", fontSize: "15px" }}>
                    {Array.isArray(finding.toothNumbers) && finding.toothNumbers.length > 0
                      ? finding.toothNumbers.join(", ")
                      : finding.toothNumber || finding.toothId || "-"}
                  </td>
                  <td style={{ padding: "12px 8px", fontWeight: "600", color: "#0F172A" }}>
                    {finding.finding}
                  </td>
                  <td style={{ padding: "12px 8px", color: "#334155" }}>{finding.area}</td>
                  <td style={{ padding: "12px 8px", color: "#64748B" }}>{finding.date}</td>
                  <td style={{ padding: "12px 8px", color: "#64748B" }}>{finding.notes}</td>
                  <td style={{ padding: "12px 8px", textAlign: "right" }}>
                    <DeleteOutlined
                      onClick={() => onDeleteFinding(finding.id)}
                      style={{ color: "#94A3B8", cursor: "pointer" }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* CARD 3: Procedures */}
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: "18px",
          padding: "20px 24px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: "12px", marginBottom: "16px" }}>
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "10px",
              backgroundColor: "#F5EEFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#8A38F5",
              fontSize: "18px",
            }}
          >
            📋
          </div>
          <div>
            <h4 style={{ margin: 0, fontSize: "16px", fontWeight: "700", color: "#003056" }}>
              Procedures
            </h4>
            <div style={{ fontSize: "12px", color: "#64748B", marginTop: "2px" }}>
              Kept in sync with the chart above
            </div>
          </div>
        </div>

        {procedures.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "36px 0",
              color: "#64748B",
              fontSize: "13px",
            }}
          >
            Nothing planned yet - select teeth on the chart above and set a status to get started.
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
            <thead>
              <tr style={{ color: "#64748B", textAlign: "left", borderBottom: "1px solid #F1F5F9" }}>
                <th style={{ padding: "10px 8px", fontWeight: "600" }}>TOOTH</th>
                <th style={{ padding: "10px 8px", fontWeight: "600" }}>PROCEDURE</th>
                <th style={{ padding: "10px 8px", fontWeight: "600" }}>AREA</th>
                <th style={{ padding: "10px 8px", fontWeight: "600" }}>DATE</th>
                <th style={{ padding: "10px 8px", fontWeight: "600" }}>NOTES</th>
                <th style={{ padding: "10px 8px", width: "40px" }}></th>
              </tr>
            </thead>
            <tbody>
              {procedures.map((proc) => (
                <tr key={proc.id} style={{ borderBottom: "1px solid #F8FAFC" }}>
                  <td style={{ padding: "12px 8px", fontWeight: "700", color: "#003056", fontSize: "15px" }}>
                    {Array.isArray(proc.toothNumbers) && proc.toothNumbers.length > 0
                      ? proc.toothNumbers.join(", ")
                      : proc.toothNumber || proc.toothId || "-"}
                  </td>
                  <td style={{ padding: "12px 8px", fontWeight: "600", color: "#0F172A" }}>
                    {proc.procedure}
                  </td>
                  <td style={{ padding: "12px 8px", color: "#334155" }}>{proc.area}</td>
                  <td style={{ padding: "12px 8px", color: "#64748B" }}>
                    {Array.isArray(proc.visits) && proc.visits.length > 0
                      ? proc.visits.map((v) => v.date).join(", ")
                      : proc.date || "-"}
                  </td>
                  <td style={{ padding: "12px 8px", color: "#64748B" }}>
                    {proc.notes || (proc.visitCount ? `Visits: ${proc.visitCount}` : "-")}
                  </td>
                  <td style={{ padding: "12px 8px", textAlign: "right" }}>
                    <DeleteOutlined
                      onClick={() => onDeleteProcedure(proc.id)}
                      style={{ color: "#94A3B8", cursor: "pointer" }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default DentalTables;
