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


// import React from "react";
// import { Skeleton } from "antd";
// import "./BranchLoading.css"; // Optional CSS for additional styling

// function BranchLoading() {
//   return (
//     <div className="branch-loading-container">
//       <div className="d-flex justify-content-between align-items-center">
//         <div className="d-flex align-items-center">
//           <Skeleton.Avatar 
//             size={80} 
//             shape="square" 
//             active 
//             className="branch-avatar-skeleton"
//           />
//           <div className="mx-3 branch-details-skeleton">
//             <Skeleton 
//               paragraph={{ rows: 1, width: '60%' }} 
//               title={false} 
//               active 
//               className="branch-name-skeleton"
//             />
//             <Skeleton 
//               paragraph={{ rows: 1, width: '80%' }} 
//               title={false} 
//               active 
//               className="branch-establishment-skeleton"
//             />
//             <Skeleton 
//               paragraph={{ rows: 1, width: '70%' }} 
//               title={false} 
//               active 
//               className="branch-address-skeleton"
//             />
//             <Skeleton 
//               paragraph={{ rows: 1, width: '40%' }} 
//               title={false} 
//               active 
//               className="branch-role-skeleton"
//             />
//           </div>
//         </div>
//         <div className="branch-action-skeleton">
//           <Skeleton.Button
//             active
//             type="primary"
//             size="large"
//             style={{ width: "120px", height: "38px" }}
//             className="branch-button-skeleton"
//           />
//         </div>
//       </div>
//     </div>
//   );
// }

// export default BranchLoading;