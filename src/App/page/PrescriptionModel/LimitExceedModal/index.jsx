import Modal from "antd/es/modal/Modal";
import React, { useState } from "react";
import MyDesktop from "../../../component/UtilComponents/MyDesktop";
import ExceedImage from "../../../assest/images/limit_exceed_img.png";
import "./index.css";
import { Button } from "antd";
import StepWiseForm from "./StepWiseForm";

const subscriptionPoints = [
  "Register and get a six-month subscription at INR 4,999*.",
  "This offer is limited to practicing on Welldone Health.",
  "This offer is for India-based doctors who register for the first time with Welldone Health.",
  "Register to practice on Welldone Health for the first time and complete your registration between January 1, 2025 and May 31, 2025.",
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
        className="limit-exceed-modal"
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
            <div className="limit-exceed-content">
              <h5 className="text-danger th-fw-600">
                Your daily limit of new cases has been exceeded!
              </h5>
              <div className="row mt-3">
                <div className="col-md-6">
                  <div className="mt-2">
                    <div className="th-primary th-16 th-fw-600 offer-heading">
                      Subscribe now for unlimited patients.
                    </div>
                    <div className="mt-2">
                      <ul className="th-bullet th-primary th-fw-500 subscription-list">
                        {subscriptionPoints?.map((each) => (
                          <li key={each} className="mb-2">
                            {each}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="mt-2 offer-cta">
                      <Button
                        onClick={() => {
                          setStepWiseForm(true);
                        }}
                        className="w-100 th-br-20"
                        type="primary"
                      >
                        Buy subscription to verify your profile
                      </Button>
                      <p className="text-center th-12 offer-terms">
                        Limited period offer. *Terms and conditions apply
                      </p>
                    </div>
                  </div>
                </div>
                <MyDesktop>
                  <div className="col-md-6">
                    <img
                      src={ExceedImage}
                      className="w-100"
                      alt="Subscription offer"
                    />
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
