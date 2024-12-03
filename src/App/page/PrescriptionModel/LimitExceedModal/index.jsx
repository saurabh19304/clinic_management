import Modal from "antd/es/modal/Modal";
import React, { useState } from "react";
import MyDesktop from "../../../component/UtilComponents/MyDesktop";
import ExceedImage from "../../../assest/images/limit_exceed_img.png";
import "./index.css";
import { Button } from "antd";
import StepWiseForm from "./StepWiseForm";
const subsrciptionPoints = [
  "Register and get Six-month subscription at ₹4999*, subscribe now and start getting unlimited patients.",
  "You pay a total of ₹4999 (₹4999 for the first month and ₹0 for the second, third, fourth, fifth and sixth months respectively) for the first six months of subscription.",
  "This offer is limited to practicing on Welldone Health.",
  "This offer is for India-based Doctors who register for the first time with Welldone Health.",
  "Register to practice at Welldone Health for the first time and complete your registration between June 1, 2024 and December 31, 2024.",
];
const LimitExceedModal = ({ open, onClose }) => {
  const [stepWiseForm, setStepWiseForm] = useState(false);
  return (
    <React.Fragment>
      <Modal
        open={open}
        onCancel={onClose}
        title={null}
        footer={null}
        width={window.innerWidth > 900 ? 900 : window.innerWidth - 10}
      >
        <div className="th-hidden-scrollbar">
          {stepWiseForm ? (
            <StepWiseForm
              onClose={() => {
                onClose();
                localStorage.removeItem("subscriptionPaymentStatus");
                localStorage.removeItem("react_subscriptionPaymentStatus");
              }}
            />
          ) : (
            <div className="">
              <h5 className="text-danger th-fw-600">
                Your daily limit of new cases have exceeded!
              </h5>
              <div className="row mt-3">
                <div className="col-md-6">
                  <div className="mt-2">
                    <div className="th-primary th-16 th-fw-600">
                      Subscribe now and start getting unlimited patients.
                    </div>
                    <div className="mt-2">
                      <ul className="text-justify th-bullet th-primary th-fw-500">
                        {subsrciptionPoints?.map((each) => (
                          <li key={each} className="mb-2">
                            {each}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="mt-2">
                      <Button
                        onClick={() => {
                          setStepWiseForm(true);
                        }}
                        className="w-100 th-br-20"
                        type="primary"
                      >
                        Buy Subscription and validate your profile
                      </Button>
                      <p className="text-center th-12">
                        Limited period offer. *Terms and conditions apply
                      </p>
                    </div>
                  </div>
                </div>
                <MyDesktop>
                  <div className="col-md-6">
                    <img src={ExceedImage} className="w-100" />
                  </div>
                </MyDesktop>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </React.Fragment>
  );
};

export default LimitExceedModal;
