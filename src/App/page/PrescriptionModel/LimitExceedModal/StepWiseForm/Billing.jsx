import { Button, Form, Input } from "antd";
import { useForm } from "antd/es/form/Form";
import React, { useEffect, useRef } from "react";

const formatCurrencyInr = (value) => {
  const amount = Number(value) || 0;
  return `₹ ${new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
};

const VALIDATION = {
  houseNo: /^(?=.*\d)[A-Za-z0-9][A-Za-z0-9\s,./#-]{1,79}$/,
  area: /^[A-Za-z0-9][A-Za-z0-9\s,./#-]{2,99}$/,
  city: /^[A-Za-z][A-Za-z\s.-]{1,59}$/,
  pincode: /^[1-9][0-9]{5}$/,
};

const INDIA_STATES_UT = new Set([
  "andhra pradesh",
  "arunachal pradesh",
  "assam",
  "bihar",
  "chhattisgarh",
  "goa",
  "gujarat",
  "haryana",
  "himachal pradesh",
  "jharkhand",
  "karnataka",
  "kerala",
  "madhya pradesh",
  "maharashtra",
  "manipur",
  "meghalaya",
  "mizoram",
  "nagaland",
  "odisha",
  "punjab",
  "rajasthan",
  "sikkim",
  "tamil nadu",
  "telangana",
  "tripura",
  "uttar pradesh",
  "uttarakhand",
  "west bengal",
  "andaman and nicobar islands",
  "chandigarh",
  "dadra and nagar haveli and daman and diu",
  "delhi",
  "jammu and kashmir",
  "ladakh",
  "lakshadweep",
  "puducherry",
]);

const Billing = ({
  totalPrice,
  onPay,
  paymentLoading,
  setStatusLoading,
  paymentButton,
}) => {
  let gst = Number((totalPrice * 0.18).toFixed(2));
  const [form] = useForm();
  return (
    <React.Fragment>
      <div className="row mt-3">
        <div className="col-md-7">
          <div className="th-plan-card">
            <div className="th-16  th-fw-600">Billing Details</div>
            <div className="mt-2">
              <Form
                form={form}
                id="billingForm"
                onFinish={(value) => {
                  onPay(totalPrice + gst, value);
                }}
                layout="vertical"
              >
                <div className="row">
                  <div className="col-md-12">
                    <Form.Item
                      name={"house_no"}
                      label={"House No. / Building / Apartment"}
                      rules={[
                        { required: true, message: "Please enter House No. / Building / Apartment" },
                        {
                          transform: (value) => value?.trim(),
                          pattern: VALIDATION.houseNo,
                          message:
                            "Enter a valid address (2-80 characters with at least one number; letters, numbers, spaces, and , . / # - only).",
                        },
                      ]}
                    >
                      <Input className="w-100" maxLength={80} />
                    </Form.Item>
                  </div>
                  <div className="col-md-12">
                    <Form.Item
                      name={"area"}
                      label={"Area / Colony / Street / Sector / Village"}
                      rules={[
                        { required: true, message: "Please enter Area / Colony / Street / Sector / Village" },
                        {
                          transform: (value) => value?.trim(),
                          pattern: VALIDATION.area,
                          message:
                            "Enter a valid area (3-100 characters; letters, numbers, spaces, and , . / # - only).",
                        },
                      ]}
                    >
                      <Input className="w-100" maxLength={100} />
                    </Form.Item>
                  </div>
                  <div className="col-md-6">
                    <Form.Item name={"landmark"} label={"Landmark"}>
                      <Input className="w-100" />
                    </Form.Item>
                  </div>
                  <div className="col-md-6">
                    <Form.Item
                      name={"town"}
                      label={"Town / City"}
                      rules={[
                        { required: true, message: "Please enter Town / City" },
                        {
                          transform: (value) => value?.trim(),
                          pattern: VALIDATION.city,
                          message:
                            "Enter a valid city name (2-60 characters; letters, spaces, dot, and hyphen only).",
                        },
                      ]}
                    >
                      <Input className="w-100" maxLength={60} />
                    </Form.Item>
                  </div>
                  <div className="col-md-6">
                    <Form.Item
                      name={"pincode"}
                      label={"PIN Code"}
                      rules={[
                        { required: true, message: "Please enter PIN Code" },
                        {
                          transform: (value) => value?.trim(),
                          pattern: VALIDATION.pincode,
                          message: "PIN Code must be exactly 6 digits and cannot start with 0.",
                        },
                      ]}
                    >
                      <Input className="w-100" maxLength={6} inputMode="numeric" />
                    </Form.Item>
                  </div>
                  <div className="col-md-6">
                    <Form.Item
                      name={"state"}
                      label={"State / Province / Region"}
                      rules={[
                        { required: true, message: "Please enter State / Province / Region" },
                        {
                          transform: (value) => value?.trim(),
                          validator: (_, value) => {
                            if (!value) return Promise.resolve();
                            if (!/^[A-Za-z\s.-]{2,60}$/.test(value)) {
                              return Promise.reject(
                                new Error(
                                  "Enter a valid state name (2-60 characters; letters, spaces, dot, and hyphen only)."
                                )
                              );
                            }
                            if (!INDIA_STATES_UT.has(value.trim().toLowerCase())) {
                              return Promise.reject(
                                new Error("Please enter a valid Indian state or union territory.")
                              );
                            }
                            return Promise.resolve();
                          },
                        },
                      ]}
                    >
                      <Input className="w-100" maxLength={60} />
                    </Form.Item>
                  </div>
                </div>
              </Form>
            </div>
          </div>
        </div>
        <div className="col-md-5">
          <div className="th-plan-card">
            <div className="th-16  th-fw-600">Summary</div>
            <hr className="m-0" />
            <div className="mt-3 d-flex justify-content-between align-items-center">
              <div className="">Subtotal</div>
              <div className="th-14 th-fw-600 pr-2 text-end" style={{ minWidth: "130px" }}>
                {formatCurrencyInr(totalPrice)}
              </div>
            </div>
            <div className="mt-2 d-flex justify-content-between align-items-center">
              <div className="">
                <div className="">Tax</div>
              </div>
              <div className="th-14 th-fw-600 pr-2 text-end" style={{ minWidth: "130px" }}>
                {formatCurrencyInr(gst)}
              </div>
            </div>
            <hr className="mt-2 mb-0" />
            <div className="mt-2 d-flex justify-content-between align-items-center">
              <div className="th-fw-600">Total Amount</div>
              <div className="th-14 th-fw-600 pr-2 text-end" style={{ minWidth: "130px" }}>
                {formatCurrencyInr(totalPrice + gst)}
              </div>
            </div>
            <div className="mt-3 ">
              {paymentButton ? (
                <PaymentButton
                  onClick={() => {
                    setStatusLoading(true);
                  }}
                  paymentButton={paymentButton}
                />
              ) : (
                <Button
                  htmlType="submit"
                  form="billingForm"
                  type="primary"
                  className="w-100"
                  loading={paymentLoading}
                >
                  Proceed
                </Button>
              )}
              <p className="text-center th-10 my-1">
                By proceeding, you agree to our Privacy Policy.
              </p>
            </div>
          </div>
        </div>
      </div>
    </React.Fragment>
  );
};

export default Billing;

function PaymentButton({ paymentButton, onClick }) {
  const buttonContainerRef = useRef(null);

  useEffect(() => {
    if (buttonContainerRef.current && paymentButton) {
      buttonContainerRef.current.appendChild(paymentButton);
    }
  }, [paymentButton]);

  return (
    <div
      onClick={onClick}
      className="th-rzp-btn w-100"
      style={{}}
      ref={buttonContainerRef}
    ></div>
  );
}
