import React, { useEffect } from "react";
import PauseEqueue from "../../page/PauseEqueue";
import { Drawer } from "antd";
function AnatomyDrawer({ showAnatomyDrawer, setShowAnatomyDrawer }) {
  return (
    <Drawer
      title="Anatomy"
      placement={"left"}
      onClose={() => setShowAnatomyDrawer(false)}
      open={showAnatomyDrawer}
      width="100%"
    >
      <div className="d-flex flex-column justify-content-center align-items-center h-100">
        <iframe
          src="https://www.zygotebody.com/"
          width="95%"
          height="100%"
          frameBorder="0" // To remove the iframe border
        />
      </div>
    </Drawer>
  );
}

export default AnatomyDrawer;
