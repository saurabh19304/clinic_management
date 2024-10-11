import React from "react";
import ExtraCard from "./ExtraCard";
import WhatsNewIcon from "../../../assest/images/dashboard/whats-new-icon.svg";
import FeatureImage from "../../../assest/images/dashboard/new-feature-ss.png";
const WhatsNew = () => {
  return (
    <ExtraCard
      title={"What's New"}
      icon={WhatsNewIcon}
      noChildrenBottomPadding={true}
    >
      <div className="mb-3 d-flex flex-wrap justify-content-between">
        <div className="th-fw-500">Transaction feature now has in new look</div>
        <div className="th-bg-primary th-white th-br-10 px-2">Try Now</div>
      </div>
      <img src={FeatureImage} height={180} style={{ maxWidth: "100%" }} />
      {/* <div
        className="mt-3 w-100  th-bg-img"
        style={{
          backgroundImage: `url(${FeatureImage})`,
          height: "200px",
        }}
      ></div> */}
    </ExtraCard>
  );
};

export default WhatsNew;
