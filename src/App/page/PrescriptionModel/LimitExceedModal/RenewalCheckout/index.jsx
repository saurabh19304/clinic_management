





// /*best one*/
// import React, { useRef, useState } from "react";
// import {
//   Checkbox,
//   Modal,
//   message,
//   Select,
// } from "antd";
// import axios from "axios";
// import "./index.css";

// const RenewalCheckout = ({
//   open,
//   onClose,
//   subscription,
//   userName,
//   userEmail,
//   onContinue,
// }) => {
//   console.log("USER NAME:", userName);
// console.log("USER EMAIL:", userEmail);
//   const [paymentMethod, setPaymentMethod] = useState("card");
//   const [termsAccepted, setTermsAccepted] = useState(false);
//   const [paymentLoading, setPaymentLoading] = useState(false);
//   const [statusLoading, setStatusLoading] = useState(false);

//   const [billingData, setBillingData] = useState({
//     full_name: "",
//     country: "India",
//     address: "",
//   });
  

//   const [paymentSetup, setPaymentSetup] = useState(null);

//   const [cardData, setCardData] = useState({
//     cardNumber: "",
//     nameOnCard: "",
//     expiry: "",
//     cvv: "",
//   });

//   const [upiId, setUpiId] = useState("");

//   const [upgradePlanOpen, setUpgradePlanOpen] = useState(false);
//   const [selectedUpgradePlan, setSelectedUpgradePlan] = useState(null);
//   const [paymentCycle, setPaymentCycle] = useState("annual");
//   const plansContainerRef = useRef(null);

//   if (!open) return null;

//   const selectedPlanPrice = selectedUpgradePlan
//     ? Number(selectedUpgradePlan.prices[selectedUpgradePlan.cycle])
//     : Number(subscription?.charge || 21599);
//   const planPrice = selectedPlanPrice;
//   const tax = Number((planPrice * 0.18).toFixed(2));
//   const total = planPrice + tax;

//   const formatPrice = (value) =>
//     `₹${Number(value).toLocaleString("en-IN")}`;

//   const countryOptions = [
//     { value: "India", label: "India" },
//     { value: "United States", label: "United States" },
//     { value: "United Kingdom", label: "United Kingdom" },
//     { value: "Australia", label: "Australia" },
//     { value: "Canada", label: "Canada" },
//     {
//       value: "United Arab Emirates",
//       label: "United Arab Emirates",
//     },
//   ];

//   const handleBillingChange = (event) => {
//     const { name, value } = event.target;

//     setBillingData((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   const handleCountryChange = (value) => {
//     setBillingData((prev) => ({
//       ...prev,
//       country: value,
//     }));
//   };

//   const handleCardChange = (event) => {
//     const { name, value } = event.target;

//     setCardData((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   const handlePay = () => {
//      console.log("RENEWAL SUBSCRIPTION:", subscription);
//   console.log("RENEWAL SUBSCRIPTION ID:", subscription?.id);

//     if (!termsAccepted) {
//       message.warning(
//         "Please accept the terms and conditions."
//       );
//       return;
//     }

//     if (!billingData.full_name.trim()) {
//       message.warning("Please enter your full name.");
//       return;
//     }

//     if (!billingData.address.trim()) {
//       message.warning("Please enter your billing address.");
//       return;
//     }

//     if (!subscription?.id) {
//       message.error(
//         "Subscription information is missing."
//       );
//       return;
//     }

//     setPaymentLoading(true);

//     const serviceJson = [
//       {
//         charge: planPrice,
//         service: selectedUpgradePlan?.name || subscription?.plan_name,
//         gst: tax.toFixed(2),
//       },
//     ];

//     const formData = {
//       plan: subscription?.id,
//       amount: total,
//       service_json: JSON.stringify(serviceJson),
//       billing_address_json:
//         JSON.stringify(billingData),
//     };

//     console.log(
//       "RENEWAL PAYMENT REQUEST:",
//       formData
//     );

//     axios
//       .post(
//         "/apiV1/rzp/rzp-payment-gateway/",
//         formData
//       )
//       .then((res) => {
//         console.log(
//           "RENEWAL PAYMENT GATEWAY RESPONSE:",
//           res.data
//         );

//         const orderId = res?.data?.order_id;
//         const planUserMappingId = res?.data?.plan;

//         if (!orderId) {
//           message.error(
//             "Unable to create payment order."
//           );
//           return;
//         }

//         openRazorPay(
//           orderId,
//           planUserMappingId,
//           {
//             ...subscription,
//             charge: planPrice,
//             plan_name:
//               selectedUpgradePlan?.name ||
//               subscription?.plan_name ||
//               "Subscription Renewal",
//           }
//         );
//       })
//       .catch((error) => {
//         console.log(
//           "RENEWAL PAYMENT GATEWAY ERROR:",
//           error
//         );

//         message.error(
//           error?.response?.data?.message ||
//             "Unable to initiate payment."
//         );
//       })
//       .finally(() => {
//         setPaymentLoading(false);
//       });
//   };

//   const openRazorPay = (
//     orderId,
//     planUserMappingId,
//     plan
//   ) => {
//     const RZP_KEY = process.env.RZP_KEY;

//     if (!orderId) {
//       message.error(
//         "Razorpay order ID is missing."
//       );
//       return;
//     }

//     if (!window.Razorpay) {
//       message.error(
//         "Razorpay is not loaded. Please refresh the page."
//       );
//       return;
//     }

//     const options = {
//       key: RZP_KEY,
//       amount: plan?.charge,
//       currency: "INR",
//       name: "Welldone Health",
//       description:
//         plan?.plan_name ||
//         "Subscription Renewal",

//       image:
//         "https://clinic.welldonehealth.in/static/media/favIcon.212454f12da9c0677c76.png",

//       order_id: orderId,

//       handler: function (response) {
//         console.log(
//           "RAZORPAY SUCCESS RESPONSE:",
//           response
//         );

//         checkPaymentStatus({
//           ...response,
//           plan: planUserMappingId,
//         });
//       },

//       retry: false,

//       theme: {
//         color: "#42BAF8",
//       },
//     };

//     const rzp1 =
//       new window.Razorpay(options);

//     rzp1.on(
//       "payment.failed",
//       function (response) {
//         console.log(
//           "RAZORPAY PAYMENT FAILED:",
//           response
//         );

//         const responseObj = {
//           razorpay_order_id:
//             response?.error?.data?.error
//               ?.metadata?.order_id,

//           razorpay_payment_id:
//             response?.error?.data?.error
//               ?.metadata?.payment_id,
//         };

//         checkPaymentStatus(responseObj);
//       }
//     );

//     rzp1.open();
//   };

//   const checkPaymentStatus = (response) => {
//     setStatusLoading(true);

//     const formData = {
//       razorpay_order_id:
//         response?.razorpay_order_id,

//       razorpay_payment_id:
//         response?.razorpay_payment_id,

//       razorpay_signature:
//         response?.razorpay_signature,

//       plan: response?.plan,
//     };

//     console.log(
//       "RENEWAL VERIFY REQUEST:",
//       formData
//     );

//     axios
//       .post(
//         "/apiV1/rzp/rzp-verify-gateway/",
//         formData
//       )
//       .then((res) => {
//         console.log(
//           "RENEWAL VERIFY RESPONSE:",
//           res.data
//         );

//         if (res?.data?.success === true) {
//           message.success(
//             "Payment completed successfully!"
//           );

//           onContinue?.({
//             success: true,
//             invoiceLink:
//               res?.data?.invoice || null,
//             response: res?.data,
//           });

//           onClose?.();
//         } else {
//           message.error(
//             "Payment verification failed."
//           );

//           onContinue?.({
//             success: false,
//             invoiceLink: null,
//             response: res?.data,
//           });
//         }
//       })
//       .catch((error) => {
//         console.log(
//           "RENEWAL VERIFY ERROR:",
//           error
//         );

//         message.error(
//           error?.response?.data?.message ||
//             "Payment verification failed."
//         );

//         onContinue?.({
//           success: false,
//           invoiceLink: null,
//         });
//       })
//       .finally(() => {
//         setStatusLoading(false);
//       });
//   };

  

//   const handleSaveCard = () => {
//     if (
//       !cardData.cardNumber ||
//       !cardData.nameOnCard ||
//       !cardData.expiry ||
//       !cardData.cvv
//     ) {
//       message.warning(
//         "Please fill all card details."
//       );
//       return;
//     }

//     console.log(
//       "NEW CARD DATA:",
//       cardData
//     );

//     setPaymentMethod("card");
//     setPaymentSetup(null);

//     message.success(
//       "Card added successfully."
//     );
//   };

  

//   const handleSaveUpi = () => {
//     if (!upiId.trim()) {
//       message.warning(
//         "Please enter your UPI ID."
//       );
//       return;
//     }

//     console.log("UPI ID:", upiId);

//     setPaymentMethod("upi");
//     setPaymentSetup(null);

//     message.success(
//       "UPI added successfully."
//     );
//   };

  

//   const handleUpgradePlan = (plan) => {
//     setSelectedUpgradePlan(plan);

//     console.log(
//       "SELECTED UPGRADE PLAN:",
//       plan
//     );

//     message.info(
//       `${plan.name} selected. Backend integration will be added later.`
//     );

//     setUpgradePlanOpen(false);
//   };

//   const isProcessing =
//     paymentLoading || statusLoading;

//   const upgradePlans = [
//   {
//     name: "eQueue Model",
//     description:
//       "Basic patient physical queue management for single professionals.",
//     prices: {
//       "6months": "6999",
//       annual: "11999",
//     },
//     features: [
//       "Physical Queue Management",
//       "Physical Appointment",
//       "Up to 1 Professional Account",
//     ],
//   },

//   {
//     name: "Growth Plan",
//     description:
//       "Boost your OPD and reduce no-shows with online booking integrations.",
//     prices: {
//       "6months": "10799",
//       annual: "17999",
//     },
//     features: [
//       "Real-time Online Booking",
//       "eQueue Management",
//       "Basic EMR Integration",
//       "Per Professional Account",
//     ],
//   },

//   {
//     name: "Scale++ Plan",
//     description:
//       "Comprehensive booking, queue, and standard healthcare records.",
//     prices: {
//       "6months": "12959",
//       annual: "21599",
//     },
//     features: [
//       "Real-time Online Booking",
//       "eQueue Management",
//       "Standard EMR Integration",
//       "Per Professional Account",
//     ],
//   },

//   {
//     name: "Expansion++",
//     description:
//       "Fully customized integrations for advanced practice management.",
//     prices: {
//       "6months": "15119",
//       annual: "25199",
//     },
//     features: [
//       "Real-time Online Booking",
//       "eQueue Management",
//       "Customized EMR Integration",
//       "Per Professional Account",
//       "Standard EMR Integration",
//       "Up to 5 Professional Account",
//     ],
//   },
// ];

// const getVisiblePlans = () => {
//   return upgradePlans.map((plan) => ({
//     ...plan,
//     cycle: paymentCycle,
//     key: `${plan.name}-${paymentCycle}`,
//   }));
// };

// const getCurrentSubscriptionCycle = () => {
//   const duration = String(subscription?.duration || "").toLowerCase();

//   if (duration.includes("6")) {
//     return "6months";
//   }

//   return "annual";
// };


// const scrollToCycle = (cycle) => {
//   setPaymentCycle(cycle);
//   setSelectedUpgradePlan(null);

//   requestAnimationFrame(() => {
//     const container = plansContainerRef.current;

//     if (!container) return;

//     container.scrollTo({
//       left: 0,
//       behavior: "smooth",
//     });
//   });
// };

// const handleOpenUpgradePlans = () => {
//   // Selection starts empty. Current Plan is only the active subscription,
//   // not a selected upgrade option.
//   setSelectedUpgradePlan(null);
//   setPaymentCycle(getCurrentSubscriptionCycle());
//   setUpgradePlanOpen(true);

//   requestAnimationFrame(() => {
//     const container = plansContainerRef.current;
//     const cycle = getCurrentSubscriptionCycle();

//     if (!container) return;

//     const firstCard = container.querySelector(
//       `[data-cycle="${cycle}"]`
//     );

//     if (firstCard) {
//       container.scrollLeft = Math.max(firstCard.offsetLeft - 4, 0);
//     }
//   });
// };

//   return (
//     <>
//       <div className="renewal-checkout-page">
//         <div className="renewal-checkout-header">

//           <button
//             type="button"
//             className="renewal-back-button"
//             onClick={onClose}
//             disabled={isProcessing}
//           >
//             ← Back to dashboard
//           </button>

//           <h1>
//             Renew your health plan
//           </h1>

//           <p>
//             Review your plan, then complete payment
//             to stay covered.
//           </p>

//         </div>

//         <div className="renewal-checkout-container">
//           <div className="renewal-checkout-left">
//             <div className="renewal-card renewal-plan-section">

//               <div className="renewal-plan-header">

//                 <div className="renewal-user-info">

//                  <div className="renewal-avatar">
//   {userName?.charAt(0) || "U"}
// </div>

// <div className="renewal-user-details">
//  <h3>
//   {userName || "Current User"}
// </h3>

// <p className="renewal-user-email">
//   {userEmail || ""}
// </p>
  

//                     <div className="renewal-plan-meta">

//                       <span>
//                         {subscription?.plan_name ||
//                           "Scale++ Plan"}
//                       </span>

//                       <span className="renewal-current-badge">
//                         Current Plan
//                       </span>

//                     </div>

//                     <p>
//                       OPD, Queue Management,
//                       EHR Integration,
//                       Real time booking...
//                     </p>

//                   </div>

//                 </div>

//                 <button
//                   type="button"
//                   className="renewal-upgrade-button"
//                   onClick={handleOpenUpgradePlans}
//                 >
//                   Upgrade Plan
//                 </button>

//               </div>

//             </div>
//             <div className="renewal-card renewal-payment-billing-card">
//               <div className="renewal-payment-section">

//                 <h3 className="renewal-section-title">
//                   Payment Information
//                 </h3>

//                 {!paymentSetup && (
//                   <>
//                     <div
//                       className={`renewal-payment-option ${
//                         paymentMethod === "card"
//                           ? "renewal-payment-option--selected"
//                           : ""
//                       }`}
//                       onClick={() =>
//                         setPaymentMethod("card")
//                       }
//                     >

//                       <div className="renewal-payment-left">

//                         <div className="renewal-card-icon">
//                           💳
//                         </div>

//                         <div className="renewal-card-details">

//                           <strong>
//                             {paymentMethod === "upi"
//                               ? "UPI Payment"
//                               : "Visa ending in 4242"}
//                           </strong>

//                           <span>
//                             Selected
//                           </span>

//                         </div>

//                       </div>

//                       <span className="renewal-selected-text">
//                         Selected
//                       </span>

//                     </div>

//                     <div className="renewal-payment-links">

//                       <button
//                         type="button"
//                         onClick={() =>
//                           setPaymentSetup("card")
//                         }
//                       >
//                         Add new card
//                       </button>

//                       <span>or</span>

//                       <button
//                         type="button"
//                         onClick={() =>
//                           setPaymentSetup("upi")
//                         }
//                       >
//                         Use UPI
//                       </button>

//                     </div>
//                   </>
//                 )}
//                 {paymentSetup === "card" && (
//                   <div className="renewal-inline-payment-box">

//                     <div className="renewal-card-input-row">

//                       <input
//                         type="text"
//                         name="cardNumber"
//                         placeholder="Card number"
//                         className="renewal-modal-input"
//                         value={
//                           cardData.cardNumber
//                         }
//                         onChange={
//                           handleCardChange
//                         }
//                       />

//                       <input
//                         type="text"
//                         name="nameOnCard"
//                         placeholder="Name on card"
//                         className="renewal-modal-input"
//                         value={
//                           cardData.nameOnCard
//                         }
//                         onChange={
//                           handleCardChange
//                         }
//                       />

//                     </div>

//                     <div className="renewal-card-input-row">

