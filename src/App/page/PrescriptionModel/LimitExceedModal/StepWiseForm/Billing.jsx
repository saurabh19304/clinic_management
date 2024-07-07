import { Button, Form, Input } from "antd";
import React from "react";

const Billing = ({ totalPrice, onPay }) => {
  return (
    <React.Fragment>
      <div className="row mt-3">
        <div className="col-md-7">
          <div className="th-plan-card">
            <div className="th-16  th-fw-600">Billing Details</div>
            <div className="mt-2">
              <Form layout="vertical">
                <div className="row">
                  <div className="col-md-12">
                    <Form.Item
                      name={"house_no"}
                      label={"House No/ building/ apartment"}
                      required
                    >
                      <Input className="w-100" />
                    </Form.Item>
                  </div>
                  <div className="col-md-12">
                    <Form.Item
                      name={"area"}
                      label={"Area/ Colony/ Street/ Sector/ Village"}
                      required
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
                    <Form.Item name={"town"} label={"Town/City"} required>
                      <Input className="w-100" />
                    </Form.Item>
                  </div>
                  <div className="col-md-6">
                    <Form.Item name={"pincode"} label={"Pincode"} required>
                      <Input className="w-100" />
                    </Form.Item>
                  </div>
                  <div className="col-md-6">
                    <Form.Item
                      name={"state"}
                      label={"State / province /region"}
                      required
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
              <div className="">Sub-Total</div>
              <div className="th-14 th-fw-600 pr-2">₹ {totalPrice}/-</div>
            </div>
            <div className="mt-2 d-flex justify-content-between align-items-center">
              <div className="">
                <div className="">Tax</div>
              </div>
              <div className="th-14 th-fw-600 pr-2">₹ 179.20/-</div>
            </div>
            <hr className="mt-2 mb-0" />
            <div className="mt-2 d-flex justify-content-between align-items-center">
              <div className="th-fw-600">Total Amount</div>
              <div className="th-14 th-fw-600 pr-2">
                ₹ {totalPrice + 179.2}
                /-
              </div>
            </div>
            <div className="mt-3 ">
              <Button onClick={onPay} type="primary" className="w-100">
                Proceed
              </Button>
              <p className="text-center th-10 my-1">
                by proceeding you agree to our Privacy policy.
              </p>
            </div>
          </div>
        </div>
      </div>
    </React.Fragment>
  );
};

export default Billing;
