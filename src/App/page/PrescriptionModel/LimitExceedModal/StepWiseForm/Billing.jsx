import { Button, Form, Input } from "antd";
import { useForm } from "antd/es/form/Form";
import React, { useEffect, useRef } from "react";

const Billing = ({
  totalPrice,
  onPay,
  paymentLoading,
  setStatusLoading,
  paymentButton,
}) => {
  const gst = Number((totalPrice * 0.18).toFixed(2));
  const [form] = useForm();

  const sanitizeText = (value) =>
    typeof value === "string" ? value.trim().replace(/\s+/g, " ") : value;

  return (
    <React.Fragment>
      <div className="row mt-3">
        <div className="col-md-7">
          <div className="th-plan-card">
            <div className="th-16 th-fw-600">Billing Details</div>
            <div className="mt-2">
              <Form
                form={form}
                id="billingForm"
                onFinish={(value) => {
                  const normalizedValues = {
                    ...value,
                    house_no: sanitizeText(value?.house_no),
                    area: sanitizeText(value?.area),
                    landmark: sanitizeText(value?.landmark),
                    town: sanitizeText(value?.town),
                    pincode: sanitizeText(value?.pincode),
                    state: sanitizeText(value?.state),
                  };

                  onPay(totalPrice + gst, normalizedValues);
                }}
                layout="vertical"
              >
                <div className="row">
                  <div className="col-md-12">
                    <Form.Item
                      name={"house_no"}
                      label={"House No. / Building / Apartment"}
                      rules={[
                        { required: true, whitespace: true, message: "This field is required." },
                        { min: 3, message: "Please enter at least 3 characters." },
                        { max: 120, message: "Maximum 120 characters allowed." },
                      ]}
                    >
                      <Input className="w-100" maxLength={120} />
                    </Form.Item>
                  </div>

                  <div className="col-md-12">
                    <Form.Item
                      name={"area"}
                      label={"Area / Colony / Street / Sector / Village"}
                      rules={[
                        { required: true, whitespace: true, message: "This field is required." },
                        { min: 3, message: "Please enter at least 3 characters." },
                        { max: 120, message: "Maximum 120 characters allowed." },
                      ]}
                    >
                      <Input className="w-100" maxLength={120} />
                    </Form.Item>
                  </div>

                  <div className="col-md-6">
                    <Form.Item
                      name={"landmark"}
                      label={"Landmark"}
                      rules={[{ max: 80, message: "Maximum 80 characters allowed." }]}
                    >
                      <Input className="w-100" maxLength={80} />
                    </Form.Item>
                  </div>

                  <div className="col-md-6">
                    <Form.Item
                      name={"town"}
                      label={"Town / City"}
                      rules={[
                        { required: true, whitespace: true, message: "This field is required." },
                        {
                          pattern: /^[A-Za-z][A-Za-z\s.'-]{1,59}$/,
                          message: "Please enter a valid city name.",
                        },
                      ]}
                    >
                      <Input className="w-100" maxLength={60} />
                    </Form.Item>
                  </div>

                  <div className="col-md-6">
                    <Form.Item
                      name={"pincode"}
                      label={"Pincode"}
                      rules={[
                        { required: true, whitespace: true, message: "This field is required." },
                        {
                          pattern: /^\d{6}$/,
                          message: "Please enter a valid 6-digit pincode.",
                        },
                      ]}
                    >
                      <Input
                        className="w-100"
                        maxLength={6}
                        inputMode="numeric"
                        onChange={(e) => {
                          const onlyDigits = e.target.value.replace(/\D/g, "");
                          form.setFieldsValue({ pincode: onlyDigits });
                        }}
                      />
                    </Form.Item>
                  </div>

                  <div className="col-md-6">
                    <Form.Item
                      name={"state"}
                      label={"State / Province / Region"}
                      rules={[
                        { required: true, whitespace: true, message: "This field is required." },
                        {
                          pattern: /^[A-Za-z][A-Za-z\s.'-]{1,59}$/,
                          message: "Please enter a valid state name.",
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
            <div className="th-16 th-fw-600">Summary</div>
            <hr className="m-0" />

            <div className="mt-3 d-flex justify-content-between align-items-center">
              <div>Sub-total</div>
              <div className="th-14 th-fw-600 pr-2">INR {totalPrice}/-</div>
            </div>

            <div className="mt-2 d-flex justify-content-between align-items-center">
              <div>Tax</div>
              <div className="th-14 th-fw-600 pr-2">INR {gst}/-</div>
            </div>

            <hr className="mt-2 mb-0" />

            <div className="mt-2 d-flex justify-content-between align-items-center">
              <div className="th-fw-600">Total Amount</div>
              <div className="th-14 th-fw-600 pr-2">INR {(totalPrice + gst).toFixed(2)}/-</div>
            </div>

            <div className="mt-3">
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
              <p className="text-center th-10 my-1">By proceeding, you agree to our Privacy Policy.</p>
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

  return <div onClick={onClick} className="th-rzp-btn w-100" ref={buttonContainerRef}></div>;
}