//                       <input
//                         type="text"
//                         name="expiry"
//                         placeholder="Expiry"
//                         className="renewal-modal-input"
//                         value={
//                           cardData.expiry
//                         }
//                         onChange={
//                           handleCardChange
//                         }
//                       />

//                       <input
//                         type="password"
//                         name="cvv"
//                         placeholder="CVV"
//                         className="renewal-modal-input"
//                         value={
//                           cardData.cvv
//                         }
//                         onChange={
//                           handleCardChange
//                         }
//                       />

//                     </div>

//                     <div className="renewal-modal-actions">

//                       <button
//                         type="button"
//                         className="renewal-modal-primary-button"
//                         onClick={
//                           handleSaveCard
//                         }
//                       >
//                         Submit
//                       </button>

//                       <button
//                         type="button"
//                         className="renewal-modal-cancel-button"
//                         onClick={() =>
//                           setPaymentSetup(null)
//                         }
//                       >
//                         Cancel
//                       </button>

//                     </div>

//                   </div>
//                 )}
//                 {paymentSetup === "upi" && (
//                   <div className="renewal-inline-payment-box">

//                     <input
//                       type="text"
//                       placeholder="UPI ID"
//                       className="renewal-modal-input renewal-upi-input"
//                       value={upiId}
//                       onChange={(event) =>
//                         setUpiId(
//                           event.target.value
//                         )
//                       }
//                     />

//                     <div className="renewal-modal-actions">

//                       <button
//                         type="button"
//                         className="renewal-modal-primary-button"
//                         onClick={
//                           handleSaveUpi
//                         }
//                       >
//                         Save & continue
//                       </button>

//                       <button
//                         type="button"
//                         className="renewal-modal-cancel-button"
//                         onClick={() =>
//                           setPaymentSetup(null)
//                         }
//                       >
//                         Cancel
//                       </button>

//                     </div>

//                   </div>
//                 )}

//               </div>
// <div className="renewal-billing-section">

//                 <h3 className="renewal-section-title">
//                   Billing Information
//                 </h3>

//                 <div className="renewal-form">

//                   <input
//                     type="text"
//                     name="full_name"
//                     placeholder="Full name"
//                     className="renewal-input"
//                     value={
//                       billingData.full_name
//                     }
//                     onChange={
//                       handleBillingChange
//                     }
//                   />

//                   <div className="renewal-country-wrapper">

//                     <span className="renewal-country-label">
//                       Country or region
//                     </span>

//                     <Select
//                       value={
//                         billingData.country
//                       }
//                       onChange={
//                         handleCountryChange
//                       }
//                       options={
//                         countryOptions
//                       }
//                       className="renewal-country-select"
//                       popupClassName="renewal-country-dropdown"
//                       suffixIcon={
//                         <span className="renewal-country-arrow">
//                           ▾
//                         </span>
//                       }
//                       showSearch
//                       optionFilterProp="label"
//                     />

//                   </div>

//                   <input
//                     type="text"
//                     name="address"
//                     placeholder="Address"
//                     className="renewal-input"
//                     value={
//                       billingData.address
//                     }
//                     onChange={
//                       handleBillingChange
//                     }
//                   />

//                 </div>

//                 <div className="renewal-terms">

//                   <Checkbox
//                     checked={
//                       termsAccepted
//                     }
//                     onChange={(event) =>
//                       setTermsAccepted(
//                         event.target.checked
//                       )
//                     }
//                     disabled={
//                       isProcessing
//                     }
//                   />

//                   <span>
//                     I agree to the updated terms
//                     of{" "}
//                     <b>
//                       {subscription?.plan_name ||
//                         "Premium Care"}{" "}
//                       plan.
//                     </b>
//                   </span>

//                 </div>

//               </div>

//             </div>

//           </div>
//           <div className="renewal-checkout-right">

//             <div className="renewal-card renewal-order-summary">

//               <h3 className="renewal-section-title">
//                 Order summary
//               </h3>

//               <div className="renewal-summary-row">

//                 <span>
//                   {selectedUpgradePlan?.name ||
//                     subscription?.plan_name ||
//                     "Premium Care"}{" "}
//                   (
//                   {selectedUpgradePlan
//                     ? selectedUpgradePlan.cycle === "6months"
//                       ? 6
//                       : 12
//                     : subscription?.duration || 12}{" "}
//                   months)
//                 </span>

//                 <strong>
//                   {formatPrice(planPrice)}
//                 </strong>

//               </div>

//               <div className="renewal-summary-row">

//                 <span>
//                   Taxes
//                 </span>

//                 <strong>
//                   {formatPrice(tax)}
//                 </strong>

//               </div>

//               <div className="renewal-summary-divider" />

//               <div className="renewal-summary-total">

//                 <span>
//                   Total due
//                 </span>

//                 <strong>
//                   {formatPrice(total)}
//                 </strong>

//               </div>

//               <button
//                 type="button"
//                 className="renewal-pay-button"
//                 disabled={
//                   !termsAccepted ||
//                   isProcessing
//                 }
//                 onClick={handlePay}
//               >
//                 {isProcessing
//                   ? "Processing..."
//                   : `Pay ${formatPrice(total)}`}
//               </button>

//               <p className="renewal-payment-note">
//                 Save your payment method to
//                 continue.
//               </p>

//             </div>

//           </div>

//         </div>

//       </div>
//    <Modal
//   open={upgradePlanOpen}
//   onCancel={() => setUpgradePlanOpen(false)}
//   footer={null}
//   centered
//   width={500}
//   className="renewal-upgrade-modal"
//   destroyOnClose
// >
//   <div className="renewal-upgrade-content">
//     <div className="renewal-upgrade-header">
//       <h2>Upgrade your plan</h2>

//       <p>
//         Upgrade, downgrade, or change your billing cycle. Ensure uninterrupted
//         access for your clinic staff.
//       </p>
//     </div>
//     <div className="renewal-billing-toggle">
//         <div className="renewal-cycle-toggle">
//           <button
//             type="button"
//             className={`renewal-cycle-button ${
//               paymentCycle === "6months"
//                 ? "renewal-cycle-button--active"
//                 : ""
//             }`}
//             onClick={() => scrollToCycle("6months")}
//           >
//             6 Months
//           </button>

//           <button
//             type="button"
//             className={`renewal-cycle-button ${
//               paymentCycle === "annual"
//                 ? "renewal-cycle-button--active"
//                 : ""
//             }`}
//             onClick={() => scrollToCycle("annual")}
//           >
//             Annual
//           </button>
//         </div>

//         <span className="renewal-save-badge">
//           SAVE 20% ON ANNUAL
//         </span>
//       </div>

//       <div
//         className="renewal-upgrade-plans"
//         ref={plansContainerRef}
//       >
//         {getVisiblePlans().map((plan) => {
//           const currentPlanName =
//             subscription?.plan_name || "Scale++ Plan";

//           const isCurrentPlan =
//             paymentCycle === "annual" &&
//             plan.name === currentPlanName;

//           const isSelected =
//             selectedUpgradePlan?.key === plan.key;

//           return (
//             <div
//               key={plan.key}
//               data-cycle={plan.cycle}
//               className={`renewal-upgrade-plan-card ${
//                 isSelected
//                   ? "renewal-upgrade-plan-card--selected"
//                   : ""
//               } ${
//                 isCurrentPlan
//                   ? "renewal-upgrade-plan-card--current"
//                   : ""
//               }`}
//               onClick={() => {
//                 if (!isCurrentPlan) {
//                   setSelectedUpgradePlan(plan);
//                 }
//               }}
//             >
//               {isCurrentPlan && (
//                 <div className="renewal-current-plan-label">
//                   Current Plan
//                 </div>
//               )}

//               {!isCurrentPlan && isSelected && (
//                 <div className="renewal-selected-plan-label">
//                   Selected
//                 </div>
//               )}

//               <h3>{plan.name}</h3>

//               <p className="renewal-plan-description">
//                 {plan.description}
//               </p>

//               <div className="renewal-plan-price">
//                 ₹{plan.prices[plan.cycle]}
//                 <span>/-</span>
//               </div>

//               <div className="renewal-validity">
//                 Validity:{" "}
//                 {plan.cycle === "6months"
//                   ? "6 Months"
//                   : "12 Months"}
//               </div>

//               <div className="renewal-plan-divider" />

//               <div className="renewal-plan-features">
//                 {plan.features.map((feature, index) => (
//                   <div
//                     className="renewal-plan-feature"
//                     key={index}
//                   >
//                     <span>✓</span>
//                     <p>{feature}</p>
//                   </div>
//                 ))}
//               </div>

//               <button
//                 type="button"
//                 className={`renewal-plan-select-button ${
//                   isCurrentPlan
//                     ? "renewal-plan-select-button--current"
//                     : isSelected
//                     ? "renewal-plan-select-button--selected"
//                     : ""
//                 }`}
//                 disabled={isCurrentPlan}
//                 onClick={(event) => {
//                   event.stopPropagation();

//                   if (!isCurrentPlan) {
//                     setSelectedUpgradePlan(plan);
//                   }
//                 }}
//               >
//                 {isCurrentPlan
//                   ? "Currently Active"
//                   : isSelected
//                   ? "Selected"
//                   : "Select"}
//               </button>
//             </div>
//           );
//         })}
//       </div>

//   </div>
// </Modal>
//     </>
//   );
// };

// export default RenewalCheckout;



//good for add card

// import React, { useRef, useState } from "react";
// import {
//   Checkbox,
//   Modal,
//   message,
//   Select,
// } from "antd";
// import axios from "axios";
// import "./index.css";

// const RenewalCheckout = ({
//   open,
//   onClose,
//   subscription,
//   userName,
//   userEmail,
//   onContinue,
// }) => {
//   console.log("USER NAME:", userName);
// console.log("USER EMAIL:", userEmail);
//   const [paymentMethod, setPaymentMethod] = useState("card");
//   const [termsAccepted, setTermsAccepted] = useState(false);
//   const [paymentLoading, setPaymentLoading] = useState(false);
//   const [statusLoading, setStatusLoading] = useState(false);

//   const [billingData, setBillingData] = useState({
//     full_name: "",
//     country: "India",
//     address: "",
//   });
  

//   const [paymentSetup, setPaymentSetup] = useState(null);
//   const [savedCardLast4, setSavedCardLast4] = useState("");

//   const [cardData, setCardData] = useState({
//     cardNumber: "",
//     nameOnCard: "",
//     expiry: "",
//     cvv: "",
//   });

//   const [upiId, setUpiId] = useState("");

//   const [upgradePlanOpen, setUpgradePlanOpen] = useState(false);
//   const [selectedUpgradePlan, setSelectedUpgradePlan] = useState(null);
//   const [paymentCycle, setPaymentCycle] = useState("annual");
//   const plansContainerRef = useRef(null);

//   if (!open) return null;

//   const selectedPlanPrice = selectedUpgradePlan
//     ? Number(selectedUpgradePlan.prices[selectedUpgradePlan.cycle])
//     : Number(subscription?.charge || 21599);
//   const planPrice = selectedPlanPrice;
//   const tax = Number((planPrice * 0.18).toFixed(2));
//   const total = planPrice + tax;

//   const formatPrice = (value) =>
//     `₹${Number(value).toLocaleString("en-IN")}`;

//   const countryOptions = [
//     { value: "India", label: "India" },
//     { value: "United States", label: "United States" },
//     { value: "United Kingdom", label: "United Kingdom" },
//     { value: "Australia", label: "Australia" },
//     { value: "Canada", label: "Canada" },
//     {
//       value: "United Arab Emirates",
//       label: "United Arab Emirates",
//     },
//   ];

//   const handleBillingChange = (event) => {
//     const { name, value } = event.target;

//     setBillingData((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   const handleCountryChange = (value) => {
//     setBillingData((prev) => ({
//       ...prev,
//       country: value,
//     }));
//   };

//   const handleCardChange = (event) => {
//     const { name, value } = event.target;

//     setCardData((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   const handlePay = () => {
//      console.log("RENEWAL SUBSCRIPTION:", subscription);
//   console.log("RENEWAL SUBSCRIPTION ID:", subscription?.id);

//     if (!termsAccepted) {
//       message.warning(
//         "Please accept the terms and conditions."
//       );
//       return;
//     }

//     if (!billingData.full_name.trim()) {
//       message.warning("Please enter your full name.");
//       return;
//     }

//     if (!billingData.address.trim()) {
//       message.warning("Please enter your billing address.");
//       return;
//     }

//     if (!subscription?.id) {
//       message.error(
//         "Subscription information is missing."
//       );
//       return;
//     }

//     setPaymentLoading(true);

//     const serviceJson = [
//       {
//         charge: planPrice,
//         service: selectedUpgradePlan?.name || subscription?.plan_name,
//         gst: tax.toFixed(2),
//       },
//     ];

//     const formData = {
//       plan: subscription?.id,
//       amount: total,
//       service_json: JSON.stringify(serviceJson),
//       billing_address_json:
//         JSON.stringify(billingData),
//     };

//     console.log(
//       "RENEWAL PAYMENT REQUEST:",
//       formData
//     );

//     axios
//       .post(
//         "/apiV1/rzp/rzp-payment-gateway/",
//         formData
//       )
//       .then((res) => {
//         console.log(
//           "RENEWAL PAYMENT GATEWAY RESPONSE:",
//           res.data
//         );

//         const orderId = res?.data?.order_id;
//         const planUserMappingId = res?.data?.plan;

//         if (!orderId) {
//           message.error(
//             "Unable to create payment order."
//           );
//           return;
//         }

//         openRazorPay(
//           orderId,
//           planUserMappingId,
//           {
//             ...subscription,
//             charge: planPrice,
//             plan_name:
//               selectedUpgradePlan?.name ||
//               subscription?.plan_name ||
//               "Subscription Renewal",
//           }
//         );
//       })
//       .catch((error) => {
//         console.log(
//           "RENEWAL PAYMENT GATEWAY ERROR:",
//           error
//         );

//         message.error(
//           error?.response?.data?.message ||
//             "Unable to initiate payment."
//         );
//       })
//       .finally(() => {
//         setPaymentLoading(false);
//       });
//   };

//   const openRazorPay = (
//     orderId,
//     planUserMappingId,
//     plan
//   ) => {
//     const RZP_KEY = process.env.RZP_KEY;

//     if (!orderId) {
//       message.error(
//         "Razorpay order ID is missing."
//       );
//       return;
//     }

//     if (!window.Razorpay) {
//       message.error(
//         "Razorpay is not loaded. Please refresh the page."
//       );
//       return;
//     }

//     const options = {
//       key: RZP_KEY,
//       amount: plan?.charge,
//       currency: "INR",
//       name: "Welldone Health",
//       description:
//         plan?.plan_name ||
//         "Subscription Renewal",

//       image:
//         "https://clinic.welldonehealth.in/static/media/favIcon.212454f12da9c0677c76.png",

//       order_id: orderId,

//       handler: function (response) {
//         console.log(
//           "RAZORPAY SUCCESS RESPONSE:",
//           response
//         );

//         checkPaymentStatus({
//           ...response,
//           plan: planUserMappingId,
//         });
//       },

//       retry: false,

//       theme: {
//         color: "#42BAF8",
//       },
//     };

//     const rzp1 =
//       new window.Razorpay(options);

//     rzp1.on(
//       "payment.failed",
//       function (response) {
//         console.log(
//           "RAZORPAY PAYMENT FAILED:",
//           response
//         );

//         const responseObj = {
//           razorpay_order_id:
//             response?.error?.data?.error
//               ?.metadata?.order_id,

//           razorpay_payment_id:
//             response?.error?.data?.error
//               ?.metadata?.payment_id,
//         };

//         checkPaymentStatus(responseObj);
//       }
//     );

//     rzp1.open();
//   };

//   const checkPaymentStatus = (response) => {
//     setStatusLoading(true);

