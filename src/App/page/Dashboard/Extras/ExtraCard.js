import React from "react";

const ExtraCard = ({
  title,
  icon,
  children,
  noChildrenBottomPadding = false,
}) => {
  return (
    <div
      className="shadow-sm  th-br-20 detail-card h-auto pb-3"
      // style={{ maxHeight: "270px" }}
    >
      <div className="px-3 py-2 " style={{ borderBottom: "1px solid #CCCCCC" }}>
        <div className="d-flex  align-items-center">
          <img className="mr-2" src={icon} height={18} />
          <p className="m-0 th-18 th-fw-500">{title}</p>
        </div>
      </div>
      <div
        className={"px-3 pt-3 " + (noChildrenBottomPadding ? "" : "pb-3")}
        style={{
          // maxHeight: "220px",
          overflowY: "scroll",
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default ExtraCard;
