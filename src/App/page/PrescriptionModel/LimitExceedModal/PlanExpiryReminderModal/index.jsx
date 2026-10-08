// import React from "react";
// import { Modal } from "antd";
// import { SafetyCertificateFilled } from "@ant-design/icons";
// import "./index.css";

// const PlanExpiryReminderModal = ({
//   open,
//   onClose,
//   subscription,
//   onRenew,
// }) => {
//   return (
//     <Modal
//       open={open}
//       onCancel={onClose}
//       footer={null}
//       centered
//       width={440}
//       className="expiry-reminder-modal"
//       closable={true}
//       mask={true}
//       maskClosable={false}
//     >
//       <div className="expiry-reminder">

//         <div className="expiry-icon-wrapper">
//           <SafetyCertificateFilled className="expiry-icon" />
//           <span className="expiry-icon-mark">!</span>
//         </div>

//         <h2>
//           Action required : your health plan expires soon
//         </h2>

//         <p className="expiry-description">
//           To avoid interruptions in your healthcare coverage and portal
//           access, please renew your plan.
//         </p>

//         <div className="subscription-info">

//           <div className="subscription-row">
//             <span>Current plan</span>

//             <strong>
//               {subscription?.plan_name || "Comprehensive Care Tier 1"}
//             </strong>
//           </div>

//           <div className="subscription-row">
//             <span>What will be covered</span>

//             <strong>
//               {subscription?.coverage || "Self + 1 Dependent"}
//             </strong>
//           </div>

//           <div className="subscription-row">
//             <span>Expires</span>

//             <strong className="expiry-date">
//               {subscription?.end_date || "14 Sept, 2026"}
//             </strong>
//           </div>

//         </div>

//         <button
//           type="button"
//           className="renew-button"
//           onClick={onRenew}
//         >
//           Renew plan now
//         </button>

//         <button
//           type="button"
//           className="remind-button"
//           onClick={onClose}
//         >
//           Remind me later
//         </button>

//       </div>
//     </Modal>
//   );
// };

// export default PlanExpiryReminderModal;





/*best one yet*/

import React from "react";
import { Modal } from "antd";
import "./index.css";

const PlanExpiryReminderModal = ({
  open,
  onClose,
  subscription,
  onRenew,
}) => {
  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      centered
      width={440}
      className="expiry-reminder-modal"
      closable={true}
      mask={true}
      maskClosable={false}
    >
      <div className="expiry-reminder">

        <div className="expiry-icon-wrapper">
          <div className="expiry-warning-icon">
            <span>!</span>
          </div>
        </div>

        <h2>
          Action required : your health plan expires soon
        </h2>

        <p className="expiry-description">
          To avoid interruptions in your healthcare coverage and portal
          access, please renew your plan.
        </p>

        <div className="subscription-info">

          <div className="subscription-row">
            <span>Current plan</span>

            <strong>
              {subscription?.plan_name || "Comprehensive Care Tier 1"}
            </strong>
          </div>

          <div className="subscription-row">
            <span>What will be covered</span>

            <strong>
              {subscription?.coverage || "Self + 1 Dependent"}
            </strong>
          </div>

          <div className="subscription-row">
            <span>Expires</span>

            <strong className="expiry-date">
              {subscription?.end_date || "14 Sept, 2026"}
            </strong>
          </div>

        </div>

        <button
          type="button"
          className="renew-button"
          onClick={onRenew}
        >
          Renew plan now
        </button>

        <button
          type="button"
          className="remind-button"
          onClick={onClose}
        >
          Remind me later
        </button>

      </div>
    </Modal>
  );
};

export default PlanExpiryReminderModal;