import React, { useEffect } from "react";
import PauseEqueue from "../../page/PauseEqueue";
import { Avatar, Badge, Divider, Drawer } from "antd";
function EqueueTvDrawer({
  showTvDrawer,
  setShowTvDrawer,
  queue,
  getRandomColor,
  fetchQueue,
}) {
  console.log(showTvDrawer, "showTvDrawer");
  useEffect(() => {
    if (!showTvDrawer) return;
    const equeTimeOut = setInterval(() => {
      fetchQueue();
    }, 100000);

    return () => clearInterval(equeTimeOut);
  }, []);
  return (
    <Drawer
      title="Patient List"
      placement={"left"}
      onClose={() => setShowTvDrawer(false)}
      open={showTvDrawer}
      width="100%"
    >
      <div className="d-flex flex-column justify-content-center align-items-center">
        <div
          className="d-flex flex-column justify-content-center align-items-center border th-br-10 "
          style={{
            width: "50%",
            backgroundColor: "#edf7fc",
          }}
        >
          {[
            ...queue,
            ...queue,
            ...queue,
            ...queue,
            ...queue,
            ...queue,
            ...queue,
            ...queue,
          ]?.map((each) => (
            <>
              <div className="d-flex align-items-center">
                <Badge
                  size="large"
                  color={getRandomColor(each?.equeue_no)}
                  count={each?.equeue_no}
                >
                  <Avatar className="" size="large">
                    {each?.patient__first_name?.substring(0, 1)}
                  </Avatar>
                </Badge>{" "}
                <div className="px-3">
                  <h3 className="p-0  m-0">
                    {each?.patient__first_name} {each?.patient__middle_name}{" "}
                    {each?.patient__last_name}
                  </h3>
                  <span>
                    <p>{each?.reason}</p>
                  </span>
                  <Divider className="my-2" />
                </div>
              </div>
            </>
          ))}
        </div>
      </div>
    </Drawer>
  );
}

export default EqueueTvDrawer;