//     const formData = {
//       razorpay_order_id:
//         response?.razorpay_order_id,

//       razorpay_payment_id:
//         response?.razorpay_payment_id,

//       razorpay_signature:
//         response?.razorpay_signature,

//       plan: response?.plan,
//     };

//     console.log(
//       "RENEWAL VERIFY REQUEST:",
//       formData
//     );

//     axios
//       .post(
//         "/apiV1/rzp/rzp-verify-gateway/",
//         formData
//       )
//       .then((res) => {
//         console.log(
//           "RENEWAL VERIFY RESPONSE:",
//           res.data
//         );

//         if (res?.data?.success === true) {
//           message.success(
//             "Payment completed successfully!"
//           );

//           onContinue?.({
//             success: true,
//             invoiceLink:
//               res?.data?.invoice || null,
//             response: res?.data,
//           });

//           onClose?.();
//         } else {
//           message.error(
//             "Payment verification failed."
//           );

//           onContinue?.({
//             success: false,
//             invoiceLink: null,
//             response: res?.data,
//           });
//         }
//       })
//       .catch((error) => {
//         console.log(
//           "RENEWAL VERIFY ERROR:",
//           error
//         );

//         message.error(
//           error?.response?.data?.message ||
//             "Payment verification failed."
//         );

//         onContinue?.({
//           success: false,
//           invoiceLink: null,
//         });
//       })
//       .finally(() => {
//         setStatusLoading(false);
//       });
//   };

  

//  const handleSaveCard = () => {
//   if (
//     !cardData.cardNumber ||
//     !cardData.nameOnCard ||
//     !cardData.expiry ||
//     !cardData.cvv
//   ) {
//     message.error("Please fill all card details");
//     return;
//   }

//   // Remove spaces from card number
//   const cleanCardNumber = cardData.cardNumber.replace(/\s/g, "");

//   // Get last 4 digits of the card
//   const last4 = cleanCardNumber.slice(-4);

//   // Save only last 4 digits for displaying the card
//   setSavedCardLast4(last4);

//   // Select card as payment method
//   setPaymentMethod("card");

//   // Close add card section
//   setPaymentSetup(null);

//   // Clear sensitive card details
//   setCardData({
//     cardNumber: "",
//     nameOnCard: "",
//     expiry: "",
//     cvv: "",
//   });

//   message.success(`Card ending in ${last4} added successfully`);
// };

  

//   const handleSaveUpi = () => {
//     if (!upiId.trim()) {
//       message.warning(
//         "Please enter your UPI ID."
//       );
//       return;
//     }

//     console.log("UPI ID:", upiId);

//     setPaymentMethod("upi");
//     setPaymentSetup(null);

//     message.success(
//       "UPI added successfully."
//     );
//   };

  

//   const handleUpgradePlan = (plan) => {
//     setSelectedUpgradePlan(plan);

//     console.log(
//       "SELECTED UPGRADE PLAN:",
//       plan
//     );

//     message.info(
//       `${plan.name} selected. Backend integration will be added later.`
//     );

//     setUpgradePlanOpen(false);
//   };

//   const isProcessing =
//     paymentLoading || statusLoading;

//   const upgradePlans = [
//   {
//     name: "eQueue Model",
//     description:
//       "Basic patient physical queue management for single professionals.",
//     prices: {
//       "6months": "6999",
//       annual: "11999",
//     },
//     features: [
//       "Physical Queue Management",
//       "Physical Appointment",
//       "Up to 1 Professional Account",
//     ],
//   },

//   {
//     name: "Growth Plan",
//     description:
//       "Boost your OPD and reduce no-shows with online booking integrations.",
//     prices: {
//       "6months": "10799",
//       annual: "17999",
//     },
//     features: [
//       "Real-time Online Booking",
//       "eQueue Management",
//       "Basic EMR Integration",
//       "Per Professional Account",
//     ],
//   },

//   {
//     name: "Scale++ Plan",
//     description:
//       "Comprehensive booking, queue, and standard healthcare records.",
//     prices: {
//       "6months": "12959",
//       annual: "21599",
//     },
//     features: [
//       "Real-time Online Booking",
//       "eQueue Management",
//       "Standard EMR Integration",
//       "Per Professional Account",
//     ],
//   },

//   {
//     name: "Expansion++",
//     description:
//       "Fully customized integrations for advanced practice management.",
//     prices: {
//       "6months": "15119",
//       annual: "25199",
//     },
//     features: [
//       "Real-time Online Booking",
//       "eQueue Management",
//       "Customized EMR Integration",
//       "Per Professional Account",
//       "Standard EMR Integration",
//       "Up to 5 Professional Account",
//     ],
//   },
// ];

// const getVisiblePlans = () => {
//   return upgradePlans.map((plan) => ({
//     ...plan,
//     cycle: paymentCycle,
//     key: `${plan.name}-${paymentCycle}`,
//   }));
// };

// const getCurrentSubscriptionCycle = () => {
//   const duration = String(subscription?.duration || "").toLowerCase();

//   if (duration.includes("6")) {
//     return "6months";
//   }

//   return "annual";
// };


// const scrollToCycle = (cycle) => {
//   setPaymentCycle(cycle);
//   setSelectedUpgradePlan(null);

//   requestAnimationFrame(() => {
//     const container = plansContainerRef.current;

//     if (!container) return;

//     container.scrollTo({
//       left: 0,
//       behavior: "smooth",
//     });
//   });
// };

// const handleOpenUpgradePlans = () => {
//   // Selection starts empty. Current Plan is only the active subscription,
//   // not a selected upgrade option.
//   setSelectedUpgradePlan(null);
//   setPaymentCycle(getCurrentSubscriptionCycle());
//   setUpgradePlanOpen(true);

//   requestAnimationFrame(() => {
//     const container = plansContainerRef.current;
//     const cycle = getCurrentSubscriptionCycle();

//     if (!container) return;

//     const firstCard = container.querySelector(
//       `[data-cycle="${cycle}"]`
//     );

//     if (firstCard) {
//       container.scrollLeft = Math.max(firstCard.offsetLeft - 4, 0);
//     }
//   });
// };

//   return (
//     <>
//       <div className="renewal-checkout-page">
//         <div className="renewal-checkout-header">

//           <button
//             type="button"
//             className="renewal-back-button"
//             onClick={onClose}
//             disabled={isProcessing}
//           >
//             ← Back to dashboard
//           </button>

//           <h1>
//             Renew your health plan
//           </h1>

//           <p>
//             Review your plan, then complete payment
//             to stay covered.
//           </p>

//         </div>

//         <div className="renewal-checkout-container">
//           <div className="renewal-checkout-left">
//             <div className="renewal-card renewal-plan-section">

//               <div className="renewal-plan-header">

//                 <div className="renewal-user-info">

//                  <div className="renewal-avatar">
//   {userName?.charAt(0) || "U"}
// </div>

// <div className="renewal-user-details">
//  <h3>
//   {userName || "Current User"}
// </h3>

// <p className="renewal-user-email">
//   {userEmail || ""}
// </p>
  

//                     <div className="renewal-plan-meta">

//                       <span>
//                         {subscription?.plan_name ||
//                           "Scale++ Plan"}
//                       </span>

//                       <span className="renewal-current-badge">
//                         Current Plan
//                       </span>

//                     </div>

//                     <p>
//                       OPD, Queue Management,
//                       EHR Integration,
//                       Real time booking...
//                     </p>

//                   </div>

//                 </div>

//                 <button
//                   type="button"
//                   className="renewal-upgrade-button"
//                   onClick={handleOpenUpgradePlans}
//                 >
//                   Upgrade Plan
//                 </button>

//               </div>

//             </div>
//             <div className="renewal-card renewal-payment-billing-card">
//               <div className="renewal-payment-section">

//                 <h3 className="renewal-section-title">
//                   Payment Information
//                 </h3>

//                 {!paymentSetup && (
//                   <>
//                     <div
//                       className={`renewal-payment-option ${
//                         paymentMethod === "card"
//                           ? "renewal-payment-option--selected"
//                           : ""
//                       }`}
//                       onClick={() =>
//                         setPaymentMethod("card")
//                       }
//                     >

//                       <div className="renewal-payment-left">

//                         <div className="renewal-card-icon">
//                           💳
//                         </div>

//                         <div className="renewal-card-details">

//                           <strong>
//                             {paymentMethod === "upi"
//                               ? "UPI Payment"
//                               : `Visa ending in ${savedCardLast4 || "----"}`}
//                           </strong>

//                           <span>
//                             Selected
//                           </span>

//                         </div>

//                       </div>

//                       <span className="renewal-selected-text">
//                         Selected
//                       </span>

//                     </div>

//                     <div className="renewal-payment-links">

//                       <button
//                         type="button"
//                         onClick={() =>
//                           setPaymentSetup("card")
//                         }
//                       >
//                         Add new card
//                       </button>

//                       <span>or</span>

//                       <button
//                         type="button"
//                         onClick={() =>
//                           setPaymentSetup("upi")
//                         }
//                       >
//                         Use UPI
//                       </button>

//                     </div>
//                   </>
//                 )}
//                 {paymentSetup === "card" && (
//                   <div className="renewal-inline-payment-box">

//                     <div className="renewal-card-input-row">

//                       <input
//                         type="text"
//                         name="cardNumber"
//                         placeholder="Card number"
//                         className="renewal-modal-input"
//                         value={
//                           cardData.cardNumber
//                         }
//                         onChange={
//                           handleCardChange
//                         }
//                       />

//                       <input
//                         type="text"
//                         name="nameOnCard"
//                         placeholder="Name on card"
//                         className="renewal-modal-input"
//                         value={
//                           cardData.nameOnCard
//                         }
//                         onChange={
//                           handleCardChange
//                         }
//                       />

//                     </div>

//                     <div className="renewal-card-input-row">

//                       <input
//                         type="text"
//                         name="expiry"
//                         placeholder="Expiry"
//                         className="renewal-modal-input"
//                         value={
//                           cardData.expiry
//                         }
//                         onChange={
//                           handleCardChange
//                         }
//                       />

//                       <input
//                         type="password"
//                         name="cvv"
//                         placeholder="CVV"
//                         className="renewal-modal-input"
//                         value={
//                           cardData.cvv
//                         }
//                         onChange={
//                           handleCardChange
//                         }
//                       />

//                     </div>

//                     <div className="renewal-modal-actions">

//                       <button
//                         type="button"
//                         className="renewal-modal-primary-button"
//                         onClick={
//                           handleSaveCard
//                         }
//                       >
//                         Submit
//                       </button>

//                       <button
//                         type="button"
//                         className="renewal-modal-cancel-button"
//                         onClick={() =>
//                           setPaymentSetup(null)
//                         }
//                       >
//                         Cancel
//                       </button>

//                     </div>

//                   </div>
//                 )}
//                 {paymentSetup === "upi" && (
//                   <div className="renewal-inline-payment-box">

//                     <input
//                       type="text"
//                       placeholder="UPI ID"
//                       className="renewal-modal-input renewal-upi-input"
//                       value={upiId}
//                       onChange={(event) =>
//                         setUpiId(
//                           event.target.value
//                         )
//                       }
//                     />

//                     <div className="renewal-modal-actions">

//                       <button
//                         type="button"
//                         className="renewal-modal-primary-button"
//                         onClick={
//                           handleSaveUpi
//                         }
//                       >
//                         Save & continue
//                       </button>

//                       <button
//                         type="button"
//                         className="renewal-modal-cancel-button"
//                         onClick={() =>
//                           setPaymentSetup(null)
//                         }
//                       >
//                         Cancel
//                       </button>

//                     </div>

//                   </div>
//                 )}

//               </div>
// <div className="renewal-billing-section">

//                 <h3 className="renewal-section-title">
//                   Billing Information
//                 </h3>

//                 <div className="renewal-form">

//                   <input
//                     type="text"
//                     name="full_name"
//                     placeholder="Full name"
//                     className="renewal-input"
//                     value={
//                       billingData.full_name
//                     }
//                     onChange={
//                       handleBillingChange
//                     }
//                   />

//                   <div className="renewal-country-wrapper">

//                     <span className="renewal-country-label">
//                       Country or region
//                     </span>

//                     <Select
//                       value={
//                         billingData.country
//                       }
//                       onChange={
//                         handleCountryChange
//                       }
//                       options={
//                         countryOptions
//                       }
//                       className="renewal-country-select"
//                       popupClassName="renewal-country-dropdown"
//                       suffixIcon={
//                         <span className="renewal-country-arrow">
//                           ▾
//                         </span>
//                       }
//                       showSearch
//                       optionFilterProp="label"
//                     />

//                   </div>

//                   <input
//                     type="text"
//                     name="address"
//                     placeholder="Address"
//                     className="renewal-input"
//                     value={
//                       billingData.address
//                     }
//                     onChange={
//                       handleBillingChange
//                     }
//                   />

//                 </div>

//                 <div className="renewal-terms">

//                   <Checkbox
//                     checked={
//                       termsAccepted
//                     }
//                     onChange={(event) =>
//                       setTermsAccepted(
//                         event.target.checked
//                       )
//                     }
//                     disabled={
//                       isProcessing
//                     }
//                   />

//                   <span>
//                     I agree to the updated terms
//                     of{" "}
//                     <b>
//                       {subscription?.plan_name ||
//                         "Premium Care"}{" "}
//                       plan.
//                     </b>
//                   </span>

//                 </div>

//               </div>

//             </div>

//           </div>
//           <div className="renewal-checkout-right">

//             <div className="renewal-card renewal-order-summary">

//               <h3 className="renewal-section-title">
//                 Order summary
//               </h3>

//               <div className="renewal-summary-row">

//                 <span>
//                   {selectedUpgradePlan?.name ||
//                     subscription?.plan_name ||
//                     "Premium Care"}{" "}
//                   (
//                   {selectedUpgradePlan
//                     ? selectedUpgradePlan.cycle === "6months"
//                       ? 6
//                       : 12
//                     : subscription?.duration || 12}{" "}
//                   months)
//                 </span>

//                 <strong>
//                   {formatPrice(planPrice)}
//                 </strong>

//               </div>

//               <div className="renewal-summary-row">

//                 <span>
//                   Taxes
//                 </span>

//                 <strong>
//                   {formatPrice(tax)}
//                 </strong>

//               </div>

//               <div className="renewal-summary-divider" />

//               <div className="renewal-summary-total">

//                 <span>
//                   Total due
//                 </span>

//                 <strong>
//                   {formatPrice(total)}
//                 </strong>

//               </div>

//               <button
//                 type="button"
//                 className="renewal-pay-button"
//                 disabled={
//                   !termsAccepted ||
//                   isProcessing
//                 }
//                 onClick={handlePay}
//               >
//                 {isProcessing
//                   ? "Processing..."
//                   : `Pay ${formatPrice(total)}`}
//               </button>

//               <p className="renewal-payment-note">
//                 Save your payment method to
//                 continue.
//               </p>

//             </div>

//           </div>

//         </div>

//       </div>
//    <Modal
//   open={upgradePlanOpen}
//   onCancel={() => setUpgradePlanOpen(false)}
//   footer={null}
//   centered
//   width={500}
//   className="renewal-upgrade-modal"
//   destroyOnClose
// >
//   <div className="renewal-upgrade-content">
//     <div className="renewal-upgrade-header">
//       <h2>Upgrade your plan</h2>

//       <p>
//         Upgrade, downgrade, or change your billing cycle. Ensure uninterrupted
//         access for your clinic staff.
//       </p>
//     </div>
//     <div className="renewal-billing-toggle">
//         <div className="renewal-cycle-toggle">
//           <button
//             type="button"
//             className={`renewal-cycle-button ${
//               paymentCycle === "6months"
//                 ? "renewal-cycle-button--active"
//                 : ""
//             }`}
//             onClick={() => scrollToCycle("6months")}
//           >
//             6 Months
//           </button>

