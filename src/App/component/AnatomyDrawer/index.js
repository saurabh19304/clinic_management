import React, { useEffect } from "react";
import PauseEqueue from "../../page/PauseEqueue";
import { Button, Drawer } from "antd";
function AnatomyDrawer({ showAnatomyDrawer, setShowAnatomyDrawer }) {
  return (
    <Drawer
      title={
        <div className="d-flex align-items-center " >
         <h6 className="mr-4 d-flex align-items-center">Anatomy</h6>
         {/* <Button
                      type="primary"
                      htmlType="button"
                      onClick={() => {
                            // const a = document.createElement("a");
                            // a.href = '/anatomy-drawer';
                            // a.target = "__blank";
                            // a.click();
                            // a.remove();
                            window.open('/anatomy-drawer', '_blank');
                      }}      
                    >
                     Open In New Tab
                    </Button> */}

{/* <a
          href="/anatomy-drawer"
          target="_blank"
          rel="noopener noreferrer"
        >
          Open Anatomy in New Tab
        </a> */}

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
