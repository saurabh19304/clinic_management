import React, { useEffect } from "react";
function Anatomy() {
  return (
    <div style={{minHeight:"100vh"}} className="">
        <div className=" mx-4 my-3">
        <h6 className=" d-flex align-items-center">Anatomy</h6>
        </div>
        
        <div style={{height:"110vh"}} className="d-flex flex-column justify-content-center align-items-center  ">
        <iframe
          src="https://www.zygotebody.com/"
          width="97%"
          height="100%"
          frameBorder="0" // To remove the iframe border
        />
      </div>
    </div>
  );
}

export default Anatomy;