//           <button
//             type="button"
//             className={`renewal-cycle-button ${
//               paymentCycle === "annual"
//                 ? "renewal-cycle-button--active"
//                 : ""
//             }`}
//             onClick={() => scrollToCycle("annual")}
//           >
//             Annual
//           </button>
//         </div>

//         <span className="renewal-save-badge">
//           SAVE 20% ON ANNUAL
//         </span>
//       </div>

//       <div
//         className="renewal-upgrade-plans"
//         ref={plansContainerRef}
//       >
//         {getVisiblePlans().map((plan) => {
//           const currentPlanName =
//             subscription?.plan_name || "Scale++ Plan";

//           const isCurrentPlan =
//             paymentCycle === "annual" &&
//             plan.name === currentPlanName;

//           const isSelected =
//             selectedUpgradePlan?.key === plan.key;

//           return (
//             <div
//               key={plan.key}
//               data-cycle={plan.cycle}
//               className={`renewal-upgrade-plan-card ${
//                 isSelected
//                   ? "renewal-upgrade-plan-card--selected"
//                   : ""
//               } ${
//                 isCurrentPlan
//                   ? "renewal-upgrade-plan-card--current"
//                   : ""
//               }`}
//               onClick={() => {
//                 if (!isCurrentPlan) {
//                   setSelectedUpgradePlan(plan);
//                 }
//               }}
//             >
//               {isCurrentPlan && (
//                 <div className="renewal-current-plan-label">
//                   Current Plan
//                 </div>
//               )}

//               {!isCurrentPlan && isSelected && (
//                 <div className="renewal-selected-plan-label">
//                   Selected
//                 </div>
//               )}

//               <h3>{plan.name}</h3>

//               <p className="renewal-plan-description">
//                 {plan.description}
//               </p>

//               <div className="renewal-plan-price">
//                 ₹{plan.prices[plan.cycle]}
//                 <span>/-</span>
//               </div>

//               <div className="renewal-validity">
//                 Validity:{" "}
//                 {plan.cycle === "6months"
//                   ? "6 Months"
//                   : "12 Months"}
//               </div>

//               <div className="renewal-plan-divider" />

//               <div className="renewal-plan-features">
//                 {plan.features.map((feature, index) => (
//                   <div
//                     className="renewal-plan-feature"
//                     key={index}
//                   >
//                     <span>✓</span>
//                     <p>{feature}</p>
//                   </div>
//                 ))}
//               </div>

//               <button
//                 type="button"
//                 className={`renewal-plan-select-button ${
//                   isCurrentPlan
//                     ? "renewal-plan-select-button--current"
//                     : isSelected
//                     ? "renewal-plan-select-button--selected"
//                     : ""
//                 }`}
//                 disabled={isCurrentPlan}
//                 onClick={(event) => {
//                   event.stopPropagation();

//                   if (!isCurrentPlan) {
//                     setSelectedUpgradePlan(plan);
//                   }
//                 }}
//               >
//                 {isCurrentPlan
//                   ? "Currently Active"
//                   : isSelected
//                   ? "Selected"
//                   : "Select"}
//               </button>
//             </div>
//           );
//         })}
//       </div>

//   </div>
// </Modal>
//     </>
//   );
// };

// export default RenewalCheckout;



// //for upi best one yet
// import React, { useRef, useState } from "react";
// import {
//   Checkbox,
//   Modal,
//   message,
//   Select,
// } from "antd";
// import axios from "axios";
// import "./index.css";

// const RenewalCheckout = ({
//   open,
//   onClose,
//   subscription,
//   userName,
//   userEmail,
//   onContinue,
// }) => {
//   console.log("subscription prop:", subscription);
//   console.log("userName prop:", userName);
//   console.log("userEmail prop:", userEmail);
//   console.log("USER NAME:", userName);
// console.log("USER EMAIL:", userEmail);
//   const [paymentMethod, setPaymentMethod] = useState("card");
//   const [termsAccepted, setTermsAccepted] = useState(false);
//   const [paymentLoading, setPaymentLoading] = useState(false);
//   const [statusLoading, setStatusLoading] = useState(false);

//   const [billingData, setBillingData] = useState({
//     full_name: "",
//     country: "India",
//     address: "",
//   });
  

//   const [paymentSetup, setPaymentSetup] = useState(null);
//   const [savedCardLast4, setSavedCardLast4] = useState("");
//   const [savedUpiId, setSavedUpiId] = useState("");



//   const [cardData, setCardData] = useState({
//     cardNumber: "",
//     nameOnCard: "",
//     expiry: "",
//     cvv: "",
//   });

//   const [upiId, setUpiId] = useState("");

//   const [upgradePlanOpen, setUpgradePlanOpen] = useState(false);
//   const [selectedUpgradePlan, setSelectedUpgradePlan] = useState(null);
//   const [paymentCycle, setPaymentCycle] = useState("annual");
//   const plansContainerRef = useRef(null);

//   if (!open) return null;

//   const selectedPlanPrice = selectedUpgradePlan
//     ? Number(selectedUpgradePlan.prices[selectedUpgradePlan.cycle])
//     : Number(subscription?.charge || 21599);
//   const planPrice = selectedPlanPrice;
//   const tax = Number((planPrice * 0.18).toFixed(2));
//   const total = planPrice + tax;

//   const formatPrice = (value) =>
//     `₹${Number(value).toLocaleString("en-IN")}`;

//   const countryOptions = [
//     { value: "India", label: "India" },
//     { value: "United States", label: "United States" },
//     { value: "United Kingdom", label: "United Kingdom" },
//     { value: "Australia", label: "Australia" },
//     { value: "Canada", label: "Canada" },
//     {
//       value: "United Arab Emirates",
//       label: "United Arab Emirates",
//     },
//   ];

//   const handleBillingChange = (event) => {
//     const { name, value } = event.target;

//     setBillingData((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   const handleCountryChange = (value) => {
//     setBillingData((prev) => ({
//       ...prev,
//       country: value,
//     }));
//   };

//   const handleCardChange = (event) => {
//     const { name, value } = event.target;

//     setCardData((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   const handlePay = () => {
//      console.log("RENEWAL SUBSCRIPTION:", subscription);
//   console.log("RENEWAL SUBSCRIPTION ID:", subscription?.id);

//     if (!termsAccepted) {
//       message.warning(
//         "Please accept the terms and conditions."
//       );
//       return;
//     }

//     if (!billingData.full_name.trim()) {
//       message.warning("Please enter your full name.");
//       return;
//     }

//     if (!billingData.address.trim()) {
//       message.warning("Please enter your billing address.");
//       return;
//     }

//     if (!subscription?.id) {
//       message.error(
//         "Subscription information is missing."
//       );
//       return;
//     }

//     setPaymentLoading(true);

//     const serviceJson = [
//       {
//         charge: planPrice,
//         service: selectedUpgradePlan?.name || subscription?.plan_name,
//         gst: tax.toFixed(2),
//       },
//     ];

//     const formData = {
//       plan: subscription?.id,
//       amount: total,
//       service_json: JSON.stringify(serviceJson),
//       billing_address_json:
//         JSON.stringify(billingData),
//     };

//     console.log(
//       "RENEWAL PAYMENT REQUEST:",
//       formData
//     );

//     axios
//       .post(
//         "/apiV1/rzp/rzp-payment-gateway/",
//         formData
//       )
//       .then((res) => {
//         console.log(
//           "RENEWAL PAYMENT GATEWAY RESPONSE:",
//           res.data
//         );

//         const orderId = res?.data?.order_id;
//         const planUserMappingId = res?.data?.plan;

//         if (!orderId) {
//           message.error(
//             "Unable to create payment order."
//           );
//           return;
//         }

//         openRazorPay(
//           orderId,
//           planUserMappingId,
//           {
//             ...subscription,
//             charge: planPrice,
//             plan_name:
//               selectedUpgradePlan?.name ||
//               subscription?.plan_name ||
//               "Subscription Renewal",
//           }
//         );
//       })
//       .catch((error) => {
//         console.log(
//           "RENEWAL PAYMENT GATEWAY ERROR:",
//           error
//         );

//         message.error(
//           error?.response?.data?.message ||
//             "Unable to initiate payment."
//         );
//       })
//       .finally(() => {
//         setPaymentLoading(false);
//       });
//   };

//   const openRazorPay = (
//     orderId,
//     planUserMappingId,
//     plan
//   ) => {
//     const RZP_KEY = process.env.RZP_KEY;

//     if (!orderId) {
//       message.error(
//         "Razorpay order ID is missing."
//       );
//       return;
//     }

//     if (!window.Razorpay) {
//       message.error(
//         "Razorpay is not loaded. Please refresh the page."
//       );
//       return;
//     }

//     const options = {
//       key: RZP_KEY,
//       amount: plan?.charge,
//       currency: "INR",
//       name: "Welldone Health",
//       description:
//         plan?.plan_name ||
//         "Subscription Renewal",

//       image:
//         "https://clinic.welldonehealth.in/static/media/favIcon.212454f12da9c0677c76.png",

//       order_id: orderId,

//       handler: function (response) {
//         console.log(
//           "RAZORPAY SUCCESS RESPONSE:",
//           response
//         );

//         checkPaymentStatus({
//           ...response,
//           plan: planUserMappingId,
//         });
//       },

//       retry: false,

//       theme: {
//         color: "#42BAF8",
//       },
//     };

//     const rzp1 =
//       new window.Razorpay(options);

//     rzp1.on(
//       "payment.failed",
//       function (response) {
//         console.log(
//           "RAZORPAY PAYMENT FAILED:",
//           response
//         );

//         const responseObj = {
//           razorpay_order_id:
//             response?.error?.data?.error
//               ?.metadata?.order_id,

//           razorpay_payment_id:
//             response?.error?.data?.error
//               ?.metadata?.payment_id,
//         };

//         checkPaymentStatus(responseObj);
//       }
//     );

//     rzp1.open();
//   };

//   const checkPaymentStatus = (response) => {
//     setStatusLoading(true);

//     const formData = {
//       razorpay_order_id:
//         response?.razorpay_order_id,

//       razorpay_payment_id:
//         response?.razorpay_payment_id,

//       razorpay_signature:
//         response?.razorpay_signature,

//       plan: response?.plan,
//     };

//     console.log(
//       "RENEWAL VERIFY REQUEST:",
//       formData
//     );

//     axios
//       .post(
//         "/apiV1/rzp/rzp-verify-gateway/",
//         formData
//       )
//       .then((res) => {
//         console.log(
//           "RENEWAL VERIFY RESPONSE:",
//           res.data
//         );

//         if (res?.data?.success === true) {
//           message.success(
//             "Payment completed successfully!"
//           );

//           onContinue?.({
//             success: true,
//             invoiceLink:
//               res?.data?.invoice || null,
//             response: res?.data,
//           });

//           onClose?.();
//         } else {
//           message.error(
//             "Payment verification failed."
//           );

//           onContinue?.({
//             success: false,
//             invoiceLink: null,
//             response: res?.data,
//           });
//         }
//       })
//       .catch((error) => {
//         console.log(
//           "RENEWAL VERIFY ERROR:",
//           error
//         );

//         message.error(
//           error?.response?.data?.message ||
//             "Payment verification failed."
//         );

//         onContinue?.({
//           success: false,
//           invoiceLink: null,
//         });
//       })
//       .finally(() => {
//         setStatusLoading(false);
//       });
//   };

  

//  const handleSaveCard = () => {
//   if (
//     !cardData.cardNumber ||
//     !cardData.nameOnCard ||
//     !cardData.expiry ||
//     !cardData.cvv
//   ) {
//     message.error("Please fill all card details");
//     return;
//   }

//   // Remove spaces from card number
//   const cleanCardNumber = cardData.cardNumber.replace(/\s/g, "");

//   // Get last 4 digits of the card
//   const last4 = cleanCardNumber.slice(-4);

//   // Save only last 4 digits for displaying the card
//   setSavedCardLast4(last4);

//   // Select card as payment method
//   setPaymentMethod("card");

//   // Close add card section
//   setPaymentSetup(null);

//   // Clear sensitive card details
//   setCardData({
//     cardNumber: "",
//     nameOnCard: "",
//     expiry: "",
//     cvv: "",
//   });

//   message.success(`Card ending in ${last4} added successfully`);
// };

  

//  const handleSaveUpi = () => {
//   if (!upiId.trim()) {
//     message.warning("Please enter your UPI ID.");
//     return;
//   }

//   const cleanUpiId = upiId.trim();

//   // Save UPI ID for displaying the selected payment method
//   setSavedUpiId(cleanUpiId);

//   // Select UPI as payment method
//   setPaymentMethod("upi");

//   // Close UPI form
//   setPaymentSetup(null);

//   message.success("UPI added successfully.");
// };

  

//   const handleUpgradePlan = (plan) => {
//     setSelectedUpgradePlan(plan);

//     console.log(
//       "SELECTED UPGRADE PLAN:",
//       plan
//     );

//     message.info(
//       `${plan.name} selected. Backend integration will be added later.`
//     );

//     setUpgradePlanOpen(false);
//   };

//   const isProcessing =
//     paymentLoading || statusLoading;

//   const upgradePlans = [
//   {
//     name: "eQueue Model",
//     description:
//       "Basic patient physical queue management for single professionals.",
//     prices: {
//       "6months": "6999",
//       annual: "11999",
//     },
//     features: [
//       "Physical Queue Management",
//       "Physical Appointment",
//       "Up to 1 Professional Account",
//     ],
//   },

//   {
//     name: "Growth Plan",
//     description:
//       "Boost your OPD and reduce no-shows with online booking integrations.",
//     prices: {
//       "6months": "10799",
//       annual: "17999",
//     },
//     features: [
//       "Real-time Online Booking",
//       "eQueue Management",
//       "Basic EMR Integration",
//       "Per Professional Account",
//     ],
//   },

//   {
//     name: "Scale++ Plan",
//     description:
//       "Comprehensive booking, queue, and standard healthcare records.",
//     prices: {
//       "6months": "12959",
//       annual: "21599",
//     },
//     features: [
//       "Real-time Online Booking",
//       "eQueue Management",
//       "Standard EMR Integration",
//       "Per Professional Account",
//     ],
//   },

//   {
//     name: "Expansion++",
//     description:
//       "Fully customized integrations for advanced practice management.",
//     prices: {
//       "6months": "15119",
//       annual: "25199",
//     },
//     features: [
//       "Real-time Online Booking",
//       "eQueue Management",
//       "Customized EMR Integration",
//       "Per Professional Account",
//       "Standard EMR Integration",
//       "Up to 5 Professional Account",
//     ],
//   },
// ];

// const getVisiblePlans = () => {
//   return upgradePlans.map((plan) => ({
//     ...plan,
//     cycle: paymentCycle,
//     key: `${plan.name}-${paymentCycle}`,
//   }));
// };

// const getCurrentSubscriptionCycle = () => {
//   const duration = String(subscription?.duration || "").toLowerCase();

//   if (duration.includes("6")) {
//     return "6months";
//   }

//   return "annual";
// };


// const scrollToCycle = (cycle) => {
//   setPaymentCycle(cycle);
//   setSelectedUpgradePlan(null);

//   requestAnimationFrame(() => {
//     const container = plansContainerRef.current;

//     if (!container) return;

//     container.scrollTo({
//       left: 0,
//       behavior: "smooth",
//     });
//   });
// };

// const handleOpenUpgradePlans = () => {
//   // Selection starts empty. Current Plan is only the active subscription,
//   // not a selected upgrade option.
//   setSelectedUpgradePlan(null);
//   setPaymentCycle(getCurrentSubscriptionCycle());
//   setUpgradePlanOpen(true);

//   requestAnimationFrame(() => {
//     const container = plansContainerRef.current;
//     const cycle = getCurrentSubscriptionCycle();

//     if (!container) return;

//     const firstCard = container.querySelector(
//       `[data-cycle="${cycle}"]`
//     );

