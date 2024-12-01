import { Button, Modal } from "antd";
import React from "react";
import Image from "../../../assest/images/prescription/prescriptionBackImage.png";
const PostPrescriptionGenerationModal = ({
  open,
  handleNavigatePostCompletion,
}) => {
  return (
    <Modal
      open={open}
      title={null}
      footer={null}
      closable={false}
      closeIcon={null}
      style={{ maxWidth: "400px" }}
    >
      <div
        className="d-flex justify-content-center align-items-center flex-column"
        style={{ gap: 5 }}
      >
        <img src={Image} height={200} />
        <h6 className="text-center">
          You have successfully created a prescription
        </h6>
        <p className="text-center">
          The prescription is sent to the patient via SMS/WhatsApp and is also
          made available on the Welldone Health app.
        </p>
        <div className="d-flex justify-content-between w-100 mt-3">
          <Button
            onClick={() => {
              handleNavigatePostCompletion(false);
            }}
            type="text"
            className="th-primary th-fw-600"
          >
            Back to this
          </Button>
          <Button
            type="primary"
            className=""
            onClick={() => {
              handleNavigatePostCompletion(true);
            }}
          >
            Next Patient
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default PostPrescriptionGenerationModal;
