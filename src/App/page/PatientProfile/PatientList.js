// import React from "react";
// import PatientCard from "./patientCard";
// import { Empty } from "antd";
// import dayjs from "dayjs";

// // Helper function to safely format dates
// const formatDate = (dateString) => {
//   if (!dateString) return "N/A";
//   try {
//     return dayjs(dateString).format("DD MMM YYYY");
//   } catch (error) {
//     console.error("Date formatting error:", error);
//     return "N/A";
//   }
// };

// function PatientList({
//   list,
//   selectedTab,
//   selectedPatient,
//   setSelectedPatient,
//   collapsed,
//   setCollapsed,
// }) {
//   return (
//     <div
//       className="th-hidden-scrollbar"
//       style={{ maxHeight: "100%", overflowY: "scroll" }}
//     >
//       {list?.length > 0 ? (
//         list?.map((each) => (
//           <PatientCard
//             selected={selectedPatient?.id == each?.id}
//             onClick={() => {
//               setSelectedPatient(each);
//               setCollapsed(true);
//             }}
//             details={each}
//             collapsed={collapsed}
//             key={each?.id}
//           />
//         ))
//       ) : (
//         <div className="mt-5">
//           <Empty description={`No patients in ${selectedTab}`} />
//         </div>
//       )}
//     </div>
//   );
// }

// export default PatientList;


import React from "react";
import PatientCard from "./patientCard";
import { Empty } from "antd";

function PatientList({
  list,
  selectedTab,
  selectedPatient,
  setSelectedPatient,
  collapsed,
  setCollapsed,
}) {
  return (
    <div
      className="th-hidden-scrollbar"
      style={{ maxHeight: "100%", overflowY: "scroll" }}
    >
      {list?.length > 0 ? (
        list?.map((each) => (
          <PatientCard
            selected={selectedPatient?.id == each?.id}
            onClick={() => {
              setSelectedPatient(each);
              setCollapsed(true);
            }}
            details={each}
            collapsed={collapsed}
            key={each?.id}
          />
        ))
      ) : (
        <div className="mt-5">
          <Empty description={`No patients in ${selectedTab}`} />
        </div>
      )}
    </div>
  );
}

export default PatientList;