import React from "react";
import ExtraCard from "./ExtraCard";
import VideoIcon from "../../../assest/images/dashboard/video-guide-icon.svg";
import VideoThumbnail from "../../../assest/images/dashboard/video-thumbnail.png";
import { Tag } from "antd";
const Videos = () => {
  return (
    <ExtraCard title={"Features and Quick tips"} icon={VideoIcon}>
      {[1, 2]?.map((each) => (
        <div className="d-flex align-items-center mb-3" style={{ gap: 10 }}>
          <img src={VideoThumbnail} height={70} />
          <div className="">
            <Tag className="th-br-10 th-10" color="volcano">
              Most Watched
            </Tag>
            <div className="th-fw-500 th-12 mt-1">
              Step-1, How to create a daily eQueue for patients to make Faster
              Online Appointments
            </div>
          </div>
        </div>
      ))}
    </ExtraCard>
  );
};

export default Videos;