//     if (firstCard) {
//       container.scrollLeft = Math.max(firstCard.offsetLeft - 4, 0);
//     }
//   });
// };

//   return (
//     <>
//       <div className="renewal-checkout-page">
//         <div className="renewal-checkout-header">

//           <button
//             type="button"
//             className="renewal-back-button"
//             onClick={onClose}
//             disabled={isProcessing}
//           >
//             ← Back to dashboard
//           </button>

//           <h1>
//             Renew your health plan
//           </h1>

//           <p>
//             Review your plan, then complete payment
//             to stay covered.
//           </p>

//         </div>

//         <div className="renewal-checkout-container">
//           <div className="renewal-checkout-left">
//             <div className="renewal-card renewal-plan-section">

//               <div className="renewal-plan-header">

//                 <div className="renewal-user-info">

//                  <div className="renewal-avatar">
//   {userName?.charAt(0) || "U"}
// </div>

// <div className="renewal-user-details">
//  <h3>
//   {userName || "Current User"}
// </h3>

// <p className="renewal-user-email">
//   {userEmail || ""}
// </p>
  

//                     <div className="renewal-plan-meta">

//                       <span>
//                         {subscription?.plan_name ||
//                           "Scale++ Plan"}
//                       </span>

//                       <span className="renewal-current-badge">
//                         Current Plan
//                       </span>

//                     </div>

//                     <p>
//                       OPD, Queue Management,
//                       EHR Integration,
//                       Real time booking...
//                     </p>

//                   </div>

//                 </div>

//                 <button
//                   type="button"
//                   className="renewal-upgrade-button"
//                   onClick={handleOpenUpgradePlans}
//                 >
//                   Upgrade Plan
//                 </button>

//               </div>

//             </div>
//             <div className="renewal-card renewal-payment-billing-card">
//               <div className="renewal-payment-section">

//                 <h3 className="renewal-section-title">
//                   Payment Information
//                 </h3>

//                 {!paymentSetup && (
//                   <>
//                     <div
//                       className={`renewal-payment-option ${
//                         paymentMethod === "card"
//                           ? "renewal-payment-option--selected"
//                           : ""
//                       }`}
//                       onClick={() =>
//                         setPaymentMethod("card")
//                       }
//                     >

//                       <div className="renewal-payment-left">

//                         <div className="renewal-card-icon">
//                           💳
//                         </div>

//                         <div className="renewal-card-details">

//                           <strong>
//                             {paymentMethod === "upi"
//                               ? `UPI - ${savedUpiId || "----"}`
//                               : `Visa ending in ${savedCardLast4 || "----"}`}
//                           </strong>

//                           <span>
//                             Selected
//                           </span>

//                         </div>

//                       </div>

//                       <span className="renewal-selected-text">
//                         Selected
//                       </span>

//                     </div>

//                     <div className="renewal-payment-links">

//                       <button
//                         type="button"
//                         onClick={() =>
//                           setPaymentSetup("card")
//                         }
//                       >
//                         Add new card
//                       </button>

//                       <span>or</span>

//                       <button
//                         type="button"
//                         onClick={() =>
//                           setPaymentSetup("upi")
//                         }
//                       >
//                         Use UPI
//                       </button>

//                     </div>
//                   </>
//                 )}
//                 {paymentSetup === "card" && (
//                   <div className="renewal-inline-payment-box">

//                     <div className="renewal-card-input-row">

//                       <input
//                         type="text"
//                         name="cardNumber"
//                         placeholder="Card number"
//                         className="renewal-modal-input"
//                         value={
//                           cardData.cardNumber
//                         }
//                         onChange={
//                           handleCardChange
//                         }
//                       />

//                       <input
//                         type="text"
//                         name="nameOnCard"
//                         placeholder="Name on card"
//                         className="renewal-modal-input"
//                         value={
//                           cardData.nameOnCard
//                         }
//                         onChange={
//                           handleCardChange
//                         }
//                       />

//                     </div>

//                     <div className="renewal-card-input-row">

//                       <input
//                         type="text"
//                         name="expiry"
//                         placeholder="Expiry"
//                         className="renewal-modal-input"
//                         value={
//                           cardData.expiry
//                         }
//                         onChange={
//                           handleCardChange
//                         }
//                       />

//                       <input
//                         type="password"
//                         name="cvv"
//                         placeholder="CVV"
//                         className="renewal-modal-input"
//                         value={
//                           cardData.cvv
//                         }
//                         onChange={
//                           handleCardChange
//                         }
//                       />

//                     </div>

//                     <div className="renewal-modal-actions">

//                       <button
//                         type="button"
//                         className="renewal-modal-primary-button"
//                         onClick={
//                           handleSaveCard
//                         }
//                       >
//                         Submit
//                       </button>

//                       <button
//                         type="button"
//                         className="renewal-modal-cancel-button"
//                         onClick={() =>
//                           setPaymentSetup(null)
//                         }
//                       >
//                         Cancel
//                       </button>

//                     </div>

//                   </div>
//                 )}
//                 {paymentSetup === "upi" && (
//                   <div className="renewal-inline-payment-box">

//                     <input
//                       type="text"
//                       placeholder="UPI ID"
//                       className="renewal-modal-input renewal-upi-input"
//                       value={upiId}
//                       onChange={(event) =>
//                         setUpiId(
//                           event.target.value
//                         )
//                       }
//                     />

//                     <div className="renewal-modal-actions">

//                       <button
//                         type="button"
//                         className="renewal-modal-primary-button"
//                         onClick={
//                           handleSaveUpi
//                         }
//                       >
//                         Save & continue
//                       </button>

//                       <button
//                         type="button"
//                         className="renewal-modal-cancel-button"
//                         onClick={() =>
//                           setPaymentSetup(null)
//                         }
//                       >
//                         Cancel
//                       </button>

//                     </div>

//                   </div>
//                 )}

//               </div>
// <div className="renewal-billing-section">

//                 <h3 className="renewal-section-title">
//                   Billing Information
//                 </h3>

//                 <div className="renewal-form">

//                   <input
//                     type="text"
//                     name="full_name"
//                     placeholder="Full name"
//                     className="renewal-input"
//                     value={
//                       billingData.full_name
//                     }
//                     onChange={
//                       handleBillingChange
//                     }
//                   />

//                   <div className="renewal-country-wrapper">

//                     <span className="renewal-country-label">
//                       Country or region
//                     </span>

//                     <Select
//                       value={
//                         billingData.country
//                       }
//                       onChange={
//                         handleCountryChange
//                       }
//                       options={
//                         countryOptions
//                       }
//                       className="renewal-country-select"
//                       popupClassName="renewal-country-dropdown"
//                       suffixIcon={
//                         <span className="renewal-country-arrow">
//                           ▾
//                         </span>
//                       }
//                       showSearch
//                       optionFilterProp="label"
//                     />

//                   </div>

//                   <input
//                     type="text"
//                     name="address"
//                     placeholder="Address"
//                     className="renewal-input"
//                     value={
//                       billingData.address
//                     }
//                     onChange={
//                       handleBillingChange
//                     }
//                   />

//                 </div>

//                 <div className="renewal-terms">

//                   <Checkbox
//                     checked={
//                       termsAccepted
//                     }
//                     onChange={(event) =>
//                       setTermsAccepted(
//                         event.target.checked
//                       )
//                     }
//                     disabled={
//                       isProcessing
//                     }
//                   />

//                   <span>
//                     I agree to the updated terms
//                     of{" "}
//                     <b>
//                       {subscription?.plan_name ||
//                         "Premium Care"}{" "}
//                       plan.
//                     </b>
//                   </span>

//                 </div>

//               </div>

//             </div>

//           </div>
//           <div className="renewal-checkout-right">

//             <div className="renewal-card renewal-order-summary">

//               <h3 className="renewal-section-title">
//                 Order summary
//               </h3>

//               <div className="renewal-summary-row">

//                 <span>
//                   {selectedUpgradePlan?.name ||
//                     subscription?.plan_name ||
//                     "Premium Care"}{" "}
//                   (
//                   {selectedUpgradePlan
//                     ? selectedUpgradePlan.cycle === "6months"
//                       ? 6
//                       : 12
//                     : subscription?.duration || 12}{" "}
//                   months)
//                 </span>

//                 <strong>
//                   {formatPrice(planPrice)}
//                 </strong>

//               </div>

//               <div className="renewal-summary-row">

//                 <span>
//                   Taxes
//                 </span>

//                 <strong>
//                   {formatPrice(tax)}
//                 </strong>

//               </div>

//               <div className="renewal-summary-divider" />

//               <div className="renewal-summary-total">

//                 <span>
//                   Total due
//                 </span>

//                 <strong>
//                   {formatPrice(total)}
//                 </strong>

//               </div>

//               <button
//                 type="button"
//                 className="renewal-pay-button"
//                 disabled={
//                   !termsAccepted ||
//                   isProcessing
//                 }
//                 onClick={handlePay}
//               >
//                 {isProcessing
//                   ? "Processing..."
//                   : `Pay ${formatPrice(total)}`}
//               </button>

//               <p className="renewal-payment-note">
//                 Save your payment method to
//                 continue.
//               </p>

//             </div>

//           </div>

//         </div>

//       </div>
//    <Modal
//   open={upgradePlanOpen}
//   onCancel={() => setUpgradePlanOpen(false)}
//   footer={null}
//   centered
//   width={500}
//   className="renewal-upgrade-modal"
//   destroyOnClose
// >
//   <div className="renewal-upgrade-content">
//     <div className="renewal-upgrade-header">
//       <h2>Upgrade your plan</h2>

//       <p>
//         Upgrade, downgrade, or change your billing cycle. Ensure uninterrupted
//         access for your clinic staff.
//       </p>
//     </div>
//     <div className="renewal-billing-toggle">
//         <div className="renewal-cycle-toggle">
//           <button
//             type="button"
//             className={`renewal-cycle-button ${
//               paymentCycle === "6months"
//                 ? "renewal-cycle-button--active"
//                 : ""
//             }`}
//             onClick={() => scrollToCycle("6months")}
//           >
//             6 Months
//           </button>

//           <button
//             type="button"
//             className={`renewal-cycle-button ${
//               paymentCycle === "annual"
//                 ? "renewal-cycle-button--active"
//                 : ""
//             }`}
//             onClick={() => scrollToCycle("annual")}
//           >
//             Annual
//           </button>
//         </div>

//         <span className="renewal-save-badge">
//           SAVE 20% ON ANNUAL
//         </span>
//       </div>

//       <div
//         className="renewal-upgrade-plans"
//         ref={plansContainerRef}
//       >
//         {getVisiblePlans().map((plan) => {
//           const currentPlanName =
//             subscription?.plan_name || "Scale++ Plan";

//           const isCurrentPlan =
//             paymentCycle === "annual" &&
//             plan.name === currentPlanName;

//           const isSelected =
//             selectedUpgradePlan?.key === plan.key;

//           return (
//             <div
//               key={plan.key}
//               data-cycle={plan.cycle}
//               className={`renewal-upgrade-plan-card ${
//                 isSelected
//                   ? "renewal-upgrade-plan-card--selected"
//                   : ""
//               } ${
//                 isCurrentPlan
//                   ? "renewal-upgrade-plan-card--current"
//                   : ""
//               }`}
//               onClick={() => {
//                 if (!isCurrentPlan) {
//                   setSelectedUpgradePlan(plan);
//                 }
//               }}
//             >
//               {isCurrentPlan && (
//                 <div className="renewal-current-plan-label">
//                   Current Plan
//                 </div>
//               )}


//               <h3>{plan.name}</h3>

//               <p className="renewal-plan-description">
//                 {plan.description}
//               </p>

//               <div className="renewal-plan-price">
//                 ₹{plan.prices[plan.cycle]}
//                 <span>/-</span>
//               </div>

//               <div className="renewal-validity">
//                 Validity:{" "}
//                 {plan.cycle === "6months"
//                   ? "6 Months"
//                   : "12 Months"}
//               </div>

//               <div className="renewal-plan-divider" />

//               <div className="renewal-plan-features">
//                 {plan.features.map((feature, index) => (
//                   <div
//                     className="renewal-plan-feature"
//                     key={index}
//                   >
//                     <span>✓</span>
//                     <p>{feature}</p>
//                   </div>
//                 ))}
//               </div>

//               <button
//                 type="button"
//                 className={`renewal-plan-select-button ${
//                   isCurrentPlan
//                     ? "renewal-plan-select-button--current"
//                     : isSelected
//                     ? "renewal-plan-select-button--selected"
//                     : ""
//                 }`}
//                 disabled={isCurrentPlan}
//                 onClick={(event) => {
//                   event.stopPropagation();

//                   if (!isCurrentPlan) {
//                     setSelectedUpgradePlan(plan);
//                   }
//                 }}
//               >
//                 {isCurrentPlan
//                   ? "Currently Active"
//                   : isSelected
//                   ? "Selected"
//                   : "Select"}
//               </button>
//             </div>
//           );
//         })}
//       </div>

//   </div>
// </Modal>
//     </>
//   );
// };

// export default RenewalCheckout;






//testing aur yha tk perfect hai ab iske bd upgrade plans ko dynamic krenge 

// import React, { useRef, useState } from "react";
// import {
//   Checkbox,
//   Modal,
//   message,
//   Select,
// } from "antd";
// import axios from "axios";
// import "./index.css";

// const RenewalCheckout = ({
//   open,
//   onClose,
//   subscription,
//   userName,
//   userEmail,
//   onContinue,
// }) => {
//   console.log("subscription prop:", subscription);
//   console.log("userName prop:", userName);
//   console.log("userEmail prop:", userEmail);
//   console.log("USER NAME:", userName);
// console.log("USER EMAIL:", userEmail);
//   const [paymentMethod, setPaymentMethod] = useState("card");
//   const [termsAccepted, setTermsAccepted] = useState(false);
//   const [paymentLoading, setPaymentLoading] = useState(false);
//   const [statusLoading, setStatusLoading] = useState(false);

//   const [billingData, setBillingData] = useState({
//     full_name: "",
//     country: "India",
//     address: "",
//   });
  

//   const [paymentSetup, setPaymentSetup] = useState(null);
//   const [savedCardLast4, setSavedCardLast4] = useState("");
//   const [savedUpiId, setSavedUpiId] = useState("");



//   const [cardData, setCardData] = useState({
//     cardNumber: "",
//     nameOnCard: "",
//     expiry: "",
//     cvv: "",
//   });

//   const [upiId, setUpiId] = useState("");

//   const [upgradePlanOpen, setUpgradePlanOpen] = useState(false);
//   const [selectedUpgradePlan, setSelectedUpgradePlan] = useState(null);
//   const [paymentCycle, setPaymentCycle] = useState("annual");
//   const plansContainerRef = useRef(null);

//   if (!open) return null;

//   const selectedPlanPrice = selectedUpgradePlan
//     ? Number(selectedUpgradePlan.prices[selectedUpgradePlan.cycle])
//     : Number(subscription?.charge || 21599);
//   const planPrice = selectedPlanPrice;
//   const tax = Number((planPrice * 0.18).toFixed(2));
//   const total = planPrice + tax;

//   const formatPrice = (value) =>
//     `₹${Number(value).toLocaleString("en-IN")}`;

//   const countryOptions = [
//     { value: "India", label: "India" },
//     { value: "United States", label: "United States" },
//     { value: "United Kingdom", label: "United Kingdom" },
//     { value: "Australia", label: "Australia" },
//     { value: "Canada", label: "Canada" },
//     {
//       value: "United Arab Emirates",
//       label: "United Arab Emirates",
//     },
//   ];

//   const handleBillingChange = (event) => {
//     const { name, value } = event.target;

//     setBillingData((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   const handleCountryChange = (value) => {
//     setBillingData((prev) => ({
//       ...prev,
//       country: value,
//     }));
//   };

//   const handleCardChange = (event) => {
//     const { name, value } = event.target;

