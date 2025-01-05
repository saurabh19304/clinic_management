import React from "react";

const SectionHeader = ({ icon, title, iconBgColor, iconColor }) => {
  return (
    <div className="d-flex px-2 align-items-center" style={{ gap: "10px" }}>
      <div
        className="p-2 shadow-sm"
        style={{
          borderRadius: "0px 0px 4px 4px",
          background: iconBgColor,
          color: iconColor,
        }}
      >
        {icon}
      </div>
      <h5 className="m-0" style={{ color: iconBgColor }}>
        {title}
      </h5>
    </div>
  );
};

export default SectionHeader;
