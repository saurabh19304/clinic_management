import { Button, Form, Input } from "antd";
import { useForm } from "antd/es/form/Form";
import React, { useEffect, useRef } from "react";

const formatCurrencyInr = (value) => {
  const amount = Number(value) || 0;
  return `Rs ${new Intl.NumberFormat("en-IN").format(amount)}`;
};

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
                        { required: true, message: "This field is required!" },
                      ]}
                    >
                      <Input className="w-100" />
                    </Form.Item>
                  </div>
                  <div className="col-md-12">
                    <Form.Item
                      name={"area"}
                      label={"Area / Colony / Street / Sector / Village"}
                      rules={[
                        { required: true, message: "This field is required!" },
                      ]}
                    >
                      <Input className="w-100" />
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
                        { required: true, message: "This field is required!" },
                      ]}
                    >
                      <Input className="w-100" />
                    </Form.Item>
                  </div>
                  <div className="col-md-6">
                    <Form.Item
                      name={"pincode"}
                      label={"PIN Code"}
                      rules={[
                        { required: true, message: "This field is required!" },
                      ]}
                    >
                      <Input className="w-100" />
                    </Form.Item>
                  </div>
                  <div className="col-md-6">
                    <Form.Item
                      name={"state"}
                      label={"State / Province / Region"}
                      rules={[
                        { required: true, message: "This field is required!" },
                      ]}
                    >
                      <Input className="w-100" />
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
              <div className="th-14 th-fw-600 pr-2">
                {`${formatCurrencyInr(totalPrice)}/-`}
              </div>
            </div>
            <div className="mt-2 d-flex justify-content-between align-items-center">
              <div className="">
                <div className="">Tax</div>
              </div>
              <div className="th-14 th-fw-600 pr-2">{`${formatCurrencyInr(gst)}/-`}</div>
            </div>
            <hr className="mt-2 mb-0" />
            <div className="mt-2 d-flex justify-content-between align-items-center">
              <div className="th-fw-600">Total Amount</div>
              <div className="th-14 th-fw-600 pr-2">
                {`${formatCurrencyInr((totalPrice + gst).toFixed(2))}/-`}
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