//     setCardData((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   const handlePay = () => {
//      console.log("RENEWAL SUBSCRIPTION:", subscription);
//   console.log("RENEWAL SUBSCRIPTION ID:", subscription?.id);
//   console.log("SELECTED UPGRADE PLAN:", selectedUpgradePlan);
// console.log("SELECTED UPGRADE PLAN ID:", selectedUpgradePlan?.id);

//     if (!termsAccepted) {
//       message.warning(
//         "Please accept the terms and conditions."
//       );
//       return;
//     }

//     if (!billingData.full_name.trim()) {
//       message.warning("Please enter your full name.");
//       return;
//     }

//     if (!billingData.address.trim()) {
//       message.warning("Please enter your billing address.");
//       return;
//     }

//     // if (!subscription?.id) {
//     //   message.error(
//     //     "Subscription information is missing."
//     //   );
//     //   return;
//     // }

//     setPaymentLoading(true);

  

// const mockOrderId = "mock_order_" + Date.now();
// const mockPlanId = subscription?.id || "mock_plan_123";

// console.log("MOCK PAYMENT ORDER:", {
//   order_id: mockOrderId,
//   plan: mockPlanId,
//   amount: total,
// });

// setTimeout(() => {
//   console.log("MOCK RAZORPAY SUCCESS:", {
//     razorpay_order_id: mockOrderId,
//     razorpay_payment_id: "mock_payment_" + Date.now(),
//     razorpay_signature: "mock_signature",
//   });

//   const mockPaymentResponse = {
//     razorpay_order_id: mockOrderId,
//     razorpay_payment_id: "mock_payment_" + Date.now(),
//     razorpay_signature: "mock_signature",
//     plan: mockPlanId,
//   };

//   setPaymentLoading(false);

//   // Temporary mock verification
//   setStatusLoading(true);

//   setTimeout(() => {
//     console.log("MOCK VERIFY RESPONSE:", {
//       success: true,
//       invoice: null,
//     });

//     setStatusLoading(false);

//     message.success("Payment completed successfully!");

//     onContinue?.({
//       success: true,
//       invoiceLink: null,
//       response: {
//         mock: true,
//         payment_status: "success",
//         razorpay_order_id:
//           mockPaymentResponse.razorpay_order_id,
//         razorpay_payment_id:
//           mockPaymentResponse.razorpay_payment_id,
//       },
//     });

//     onClose?.();
//   }, 1000);
// }, 1500);
//   };

//   const openRazorPay = (
//     orderId,
//     planUserMappingId,
//     plan
//   ) => {
//     const RZP_KEY = process.env.RZP_KEY;

//     if (!orderId) {
//       message.error(
//         "Razorpay order ID is missing."
//       );
//       return;
//     }

//     if (!window.Razorpay) {
//       message.error(
//         "Razorpay is not loaded. Please refresh the page."
//       );
//       return;
//     }

//     const options = {
//       key: RZP_KEY,
//       amount: plan?.charge,
//       currency: "INR",
//       name: "Welldone Health",
//       description:
//         plan?.plan_name ||
//         "Subscription Renewal",

//       image:
//         "https://clinic.welldonehealth.in/static/media/favIcon.212454f12da9c0677c76.png",

//       order_id: orderId,

//       handler: function (response) {
//         console.log(
//           "RAZORPAY SUCCESS RESPONSE:",
//           response
//         );

//         checkPaymentStatus({
//           ...response,
//           plan: planUserMappingId,
//         });
//       },

//       retry: false,

//       theme: {
//         color: "#42BAF8",
//       },
//     };

//     const rzp1 =
//       new window.Razorpay(options);

//     rzp1.on(
//       "payment.failed",
//       function (response) {
//         console.log(
//           "RAZORPAY PAYMENT FAILED:",
//           response
//         );

//         const responseObj = {
//           razorpay_order_id:
//             response?.error?.data?.error
//               ?.metadata?.order_id,

//           razorpay_payment_id:
//             response?.error?.data?.error
//               ?.metadata?.payment_id,
//         };

//         checkPaymentStatus(responseObj);
//       }
//     );

//     rzp1.open();
//   };

//   const checkPaymentStatus = (response) => {
//     setStatusLoading(true);

//     const formData = {
//       razorpay_order_id:
//         response?.razorpay_order_id,

//       razorpay_payment_id:
//         response?.razorpay_payment_id,

//       razorpay_signature:
//         response?.razorpay_signature,

//       plan: response?.plan,
//     };

//     console.log(
//       "RENEWAL VERIFY REQUEST:",
//       formData
//     );

//     axios
//       .post(
//         "/apiV1/rzp/rzp-verify-gateway/",
//         formData
//       )
//       .then((res) => {
//         console.log(
//           "RENEWAL VERIFY RESPONSE:",
//           res.data
//         );

//         if (res?.data?.success === true) {
//           message.success(
//             "Payment completed successfully!"
//           );

//           onContinue?.({
//             success: true,
//             invoiceLink:
//               res?.data?.invoice || null,
//             response: res?.data,
//           });

//           onClose?.();
//         } else {
//           message.error(
//             "Payment verification failed."
//           );

//           onContinue?.({
//             success: false,
//             invoiceLink: null,
//             response: res?.data,
//           });
//         }
//       })
//       .catch((error) => {
//         console.log(
//           "RENEWAL VERIFY ERROR:",
//           error
//         );

//         message.error(
//           error?.response?.data?.message ||
//             "Payment verification failed."
//         );

//         onContinue?.({
//           success: false,
//           invoiceLink: null,
//         });
//       })
//       .finally(() => {
//         setStatusLoading(false);
//       });
//   };

  

//  const handleSaveCard = () => {
//   if (
//     !cardData.cardNumber ||
//     !cardData.nameOnCard ||
//     !cardData.expiry ||
//     !cardData.cvv
//   ) {
//     message.error("Please fill all card details");
//     return;
//   }

//   // Remove spaces from card number
//   const cleanCardNumber = cardData.cardNumber.replace(/\s/g, "");

//   // Get last 4 digits of the card
//   const last4 = cleanCardNumber.slice(-4);

//   // Save only last 4 digits for displaying the card
//   setSavedCardLast4(last4);

//   // Select card as payment method
//   setPaymentMethod("card");

//   // Close add card section
//   setPaymentSetup(null);

//   // Clear sensitive card details
//   setCardData({
//     cardNumber: "",
//     nameOnCard: "",
//     expiry: "",
//     cvv: "",
//   });

//   message.success(`Card ending in ${last4} added successfully`);
// };

  

//  const handleSaveUpi = () => {
//   if (!upiId.trim()) {
//     message.warning("Please enter your UPI ID.");
//     return;
//   }

//   const cleanUpiId = upiId.trim();

//   // Save UPI ID for displaying the selected payment method
//   setSavedUpiId(cleanUpiId);

//   // Select UPI as payment method
//   setPaymentMethod("upi");

//   // Close UPI form
//   setPaymentSetup(null);

//   message.success("UPI added successfully.");
// };

  

//   const handleUpgradePlan = (plan) => {
//     setSelectedUpgradePlan(plan);

//     console.log(
//       "SELECTED UPGRADE PLAN:",
//       plan
//     );

//     message.info(
//       `${plan.name} selected. Backend integration will be added later.`
//     );

//     setUpgradePlanOpen(false);
//   };

//   const isProcessing =
//     paymentLoading || statusLoading;

//   const upgradePlans = [
//   {
//     name: "eQueue Model",
//     description:
//       "Basic patient physical queue management for single professionals.",
//     prices: {
//       "6months": "6999",
//       annual: "11999",
//     },
//     features: [
//       "Physical Queue Management",
//       "Physical Appointment",
//       "Up to 1 Professional Account",
//     ],
//   },

//   {
//     name: "Growth Plan",
//     description:
//       "Boost your OPD and reduce no-shows with online booking integrations.",
//     prices: {
//       "6months": "10799",
//       annual: "17999",
//     },
//     features: [
//       "Real-time Online Booking",
//       "eQueue Management",
//       "Basic EMR Integration",
//       "Per Professional Account",
//     ],
//   },

//   {
//     name: "Scale++ Plan",
//     description:
//       "Comprehensive booking, queue, and standard healthcare records.",
//     prices: {
//       "6months": "12959",
//       annual: "21599",
//     },
//     features: [
//       "Real-time Online Booking",
//       "eQueue Management",
//       "Standard EMR Integration",
//       "Per Professional Account",
//     ],
//   },

//   {
//     name: "Expansion++",
//     description:
//       "Fully customized integrations for advanced practice management.",
//     prices: {
//       "6months": "15119",
//       annual: "25199",
//     },
//     features: [
//       "Real-time Online Booking",
//       "eQueue Management",
//       "Customized EMR Integration",
//       "Per Professional Account",
//       "Standard EMR Integration",
//       "Up to 5 Professional Account",
//     ],
//   },
// ];

// const getVisiblePlans = () => {
//   return upgradePlans.map((plan) => ({
//     ...plan,
//     cycle: paymentCycle,
//     key: `${plan.name}-${paymentCycle}`,
//   }));
// };

// const getCurrentSubscriptionCycle = () => {
//   const duration = String(subscription?.duration || "").toLowerCase();

//   if (duration.includes("6")) {
//     return "6months";
//   }

//   return "annual";
// };


// const scrollToCycle = (cycle) => {
//   setPaymentCycle(cycle);
//   setSelectedUpgradePlan(null);

//   requestAnimationFrame(() => {
//     const container = plansContainerRef.current;

//     if (!container) return;

//     container.scrollTo({
//       left: 0,
//       behavior: "smooth",
//     });
//   });
// };

// const handleOpenUpgradePlans = () => {
//   // Selection starts empty. Current Plan is only the active subscription,
//   // not a selected upgrade option.
//   setSelectedUpgradePlan(null);
//   setPaymentCycle(getCurrentSubscriptionCycle());
//   setUpgradePlanOpen(true);

//   requestAnimationFrame(() => {
//     const container = plansContainerRef.current;
//     const cycle = getCurrentSubscriptionCycle();

//     if (!container) return;

//     const firstCard = container.querySelector(
//       `[data-cycle="${cycle}"]`
//     );

//     if (firstCard) {
//       container.scrollLeft = Math.max(firstCard.offsetLeft - 4, 0);
//     }
//   });
// };

//   return (
//     <>
//       <div className="renewal-checkout-page">
//         <div className="renewal-checkout-header">

//           <button
//             type="button"
//             className="renewal-back-button"
//             onClick={onClose}
//             disabled={isProcessing}
//           >
//             ← Back to dashboard
//           </button>

//           <h1>
//             Renew your health plan
//           </h1>

//           <p>
//             Review your plan, then complete payment
//             to stay covered.
//           </p>

//         </div>

//         <div className="renewal-checkout-container">
//           <div className="renewal-checkout-left">
//             <div className="renewal-card renewal-plan-section">

//               <div className="renewal-plan-header">

//                 <div className="renewal-user-info">

//                  <div className="renewal-avatar">
//   {userName?.charAt(0) || "U"}
// </div>

// <div className="renewal-user-details">
//  <h3>
//   {userName || "Current User"}
// </h3>

// <p className="renewal-user-email">
//   {userEmail || ""}
// </p>
  

//                     <div className="renewal-plan-meta">

//                       <span>
//                         {subscription?.plan_name ||
//                           "Scale++ Plan"}
//                       </span>

//                       <span className="renewal-current-badge">
//                         Current Plan
//                       </span>

//                     </div>

//                     <p>
//                       OPD, Queue Management,
//                       EHR Integration,
//                       Real time booking...
//                     </p>

//                   </div>

//                 </div>

//                 <button
//                   type="button"
//                   className="renewal-upgrade-button"
//                   onClick={handleOpenUpgradePlans}
//                 >
//                   Upgrade Plan
//                 </button>

//               </div>

//             </div>
//             <div className="renewal-card renewal-payment-billing-card">
//               <div className="renewal-payment-section">

//                 <h3 className="renewal-section-title">
//                   Payment Information
//                 </h3>

//                 {!paymentSetup && (
//                   <>
//                     <div
//                       className={`renewal-payment-option ${
//                         paymentMethod === "card"
//                           ? "renewal-payment-option--selected"
//                           : ""
//                       }`}
//                       onClick={() =>
//                         setPaymentMethod("card")
//                       }
//                     >

//                       <div className="renewal-payment-left">

//                         <div className="renewal-card-icon">
//                           💳
//                         </div>

//                         <div className="renewal-card-details">

//                           <strong>
//                             {paymentMethod === "upi"
//                               ? `UPI - ${savedUpiId || "----"}`
//                               : `Visa ending in ${savedCardLast4 || "----"}`}
//                           </strong>

//                           <span>
//                             Selected
//                           </span>

//                         </div>

//                       </div>

//                       <span className="renewal-selected-text">
//                         Selected
//                       </span>

//                     </div>

//                     <div className="renewal-payment-links">

//                       <button
//                         type="button"
//                         onClick={() =>
//                           setPaymentSetup("card")
//                         }
//                       >
//                         Add new card
//                       </button>

//                       <span>or</span>

//                       <button
//                         type="button"
//                         onClick={() =>
//                           setPaymentSetup("upi")
//                         }
//                       >
//                         Use UPI
//                       </button>

//                     </div>
//                   </>
//                 )}
//                 {paymentSetup === "card" && (
//                   <div className="renewal-inline-payment-box">

//                     <div className="renewal-card-input-row">

//                       <input
//                         type="text"
//                         name="cardNumber"
//                         placeholder="Card number"
//                         className="renewal-modal-input"
//                         value={
//                           cardData.cardNumber
//                         }
//                         onChange={
//                           handleCardChange
//                         }
//                       />

//                       <input
//                         type="text"
//                         name="nameOnCard"
//                         placeholder="Name on card"
//                         className="renewal-modal-input"
//                         value={
//                           cardData.nameOnCard
//                         }
//                         onChange={
//                           handleCardChange
//                         }
//                       />

//                     </div>

//                     <div className="renewal-card-input-row">

//                       <input
//                         type="text"
//                         name="expiry"
//                         placeholder="Expiry"
//                         className="renewal-modal-input"
//                         value={
//                           cardData.expiry
//                         }
//                         onChange={
//                           handleCardChange
//                         }
//                       />

//                       <input
//                         type="password"
//                         name="cvv"
//                         placeholder="CVV"
//                         className="renewal-modal-input"
//                         value={
//                           cardData.cvv
//                         }
//                         onChange={
//                           handleCardChange
//                         }
//                       />

//                     </div>

//                     <div className="renewal-modal-actions">

//                       <button
//                         type="button"
//                         className="renewal-modal-primary-button"
//                         onClick={
//                           handleSaveCard
//                         }
//                       >
//                         Submit
//                       </button>

//                       <button
//                         type="button"
//                         className="renewal-modal-cancel-button"
//                         onClick={() =>
//                           setPaymentSetup(null)
//                         }
//                       >
//                         Cancel
//                       </button>

//                     </div>

//                   </div>
//                 )}
//                 {paymentSetup === "upi" && (
//                   <div className="renewal-inline-payment-box">

//                     <input
//                       type="text"
//                       placeholder="UPI ID"
//                       className="renewal-modal-input renewal-upi-input"
//                       value={upiId}
//                       onChange={(event) =>
//                         setUpiId(
//                           event.target.value
//                         )
//                       }
//                     />

//                     <div className="renewal-modal-actions">

//                       <button
//                         type="button"
//                         className="renewal-modal-primary-button"
//                         onClick={
//                           handleSaveUpi
//                         }
//                       >
//                         Save & continue
//                       </button>

//                       <button
//                         type="button"
//                         className="renewal-modal-cancel-button"
//                         onClick={() =>
//                           setPaymentSetup(null)
//                         }
//                       >
//                         Cancel
//                       </button>

//                     </div>

//                   </div>
//                 )}

//               </div>
// <div className="renewal-billing-section">

//                 <h3 className="renewal-section-title">
//                   Billing Information
//                 </h3>

