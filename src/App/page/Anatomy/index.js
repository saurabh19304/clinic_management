import React, { useEffect } from "react";
function Anatomy() {
  return (
    <div style={{height:"100vh"}} className="">
        <div className="mx-5 mb-3">
        <h6 className="mr-4 d-flex align-items-center">Anatomy</h6>
        </div>
        
        <div style={{height:"100vh"}} className="d-flex flex-column justify-content-center align-items-center ">
        <iframe
          src="https://www.zygotebody.com/"
          width="95%"
          height="100%"
          frameBorder="0" // To remove the iframe border
        />
      </div>
    </div>
  );
}

export default Anatomy;
