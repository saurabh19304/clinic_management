import { useState } from "react";
import axios from "axios";
import { message } from "antd";
import { loadRazorpay } from "../../App/utils/loadRazorpay";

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
        setPaymentLoading(false);
        message.error("Failed to initiate payment. Please try again.");
      });
  };


  const openRazorPay = async (orderId, price) => {
    const Razorpay = await loadRazorpay();
    if (!Razorpay) {
      setPaymentLoading(false);
      message.error("Payment SDK could not be loaded. Please check your internet connection.");
      return;
    }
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
      modal: {
        ondismiss: function() {
          setPaymentLoading(false);
          message.info("Payment cancelled.");
        },
        escape: true,
        backdropclose: true,
      },
      retry: false,
      theme: {
        color: "#42BAF8",
      },
    };

    const rzp1 = new Razorpay(options);

    rzp1.on("payment.failed", function (response) {
      const responseObj = {
        razorpay_order_id: response.error.data.error.metadata.order_id,
        razorpay_payment_id: response.error.data.error.metadata.payment_id,
      };
      checkPaymentStatus(responseObj);
    });
    rzp1.open();
  };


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

//   const [pendingOrderId, setPendingOrderId] = useState(null);

//   const onPay = (price) => {
//     setPaymentLoading(true);
//     const formData = {
//       amount: price,
//     };



//         const orderId = res.data?.order_id;

//         setPendingOrderId(orderId);
//         openRazorPay(orderId, price);
//       })

//         console.error({ err });
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })

//         setPaymentLoading(false);
//       });
//   };


//   const openRazorPay = (orderId, price) => {
//     const RZP_KEY = process.env.RZP_KEY;

//     const options = {
//       key: RZP_KEY,
//       amount: price,
//       currency: "INR",
//       name: "Welldone Health",
//       description: "Wallet Recharge",
//       image:

//       order_id: orderId,
//       handler: function (response) {
//         checkPaymentStatus({ ...response });
//       },
//       retry: false,
//       theme: {
//         color: "#42BAF8",
//       },
//       modal: {

//         ondismiss: function() {

//           setPendingOrderId(null);
//           setPaymentLoading(false);
//           message.info("Payment cancelled.");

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


//   const checkPaymentStatus = (response) => {
//     setStatusLoading(true);
//     const formData = {
//       razorpay_order_id: response?.razorpay_order_id,
//       razorpay_payment_id: response?.razorpay_payment_id,
//       razorpay_signature: response?.razorpay_signature,
//     };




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

//         message.error("Payment failed!");
//         setPaymentDetails({
//           success: false,
//           invoiceLink: null,
//         });
//         setCurrentStep((prev) => prev + 1);
//       })

//         setStatusLoading(false);

//         setPendingOrderId(null);
//       });
//   };

//   return {







//   };
// };

// export default usePayment;