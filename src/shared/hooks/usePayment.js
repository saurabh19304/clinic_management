import { useState } from "react";
import axios from "axios";
import { message } from "antd";

const usePayment = (callbackFunc) => {
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);

  const onPay = (price) => {
    setPaymentLoading(true);
    const formData = {
      amount: price,
    };
    axios
      .post(`/apiV1/rzp/rzp-payment-gateway-wallet/`, formData)
      .then((res) => {
        openRazorPay(res.data?.order_id, price);
      })
      .catch((err) => {
        console.error({ err });
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setPaymentLoading(false);
      });
  };

  // Opens Razorpay checkout modal using the order details returned from your backend.
  const openRazorPay = (orderId, price) => {
    const RZP_KEY = process.env.RZP_KEY;

    const options = {
      key: RZP_KEY,
      amount: price,
      currency: "INR",
      name: "Welldone Health",
      description: "Wallet Recharge",
      image:
        "https://clinic.welldonehealth.in/static/media/favIcon.212454f12da9c0677c76.png",
      order_id: orderId,
      handler: function (response) {
        checkPaymentStatus({ ...response });
      },
      retry: false,
      theme: {
        color: "#42BAF8",
      },
    };

    const rzp1 = new window.Razorpay(options);

    rzp1.on("payment.failed", function (response) {
      const responseObj = {
        razorpay_order_id: response.error.data.error.metadata.order_id,
        razorpay_payment_id: response.error.data.error.metadata.payment_id,
      };
      checkPaymentStatus(responseObj);
    });
    rzp1.open();
  };

  // Verifies the payment on your backend and updates the state accordingly.
  const checkPaymentStatus = (response) => {
    setStatusLoading(true);
    const formData = {
      razorpay_order_id: response?.razorpay_order_id,
      razorpay_payment_id: response?.razorpay_payment_id,
      razorpay_signature: response?.razorpay_signature,
    };

    axios
      .post(`/apiV1/rzp/rzp-verify-gateway-wallet/`, formData)
      .then((res) => {
        if (res.data?.success === true) {
          message.success(res.data?.message);
          setPaymentDetails({
            success: true,
            invoiceLink: res.data?.invoice,
          });
          if (callbackFunc) {
            callbackFunc();
          }
        } else {
          message.error("Payment verification failed!");
          setPaymentDetails({
            success: false,
            invoiceLink: null,
          });
        }
        setCurrentStep((prev) => prev + 1);
      })
      .catch(() => {
        message.error("Payment failed!");
        setPaymentDetails({
          success: false,
          invoiceLink: null,
        });
        setCurrentStep((prev) => prev + 1);
      })
      .finally(() => {
        setStatusLoading(false);
      });
  };

  return {
    onPay,
    paymentLoading,
    statusLoading,
    paymentDetails,
    currentStep,
  };
};

export default usePayment;



// import { useState, useEffect } from "react";
// import axios from "axios";
// import { message } from "antd";

// const usePayment = (callbackFunc) => {
//   const [paymentLoading, setPaymentLoading] = useState(false);
//   const [statusLoading, setStatusLoading] = useState(false);
//   const [paymentDetails, setPaymentDetails] = useState(null);
//   const [currentStep, setCurrentStep] = useState(0);
//   const [userContact, setUserContact] = useState(null);
//   const [userLoading, setUserLoading] = useState(false);

//   // Fetch user data on component mount
//   useEffect(() => {
//     fetchUserData();
//   }, []);

//   const fetchUserData = () => {
//     setUserLoading(true);
//     axios
//       .get(`https://apidemo.welldonehealth.in/apiV1/current-user/`)
//       .then((res) => {
//         const contact = res.data?.contact || res.data?.master_data?.contact;
//         if (contact) {
//           setUserContact(contact.toString());
//         }
//       })
//       .catch((err) => {
//         console.error("Failed to fetch user data:", err);
//         message.error("Failed to load user information");
//       })
//       .finally(() => {
//         setUserLoading(false);
//       });
//   };

//   const onPay = (price) => {
//     setPaymentLoading(true);
//     const formData = {
//       amount: price,
//     };
//     axios
//       .post(`/apiV1/rzp/rzp-payment-gateway-wallet/`, formData)
//       .then((res) => {
//         openRazorPay(res.data?.order_id, price);
//       })
//       .catch((err) => {
//         console.error({ err });
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setPaymentLoading(false);
//       });
//   };

//   // Opens Razorpay checkout modal using the order details returned from your backend.
//   const openRazorPay = (orderId, price) => {
//     const RZP_KEY = process.env.RZP_KEY;

//     const options = {
//       key: RZP_KEY,
//       amount: price,
//       currency: "INR",
//       name: "Welldone Health",
//       description: "Wallet Recharge",
//       image:
//         "https://clinic.welldonehealth.in/static/media/favIcon.212454f12da9c0677c76.png",
//       order_id: orderId,
//       handler: function (response) {
//         checkPaymentStatus({ ...response });
//       },
//       retry: false,
//       theme: {
//         color: "#42BAF8",
//       },
//       // Add prefill data if user contact is available
//       ...(userContact && {
//         prefill: {
//           contact: userContact,
//         },
//       }),
//     };

//     const rzp1 = new window.Razorpay(options);

//     rzp1.on("payment.failed", function (response) {
//       const responseObj = {
//         razorpay_order_id: response.error.data.error.metadata.order_id,
//         razorpay_payment_id: response.error.data.error.metadata.payment_id,
//       };
//       checkPaymentStatus(responseObj);
//     });
//     rzp1.open();
//   };

//   // Verifies the payment on your backend and updates the state accordingly.
//   const checkPaymentStatus = (response) => {
//     setStatusLoading(true);
//     const formData = {
//       razorpay_order_id: response?.razorpay_order_id,
//       razorpay_payment_id: response?.razorpay_payment_id,
//       razorpay_signature: response?.razorpay_signature,
//     };

//     axios
//       .post(`/apiV1/rzp/rzp-verify-gateway-wallet/`, formData)
//       .then((res) => {
//         if (res.data?.success === true) {
//           message.success(res.data?.message);
//           setPaymentDetails({
//             success: true,
//             invoiceLink: res.data?.invoice,
//           });
//           if (callbackFunc) {
//             callbackFunc();
//           }
//         } else {
//           message.error("Payment verification failed!");
//           setPaymentDetails({
//             success: false,
//             invoiceLink: null,
//           });
//         }
//         setCurrentStep((prev) => prev + 1);
//       })
//       .catch(() => {
//         message.error("Payment failed!");
//         setPaymentDetails({
//           success: false,
//           invoiceLink: null,
//         });
//         setCurrentStep((prev) => prev + 1);
//       })
//       .finally(() => {
//         setStatusLoading(false);
//       });
//   };

//   return {
//     onPay,
//     paymentLoading,
//     statusLoading,
//     paymentDetails,
//     currentStep,
//     userContact,
//     userLoading,
//     refetchUserData: fetchUserData, // Optional: in case you want to refetch manually
//   };
// };

// export default usePayment;