// import React from "react";
// import { Skeleton } from "antd";
// function BranchLoading() {
//   return (
//     <div className="py-3 px-3">
//       <div className="d-flex justify-content-between align-items-center">
//         <div className="d-flex align-items-center">
//           <Skeleton.Avatar size={80} shape="square" />
//           <div className="mx-3 ">
//             <div className="">
//               <Skeleton.Input size="small" />
//             </div>
//             <Skeleton.Input size="middle" />
//           </div>
//         </div>
//         <Skeleton.Button
//           type="primary"
//           size="large"
//           style={{ minWidth: "100px" }}
//         />
//       </div>
//     </div>
//   );
// }

// export default BranchLoading;

import React from "react";
import { Skeleton } from "antd";

function BranchLoading() {
  return (
    <div className="py-3 px-3">
      <div className="d-flex justify-content-between align-items-center">
        <div className="d-flex align-items-center">
          <Skeleton.Avatar size={80} shape="square" />
          <div className="mx-3 ">
            <div className="">
              <Skeleton.Input size="small" />
            </div>
            <Skeleton.Input size="middle" />
          </div>
        </div>
        <Skeleton.Button
          type="primary"
          size="large"
          style={{ minWidth: "100px" }}
        />
      </div>
    </div>
  );
}

export default BranchLoading;