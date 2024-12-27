import React from "react";
import ExtraCard from "./ExtraCard";
import WhatsNewIcon from "../../../assest/images/dashboard/whats-new-icon.svg";
import { Col } from "antd";
import { useNavigate } from "react-router-dom";
const WhatsNew = ({ data }) => {
  const navigate = useNavigate();
  if (data?.length == 0) {
    return null;
  }

  return (
    <Col md={8} xs={24}>
      <ExtraCard
        title={"What's New"}
        icon={WhatsNewIcon}
        noChildrenBottomPadding={true}
      >
        <div className="mb-3 d-flex flex-wrap justify-content-between">
          <div className="th-fw-500 th-12">{data[0]?.title}</div>
          <div
            onClick={() => {
              navigate(`${data[0]?.link}`);
            }}
            className=" th-pointer th-bg-primary th-white th-br-10 px-2"
          >
            Try Now
          </div>
        </div>
        <img
          src={data[0]?.image_url}
          // height={170}
          style={{
            // maxWidth: "100%",
            width: "100%",
    height: "100%",
    objectFit: "cover",
            borderStartStartRadius: "15px",
            borderStartEndRadius: "15px",
          }}
        />
        {/* <div
        className="mt-3 w-100  th-bg-img"
        style={{
          backgroundImage: `url(${FeatureImage})`,
          height: "200px",
        }}
      ></div> */}
      </ExtraCard>
    </Col>
  );
};

export default WhatsNew;
