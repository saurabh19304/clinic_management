import React, { useEffect } from "react";
import PauseEqueue from "../../page/PauseEqueue";
import { Button, Drawer } from "antd";
function AnatomyDrawer({ showAnatomyDrawer, setShowAnatomyDrawer }) {
  return (
    <Drawer
      title={
        <div className="d-flex align-items-center " >
         <h6 className="mr-4 d-flex align-items-center">Anatomy</h6>
         <Button
                      type="primary"
                      htmlType="button"
                      onClick={() => {
                        window.open('/anatomy', '_blank');                      }}      
                    >
                     Open In New Tab
                    </Button>
        </div>

      }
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
