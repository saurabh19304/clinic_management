import React, { useMemo, useState } from "react";
import ExtraCard from "./ExtraCard";
import VideoIcon from "../../../assest/images/dashboard/video-guide-icon.svg";
import { Button, Col, Tag } from "antd";
const Videos = ({ data }) => {
  const [showAll, setShowAll] = useState(false);
  const videos = data ?? [];

  const visibleVideos = useMemo(() => {
    if (showAll) {
      return videos;
    }
    return videos.slice(0, 3);
  }, [videos, showAll]);

  if (videos.length === 0) {
    return null;
  }

  return (
    <Col md={8} xs={24}>
      <ExtraCard title={"Video Guide"} icon={VideoIcon}>
        {visibleVideos?.map((each) => (
          <a key={each?.id} href={each?.link} target="__blank">
            <div
              className="d-flex align-items-center mb-3 th-black"
              style={{ gap: 10 }}
            >
              <img
                src={each?.image_url}
                height={70}
                className="th-br-8 shadow-sm"
              />
              <div className="">
                {each?.most_watched && (
                  <Tag className="th-br-10 th-8 px-1 py-0" color="volcano">
                    Most Watched
                  </Tag>
                )}
                <div className="th-fw-500 th-12 mt-1">{each?.title}</div>
              </div>
            </div>
          </a>
          
        ))}
        {videos.length > 3 ? (
          <div className="d-flex justify-content-end">
            <Button type="link" onClick={() => setShowAll((prev) => !prev)}>
              {showAll ? "View Less" : "See All"}
            </Button>
          </div>
        ) : null}
      </ExtraCard>
    </Col>
  );
};

export default Videos;
