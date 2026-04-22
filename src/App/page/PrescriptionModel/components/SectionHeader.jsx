import React from "react";

const SectionHeader = ({ icon, title, iconBgColor: _iconBgColor, iconColor: _iconColor }) => {
  return (
    <div className="d-flex px-2 align-items-center" style={{ gap: "10px" }}>
      <div
        className="p-2"
        style={{
          borderRadius: "4px",
          background: "#E6EEFF",
          color: "#01549A",
          minWidth: "32px",
          minHeight: "32px",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icon}
      </div>
      <h5 className="m-0" style={{ color: "#11151f", fontSize: "16px", fontWeight: 600, fontFamily: '"Roboto", sans-serif', lineHeight: "100%", letterSpacing: "-0.02em", textAlign: "center" }}>
        {title}
      </h5>
    </div>
  );
};

export default SectionHeader;