//                 <div className="renewal-form">

//                   <input
//                     type="text"
//                     name="full_name"
//                     placeholder="Full name"
//                     className="renewal-input"
//                     value={
//                       billingData.full_name
//                     }
//                     onChange={
//                       handleBillingChange
//                     }
//                   />

//                   <div className="renewal-country-wrapper">

//                     <span className="renewal-country-label">
//                       Country or region
//                     </span>

//                     <Select
//                       value={
//                         billingData.country
//                       }
//                       onChange={
//                         handleCountryChange
//                       }
//                       options={
//                         countryOptions
//                       }
//                       className="renewal-country-select"
//                       popupClassName="renewal-country-dropdown"
//                       suffixIcon={
//                         <span className="renewal-country-arrow">
//                           ▾
//                         </span>
//                       }
//                       showSearch
//                       optionFilterProp="label"
//                     />

//                   </div>

//                   <input
//                     type="text"
//                     name="address"
//                     placeholder="Address"
//                     className="renewal-input"
//                     value={
//                       billingData.address
//                     }
//                     onChange={
//                       handleBillingChange
//                     }
//                   />

//                 </div>

//                 <div className="renewal-terms">

//                   <Checkbox
//                     checked={
//                       termsAccepted
//                     }
//                     onChange={(event) =>
//                       setTermsAccepted(
//                         event.target.checked
//                       )
//                     }
//                     disabled={
//                       isProcessing
//                     }
//                   />

//                   <span>
//                     I agree to the updated terms
//                     of{" "}
//                     <b>
//                       {subscription?.plan_name ||
//                         "Premium Care"}{" "}
//                       plan.
//                     </b>
//                   </span>

//                 </div>

//               </div>

//             </div>

//           </div>
//           <div className="renewal-checkout-right">

//             <div className="renewal-card renewal-order-summary">

//               <h3 className="renewal-section-title">
//                 Order summary
//               </h3>

//               <div className="renewal-summary-row">

//                 <span>
//                   {selectedUpgradePlan?.name ||
//                     subscription?.plan_name ||
//                     "Premium Care"}{" "}
//                   (
//                   {selectedUpgradePlan
//                     ? selectedUpgradePlan.cycle === "6months"
//                       ? 6
//                       : 12
//                     : subscription?.duration || 12}{" "}
//                   months)
//                 </span>

//                 <strong>
//                   {formatPrice(planPrice)}
//                 </strong>

//               </div>

//               <div className="renewal-summary-row">

//                 <span>
//                   Taxes
//                 </span>

//                 <strong>
//                   {formatPrice(tax)}
//                 </strong>

//               </div>

//               <div className="renewal-summary-divider" />

//               <div className="renewal-summary-total">

//                 <span>
//                   Total due
//                 </span>

//                 <strong>
//                   {formatPrice(total)}
//                 </strong>

//               </div>

//               <button
//                 type="button"
//                 className="renewal-pay-button"
//                 disabled={
//                   !termsAccepted ||
//                   isProcessing
//                 }
//                 onClick={handlePay}
//               >
//                 {isProcessing
//                   ? "Processing..."
//                   : `Pay ${formatPrice(total)}`}
//               </button>

//               <p className="renewal-payment-note">
//                 Save your payment method to
//                 continue.
//               </p>

//             </div>

//           </div>

//         </div>

//       </div>
//    <Modal
//   open={upgradePlanOpen}
//   onCancel={() => setUpgradePlanOpen(false)}
//   footer={null}
//   centered
//   width={500}
//   className="renewal-upgrade-modal"
//   destroyOnClose
// >
//   <div className="renewal-upgrade-content">
//     <div className="renewal-upgrade-header">
//       <h2>Upgrade your plan</h2>

//       <p>
//         Upgrade, downgrade, or change your billing cycle. Ensure uninterrupted
//         access for your clinic staff.
//       </p>
//     </div>
//     <div className="renewal-billing-toggle">
//         <div className="renewal-cycle-toggle">
//           <button
//             type="button"
//             className={`renewal-cycle-button ${
//               paymentCycle === "6months"
//                 ? "renewal-cycle-button--active"
//                 : ""
//             }`}
//             onClick={() => scrollToCycle("6months")}
//           >
//             6 Months
//           </button>

//           <button
//             type="button"
//             className={`renewal-cycle-button ${
//               paymentCycle === "annual"
//                 ? "renewal-cycle-button--active"
//                 : ""
//             }`}
//             onClick={() => scrollToCycle("annual")}
//           >
//             Annual
//           </button>
//         </div>

//         <span className="renewal-save-badge">
//           SAVE 20% ON ANNUAL
//         </span>
//       </div>

//       <div
//         className="renewal-upgrade-plans"
//         ref={plansContainerRef}
//       >
//         {getVisiblePlans().map((plan) => {
//           const currentPlanName =
//             subscription?.plan_name || "Scale++ Plan";

//           const isCurrentPlan =
//             paymentCycle === "annual" &&
//             plan.name === currentPlanName;

//           const isSelected =
//             selectedUpgradePlan?.key === plan.key;

//           return (
//             <div
//               key={plan.key}
//               data-cycle={plan.cycle}
//               className={`renewal-upgrade-plan-card ${
//                 isSelected
//                   ? "renewal-upgrade-plan-card--selected"
//                   : ""
//               } ${
//                 isCurrentPlan
//                   ? "renewal-upgrade-plan-card--current"
//                   : ""
//               }`}
//               onClick={() => {
//                 if (!isCurrentPlan) {
//                   setSelectedUpgradePlan(plan);
//                 }
//               }}
//             >
//               {isCurrentPlan && (
//                 <div className="renewal-current-plan-label">
//                   Current Plan
//                 </div>
//               )}


//               <h3>{plan.name}</h3>

//               <p className="renewal-plan-description">
//                 {plan.description}
//               </p>

//               <div className="renewal-plan-price">
//                 ₹{plan.prices[plan.cycle]}
//                 <span>/-</span>
//               </div>

//               <div className="renewal-validity">
//                 Validity:{" "}
//                 {plan.cycle === "6months"
//                   ? "6 Months"
//                   : "12 Months"}
//               </div>

//               <div className="renewal-plan-divider" />

//               <div className="renewal-plan-features">
//                 {plan.features.map((feature, index) => (
//                   <div
//                     className="renewal-plan-feature"
//                     key={index}
//                   >
//                     <span>✓</span>
//                     <p>{feature}</p>
//                   </div>
//                 ))}
//               </div>

//               <button
//                 type="button"
//                 className={`renewal-plan-select-button ${
//                   isCurrentPlan
//                     ? "renewal-plan-select-button--current"
//                     : isSelected
//                     ? "renewal-plan-select-button--selected"
//                     : ""
//                 }`}
//                 disabled={isCurrentPlan}
//                 onClick={(event) => {
//                   event.stopPropagation();

//                   if (!isCurrentPlan) {
//                     setSelectedUpgradePlan(plan);
//                   }
//                 }}
//               >
//                 {isCurrentPlan
//                   ? "Currently Active"
//                   : isSelected
//                   ? "Selected"
//                   : "Select"}
//               </button>
//             </div>
//           );
//         })}
//       </div>

//   </div>
// </Modal>
//     </>
//   );
// };

// export default RenewalCheckout;










//testing upgrade plans

import React, { useRef, useState } from "react";
import {
  Checkbox,
  Modal,
  message,
  Select,
} from "antd";
import axios from "axios";
import "./index.css";

