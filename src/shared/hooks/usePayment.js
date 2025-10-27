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




// import { useState } from "react";
// import axios from "axios";
// import { message } from "antd";

// const usePayment = (callbackFunc) => {
//   const [paymentLoading, setPaymentLoading] = useState(false);
//   const [statusLoading, setStatusLoading] = useState(false);
//   const [paymentDetails, setPaymentDetails] = useState(null);
//   const [currentStep, setCurrentStep] = useState(0);
//   // NEW: State to track the order ID of the current payment attempt
//   const [pendingOrderId, setPendingOrderId] = useState(null);

//   const onPay = (price) => {
//     setPaymentLoading(true);
//     const formData = {
//       amount: price,
//     };
//     axios
//       .post(`/apiV1/rzp/rzp-payment-gateway-wallet/`, formData)
//       .then((res) => {
//         const orderId = res.data?.order_id;
//         // SET the pending order ID when the order is successfully created
//         setPendingOrderId(orderId);
//         openRazorPay(orderId, price);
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
//       modal: {
//         // This function is called when the modal is closed without completing payment
//         ondismiss: function() {
//           // RESET the pending order ID since the user cancelled
//           setPendingOrderId(null);
//           setPaymentLoading(false);
//           message.info("Payment cancelled.");
//           // Refresh the wallet data to remove the pending transaction from the UI
//           if (callbackFunc) {
//             callbackFunc();
//           }
//         },
//         escape: true,
//         backdropclose: true,
//         handleback: true,
//         confirm_close: true,
//       },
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
//         // RESET the pending order ID after the verification process is complete
//         setPendingOrderId(null);
//       });
//   };

//   return {
//     onPay,
//     paymentLoading,
//     statusLoading,
//     paymentDetails,
//     currentStep,
//     // EXPORT the pendingOrderId so the dashboard component can use it
//     pendingOrderId,
//   };
// };

// export default usePayment;