const RenewalCheckout = ({
  open,
  onClose,
  subscription,
  userName,
  userEmail,
  onContinue,
}) => {
  console.log("subscription prop:", subscription);
  console.log("userName prop:", userName);
  console.log("userEmail prop:", userEmail);
  console.log("USER NAME:", userName);
console.log("USER EMAIL:", userEmail);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [upgradePlans, setUpgradePlans] = useState([]);
const [upgradePlansLoading, setUpgradePlansLoading] = useState(false);

  const [billingData, setBillingData] = useState({
    full_name: "",
    country: "India",
    address: "",
  });
  

  const [paymentSetup, setPaymentSetup] = useState(null);
  const [savedCardLast4, setSavedCardLast4] = useState("");
  const [savedUpiId, setSavedUpiId] = useState("");



  const [cardData, setCardData] = useState({
    cardNumber: "",
    nameOnCard: "",
    expiry: "",
    cvv: "",
  });

  const [upiId, setUpiId] = useState("");

  const [upgradePlanOpen, setUpgradePlanOpen] = useState(false);
  const [selectedUpgradePlan, setSelectedUpgradePlan] = useState(null);
  const [paymentCycle, setPaymentCycle] = useState("annual");
  const plansContainerRef = useRef(null);

  if (!open) return null;

  const selectedPlanPrice = selectedUpgradePlan
    ? Number(selectedUpgradePlan.prices[selectedUpgradePlan.cycle])
    : Number(subscription?.charge || 21599);
  const planPrice = selectedPlanPrice;
  const tax = Number((planPrice * 0.18).toFixed(2));
  const total = planPrice + tax;

  const formatPrice = (value) =>
    `₹${Number(value).toLocaleString("en-IN")}`;

  const countryOptions = [
    { value: "India", label: "India" },
    { value: "United States", label: "United States" },
    { value: "United Kingdom", label: "United Kingdom" },
    { value: "Australia", label: "Australia" },
    { value: "Canada", label: "Canada" },
    {
      value: "United Arab Emirates",
      label: "United Arab Emirates",
    },
  ];

  const handleBillingChange = (event) => {
    const { name, value } = event.target;

    setBillingData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCountryChange = (value) => {
    setBillingData((prev) => ({
      ...prev,
      country: value,
    }));
  };

  const handleCardChange = (event) => {
    const { name, value } = event.target;

    setCardData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePay = () => {
     console.log("RENEWAL SUBSCRIPTION:", subscription);
  console.log("RENEWAL SUBSCRIPTION ID:", subscription?.id);
  console.log("SELECTED UPGRADE PLAN:", selectedUpgradePlan);
console.log("SELECTED UPGRADE PLAN ID:", selectedUpgradePlan?.id);

    if (!termsAccepted) {
      message.warning(
        "Please accept the terms and conditions."
      );
      return;
    }

    if (!billingData.full_name.trim()) {
      message.warning("Please enter your full name.");
      return;
    }

    if (!billingData.address.trim()) {
      message.warning("Please enter your billing address.");
      return;
    }

    // if (!subscription?.id) {
    //   message.error(
    //     "Subscription information is missing."
    //   );
    //   return;
    // }

    setPaymentLoading(true);

  

const mockOrderId = "mock_order_" + Date.now();
const mockPlanId = subscription?.id || "mock_plan_123";

console.log("MOCK PAYMENT ORDER:", {
  order_id: mockOrderId,
  plan: mockPlanId,
  amount: total,
});

setTimeout(() => {
  console.log("MOCK RAZORPAY SUCCESS:", {
    razorpay_order_id: mockOrderId,
    razorpay_payment_id: "mock_payment_" + Date.now(),
    razorpay_signature: "mock_signature",
  });

  const mockPaymentResponse = {
    razorpay_order_id: mockOrderId,
    razorpay_payment_id: "mock_payment_" + Date.now(),
    razorpay_signature: "mock_signature",
    plan: mockPlanId,
  };

  setPaymentLoading(false);

  // Temporary mock verification
  setStatusLoading(true);

  setTimeout(() => {
    console.log("MOCK VERIFY RESPONSE:", {
      success: true,
      invoice: null,
    });

    setStatusLoading(false);

    message.success("Payment completed successfully!");

    onContinue?.({
      success: true,
      invoiceLink: null,
      response: {
        mock: true,
        payment_status: "success",
        razorpay_order_id:
          mockPaymentResponse.razorpay_order_id,
        razorpay_payment_id:
          mockPaymentResponse.razorpay_payment_id,
      },
    });

    onClose?.();
  }, 1000);
}, 1500);
  };

  const openRazorPay = (
    orderId,
    planUserMappingId,
    plan
  ) => {
    const RZP_KEY = process.env.RZP_KEY;

    if (!orderId) {
      message.error(
        "Razorpay order ID is missing."
      );
      return;
    }

    if (!window.Razorpay) {
      message.error(
        "Razorpay is not loaded. Please refresh the page."
      );
      return;
    }

    const options = {
      key: RZP_KEY,
      amount: plan?.charge,
      currency: "INR",
      name: "Welldone Health",
      description:
        plan?.plan_name ||
        "Subscription Renewal",

      image:
        "https://clinic.welldonehealth.in/static/media/favIcon.212454f12da9c0677c76.png",

      order_id: orderId,

      handler: function (response) {
        console.log(
          "RAZORPAY SUCCESS RESPONSE:",
          response
        );

        checkPaymentStatus({
          ...response,
          plan: planUserMappingId,
        });
      },

      retry: false,

      theme: {
        color: "#42BAF8",
      },
    };

    const rzp1 =
      new window.Razorpay(options);

    rzp1.on(
      "payment.failed",
      function (response) {
        console.log(
          "RAZORPAY PAYMENT FAILED:",
          response
        );

        const responseObj = {
          razorpay_order_id:
            response?.error?.data?.error
              ?.metadata?.order_id,

          razorpay_payment_id:
            response?.error?.data?.error
              ?.metadata?.payment_id,
        };

        checkPaymentStatus(responseObj);
      }
    );

    rzp1.open();
  };

  const checkPaymentStatus = (response) => {
    setStatusLoading(true);

    const formData = {
      razorpay_order_id:
        response?.razorpay_order_id,

      razorpay_payment_id:
        response?.razorpay_payment_id,

      razorpay_signature:
        response?.razorpay_signature,

      plan: response?.plan,
    };

    console.log(
      "RENEWAL VERIFY REQUEST:",
      formData
    );

    axios
      .post(
        "/apiV1/rzp/rzp-verify-gateway/",
        formData
      )
      .then((res) => {
        console.log(
          "RENEWAL VERIFY RESPONSE:",
          res.data
        );

        if (res?.data?.success === true) {
          message.success(
            "Payment completed successfully!"
          );

          onContinue?.({
            success: true,
            invoiceLink:
              res?.data?.invoice || null,
            response: res?.data,
          });

          onClose?.();
        } else {
          message.error(
            "Payment verification failed."
          );

          onContinue?.({
            success: false,
            invoiceLink: null,
            response: res?.data,
          });
        }
      })
      .catch((error) => {
        console.log(
          "RENEWAL VERIFY ERROR:",
          error
        );

        message.error(
          error?.response?.data?.message ||
            "Payment verification failed."
        );

        onContinue?.({
          success: false,
          invoiceLink: null,
        });
      })
      .finally(() => {
        setStatusLoading(false);
      });
  };

  

 const handleSaveCard = () => {
  if (
    !cardData.cardNumber ||
    !cardData.nameOnCard ||
    !cardData.expiry ||
    !cardData.cvv
  ) {
    message.error("Please fill all card details");
    return;
  }

  // Remove spaces from card number
  const cleanCardNumber = cardData.cardNumber.replace(/\s/g, "");

  // Get last 4 digits of the card
  const last4 = cleanCardNumber.slice(-4);

  // Save only last 4 digits for displaying the card
  setSavedCardLast4(last4);

  // Select card as payment method
  setPaymentMethod("card");

  // Close add card section
  setPaymentSetup(null);

  // Clear sensitive card details
  setCardData({
    cardNumber: "",
    nameOnCard: "",
    expiry: "",
    cvv: "",
  });

  message.success(`Card ending in ${last4} added successfully`);
};

  

 const handleSaveUpi = () => {
  if (!upiId.trim()) {
    message.warning("Please enter your UPI ID.");
    return;
  }

  const cleanUpiId = upiId.trim();

  // Save UPI ID for displaying the selected payment method
  setSavedUpiId(cleanUpiId);

  // Select UPI as payment method
  setPaymentMethod("upi");

  // Close UPI form
  setPaymentSetup(null);

  message.success("UPI added successfully.");
};

  const fetchUpgradePlans = async () => {
  setUpgradePlansLoading(true);

  try {
    const res = await axios.get("/apiV1/plan");

    console.log("UPGRADE PLANS API RESPONSE:", res?.data);

    const apiPlans = Array.isArray(res?.data)
      ? res.data
      : Array.isArray(res?.data?.data)
      ? res.data.data
      : [];

    const groupedPlans = {};

    apiPlans.forEach((plan) => {
      const rawPlanName = plan?.plan_name || "Unnamed Plan";

const planName = rawPlanName
  .replace(/\s+for\s+6\s+Month$/i, "")
  .replace(/\s+for\s+12\s+Month$/i, "")
  .trim();

      let planDetails = {};

      try {
        planDetails = plan?.plan_json
          ? JSON.parse(plan.plan_json)
          : {};
      } catch (error) {
        console.log(
          "PLAN JSON PARSE ERROR:",
          plan?.plan_name,
          error
        );
      }

      if (!groupedPlans[planName]) {
        groupedPlans[planName] = {
          name: planName,
          description: planDetails?.description || "",
        features: planDetails?.features?.length
  ? planDetails.features
  : (planDetails?.description || "")
      .split("|")
      .map((item) => item.trim())
      .filter(Boolean),
          prices: {},
          ids: {},
        };
      }

      const duration = Number(plan?.duration);

      if (duration === 6) {
        groupedPlans[planName].prices["6months"] =
          plan?.charge;

        groupedPlans[planName].ids["6months"] =
          plan?.id;
      }

      if (duration === 12) {
        groupedPlans[planName].prices["annual"] =
          plan?.charge;

        groupedPlans[planName].ids["annual"] =
          plan?.id;
      }

      // Fallback for plans where duration is missing/unexpected
      if (
        duration !== 6 &&
        duration !== 12
      ) {
        const cycle =
          duration < 12
            ? "6months"
            : "annual";

        if (!groupedPlans[planName].prices[cycle]) {
          groupedPlans[planName].prices[cycle] =
            plan?.charge;

          groupedPlans[planName].ids[cycle] =
            plan?.id;
        }
      }
    });

    const normalizedPlans = Object.values(groupedPlans);

    console.log(
      "NORMALIZED UPGRADE PLANS:",
      normalizedPlans
    );

    setUpgradePlans(normalizedPlans);
  } catch (error) {
    console.error(
      "ERROR FETCHING UPGRADE PLANS:",
      error
    );

    setUpgradePlans([]);
  } finally {
    setUpgradePlansLoading(false);
  }
};

  const handleUpgradePlan = (plan) => {
    setSelectedUpgradePlan(plan);

    console.log(
      "SELECTED UPGRADE PLAN:",
      plan
    );

    message.info(
      `${plan.name} selected. Backend integration will be added later.`
    );

    setUpgradePlanOpen(false);
  };

  const isProcessing =
    paymentLoading || statusLoading;

 

const getVisiblePlans = () => {
  return upgradePlans.map((plan) => {
    const selectedCycleId = plan?.ids?.[paymentCycle];
    const selectedCyclePrice = plan?.prices?.[paymentCycle];

    return {
      ...plan,
      cycle: paymentCycle,
      id: selectedCycleId,
      charge: selectedCyclePrice,
      key: `${plan.name}-${paymentCycle}`,
    };
  });
};
const getCurrentSubscriptionCycle = () => {
  const duration = String(subscription?.duration || "").toLowerCase();

  if (duration.includes("6")) {
    return "6months";
  }

  return "annual";
};


const scrollToCycle = (cycle) => {
  setPaymentCycle(cycle);
  setSelectedUpgradePlan(null);

  requestAnimationFrame(() => {
    const container = plansContainerRef.current;

    if (!container) return;

    container.scrollTo({
      left: 0,
      behavior: "smooth",
    });
  });
};

const handleOpenUpgradePlans = () => {
  // Selection starts empty. Current Plan is only the active subscription,
  // not a selected upgrade option.
  fetchUpgradePlans();
  setSelectedUpgradePlan(null);
  setPaymentCycle(getCurrentSubscriptionCycle());
  setUpgradePlanOpen(true);

  requestAnimationFrame(() => {
    const container = plansContainerRef.current;
    const cycle = getCurrentSubscriptionCycle();

    if (!container) return;

    const firstCard = container.querySelector(
      `[data-cycle="${cycle}"]`
    );

    if (firstCard) {
      container.scrollLeft = Math.max(firstCard.offsetLeft - 4, 0);
    }
  });
};

  return (
    <>
      <div className="renewal-checkout-page">
        <div className="renewal-checkout-header">

          <button
            type="button"
            className="renewal-back-button"
            onClick={onClose}
            disabled={isProcessing}
          >
            ← Back to dashboard
          </button>

          <h1>
            Renew your health plan
          </h1>

          <p>
            Review your plan, then complete payment
            to stay covered.
          </p>

        </div>

        <div className="renewal-checkout-container">
          <div className="renewal-checkout-left">
            <div className="renewal-card renewal-plan-section">

              <div className="renewal-plan-header">

                <div className="renewal-user-info">

                 <div className="renewal-avatar">
  {userName?.charAt(0) || "U"}
</div>

<div className="renewal-user-details">
 <h3>
  {userName || "Current User"}
</h3>

<p className="renewal-user-email">
  {userEmail || ""}
</p>
  

                    <div className="renewal-plan-meta">

                      <span>
                        {subscription?.plan_name ||
                          "Scale++ Plan"}
                      </span>

                      <span className="renewal-current-badge">
                        Current Plan
                      </span>

                    </div>

                    <p>
                      OPD, Queue Management,
                      EHR Integration,
                      Real time booking...
                    </p>

                  </div>

                </div>

                <button
                  type="button"
                  className="renewal-upgrade-button"
                  onClick={handleOpenUpgradePlans}
                >
                  Upgrade Plan
                </button>

              </div>

            </div>
            <div className="renewal-card renewal-payment-billing-card">
              <div className="renewal-payment-section">

                <h3 className="renewal-section-title">
                  Payment Information
                </h3>

                {!paymentSetup && (
                  <>
                    <div
                      className={`renewal-payment-option ${
                        paymentMethod === "card"
                          ? "renewal-payment-option--selected"
                          : ""
                      }`}
                      onClick={() =>
                        setPaymentMethod("card")
                      }
                    >

                      <div className="renewal-payment-left">

                        <div className="renewal-card-icon">
                          💳
                        </div>

                        <div className="renewal-card-details">

                          <strong>
                            {paymentMethod === "upi"
                              ? `UPI - ${savedUpiId || "----"}`
                              : `Visa ending in ${savedCardLast4 || "----"}`}
                          </strong>

                          <span>
                            Selected
                          </span>

                        </div>

                      </div>

                      <span className="renewal-selected-text">
                        Selected
                      </span>

                    </div>

                    <div className="renewal-payment-links">

                      <button
                        type="button"
                        onClick={() =>
                          setPaymentSetup("card")
                        }
                      >
                        Add new card
                      </button>

                      <span>or</span>

                      <button
                        type="button"
                        onClick={() =>
                          setPaymentSetup("upi")
                        }
                      >
                        Use UPI
                      </button>

                    </div>
                  </>
                )}
                {paymentSetup === "card" && (
                  <div className="renewal-inline-payment-box">

                    <div className="renewal-card-input-row">

                      <input
                        type="text"
                        name="cardNumber"
                        placeholder="Card number"
                        className="renewal-modal-input"
                        value={
                          cardData.cardNumber
                        }
                        onChange={
                          handleCardChange
                        }
                      />

                      <input
                        type="text"
                        name="nameOnCard"
                        placeholder="Name on card"
                        className="renewal-modal-input"
                        value={
                          cardData.nameOnCard
                        }
                        onChange={
                          handleCardChange
                        }
                      />

                    </div>

                    <div className="renewal-card-input-row">

                      <input
                        type="text"
                        name="expiry"
                        placeholder="Expiry"
                        className="renewal-modal-input"
                        value={
                          cardData.expiry
                        }
                        onChange={
                          handleCardChange
                        }
                      />

                      <input
                        type="password"
                        name="cvv"
                        placeholder="CVV"
                        className="renewal-modal-input"
                        value={
                          cardData.cvv
                        }
                        onChange={
                          handleCardChange
                        }
                      />

                    </div>

                    <div className="renewal-modal-actions">

                      <button
                        type="button"
                        className="renewal-modal-primary-button"
                        onClick={
                          handleSaveCard
                        }
                      >
                        Submit
                      </button>

                      <button
                        type="button"
                        className="renewal-modal-cancel-button"
                        onClick={() =>
                          setPaymentSetup(null)
                        }
                      >
                        Cancel
                      </button>

                    </div>

                  </div>
                )}
                {paymentSetup === "upi" && (
                  <div className="renewal-inline-payment-box">

                    <input
                      type="text"
                      placeholder="UPI ID"
                      className="renewal-modal-input renewal-upi-input"
                      value={upiId}
                      onChange={(event) =>
                        setUpiId(
                          event.target.value
                        )
                      }
                    />

                    <div className="renewal-modal-actions">

                      <button
                        type="button"
                        className="renewal-modal-primary-button"
                        onClick={
                          handleSaveUpi
                        }
                      >
                        Save & continue
                      </button>

                      <button
                        type="button"
                        className="renewal-modal-cancel-button"
                        onClick={() =>
                          setPaymentSetup(null)
                        }
                      >
                        Cancel
                      </button>

                    </div>

                  </div>
                )}

              </div>
<div className="renewal-billing-section">

                <h3 className="renewal-section-title">
                  Billing Information
                </h3>

                <div className="renewal-form">

                  <input
                    type="text"
                    name="full_name"
                    placeholder="Full name"
                    className="renewal-input"
                    value={
                      billingData.full_name
                    }
                    onChange={
                      handleBillingChange
                    }
                  />

                  <div className="renewal-country-wrapper">

                    <span className="renewal-country-label">
                      Country or region
                    </span>

                    <Select
                      value={
                        billingData.country
                      }
                      onChange={
                        handleCountryChange
                      }
                      options={
                        countryOptions
                      }
                      className="renewal-country-select"
                      popupClassName="renewal-country-dropdown"
                      suffixIcon={
                        <span className="renewal-country-arrow">
                          ▾
                        </span>
                      }
                      showSearch
                      optionFilterProp="label"
                    />

                  </div>

                  <input
                    type="text"
                    name="address"
                    placeholder="Address"
                    className="renewal-input"
                    value={
                      billingData.address
                    }
                    onChange={
                      handleBillingChange
                    }
                  />

                </div>

                <div className="renewal-terms">

                  <Checkbox
                    checked={
                      termsAccepted
                    }
                    onChange={(event) =>
                      setTermsAccepted(
                        event.target.checked
                      )
                    }
                    disabled={
                      isProcessing
                    }
                  />

                  <span>
                    I agree to the updated terms
                    of{" "}
                    <b>
                      {subscription?.plan_name ||
                        "Premium Care"}{" "}
                      plan.
                    </b>
                  </span>

                </div>

              </div>

            </div>

          </div>
          <div className="renewal-checkout-right">

            <div className="renewal-card renewal-order-summary">

              <h3 className="renewal-section-title">
                Order summary
              </h3>

              <div className="renewal-summary-row">

                <span>
                  {selectedUpgradePlan?.name ||
                    subscription?.plan_name ||
                    "Premium Care"}{" "}
                  (
                  {selectedUpgradePlan
                    ? selectedUpgradePlan.cycle === "6months"
                      ? 6
                      : 12
                    : subscription?.duration || 12}{" "}
                  months)
                </span>

                <strong>
                  {formatPrice(planPrice)}
                </strong>

              </div>

              <div className="renewal-summary-row">

                <span>
                  Taxes
                </span>

                <strong>
                  {formatPrice(tax)}
                </strong>

              </div>

              <div className="renewal-summary-divider" />

              <div className="renewal-summary-total">

                <span>
                  Total due
                </span>

                <strong>
                  {formatPrice(total)}
                </strong>

              </div>

              <button
                type="button"
                className="renewal-pay-button"
                disabled={
                  !termsAccepted ||
                  isProcessing
                }
                onClick={handlePay}
              >
                {isProcessing
                  ? "Processing..."
                  : `Pay ${formatPrice(total)}`}
              </button>

              <p className="renewal-payment-note">
                Save your payment method to
                continue.
              </p>

            </div>

          </div>

        </div>

      </div>
   <Modal
  open={upgradePlanOpen}
  onCancel={() => setUpgradePlanOpen(false)}
  footer={null}
  centered
  width={500}
  className="renewal-upgrade-modal"
  destroyOnClose
>
  <div className="renewal-upgrade-content">
    <div className="renewal-upgrade-header">
      <h2>Upgrade your plan</h2>

      <p>
        Upgrade, downgrade, or change your billing cycle. Ensure uninterrupted
        access for your clinic staff.
      </p>
    </div>
    <div className="renewal-billing-toggle">
        <div className="renewal-cycle-toggle">
          <button
            type="button"
            className={`renewal-cycle-button ${
              paymentCycle === "6months"
                ? "renewal-cycle-button--active"
                : ""
            }`}
            onClick={() => scrollToCycle("6months")}
          >
            6 Months
          </button>

          <button
            type="button"
            className={`renewal-cycle-button ${
              paymentCycle === "annual"
                ? "renewal-cycle-button--active"
                : ""
            }`}
            onClick={() => scrollToCycle("annual")}
          >
            Annual
          </button>
        </div>

        <span className="renewal-save-badge">
          SAVE 20% ON ANNUAL
        </span>
      </div>

      <div
        className="renewal-upgrade-plans"
        ref={plansContainerRef}
      >
        {getVisiblePlans().map((plan) => {
          const currentPlanName =
            subscription?.plan_name || "Scale++ Plan";

          const isCurrentPlan =
            paymentCycle === "annual" &&
            plan.name === currentPlanName;

          const isSelected =
            selectedUpgradePlan?.key === plan.key;

          return (
            <div
              key={plan.key}
              data-cycle={plan.cycle}
              className={`renewal-upgrade-plan-card ${
                isSelected
                  ? "renewal-upgrade-plan-card--selected"
                  : ""
              } ${
                isCurrentPlan
                  ? "renewal-upgrade-plan-card--current"
                  : ""
              }`}
              onClick={() => {
                if (!isCurrentPlan) {
                  setSelectedUpgradePlan(plan);
                }
              }}
            >
              {isCurrentPlan && (
                <div className="renewal-current-plan-label">
                  Current Plan
                </div>
              )}


              <h3>{plan.name}</h3>

              <p className="renewal-plan-description">
                {plan.description}
              </p>

              <div className="renewal-plan-price">
                ₹{plan.prices[plan.cycle]}
                <span>/-</span>
              </div>

              <div className="renewal-validity">
                Validity:{" "}
                {plan.cycle === "6months"
                  ? "6 Months"
                  : "12 Months"}
              </div>

              <div className="renewal-plan-divider" />

              <div className="renewal-plan-features">
                {plan.features.map((feature, index) => (
                  <div
                    className="renewal-plan-feature"
                    key={index}
                  >
                    <span>✓</span>
                    <p>{feature}</p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className={`renewal-plan-select-button ${
                  isCurrentPlan
                    ? "renewal-plan-select-button--current"
                    : isSelected
                    ? "renewal-plan-select-button--selected"
                    : ""
                }`}
                disabled={isCurrentPlan}
                onClick={(event) => {
                  event.stopPropagation();

                  if (!isCurrentPlan) {
                    setSelectedUpgradePlan(plan);
                  }
                }}
              >
                {isCurrentPlan
                  ? "Currently Active"
                  : isSelected
                  ? "Selected"
                  : "Select"}
              </button>
            </div>
          );
        })}
      </div>

  </div>
</Modal>
    </>
  );
};

export default RenewalCheckout;
