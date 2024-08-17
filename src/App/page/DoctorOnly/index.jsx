import { Button, Result } from "antd";
import Typography from "antd/es/typography/Typography";
import React, { useState } from "react";
import MiniOnboardingModal from "../../component/Dashboard/MiniOnboardingModal";
import { useAuth } from "../../../context/auth-context";

const DoctorOnly = () => {
  const [registerModal, setRegisterModal] = useState(false);
  const authData = useAuth();
  const { refetchCurrentUser } = authData;
  return (
    <div className="h-100 d-flex justify-content-center align-items-center">
      <Result
        status="warning"
        title="This page is for Register Doctors/ Register Medical Practitioner (RMP) only"
        subTitle={
          <>
            <Typography className="th-grey">
              You are only registered as an owner, so you cannot get permission
              to operate the patient profile and patients medical records.
            </Typography>
            <Typography className="th-grey">
              If you are a doctor then register by going to click below button
              and complete process the registration
            </Typography>
            <Typography className="th-grey">
              <b>Required document for registration -</b> <br /> 1. Photo with
              wearing an apron and stethoscope, 2. Proof of registration from
              council, 3. Proof of Qualification
            </Typography>
          </>
        }
        extra={
          <>
            <Button
              onClick={() => {
                setRegisterModal(true);
              }}
              type="primary"
              key="console"
            >
              Start Registration
            </Button>
          </>
        }
      />
      <MiniOnboardingModal
        ONBOARDING_NOT_COMPLETE={registerModal}
        onClose={() => setRegisterModal(false)}
        onlyDoctor
        callBackFunction={() => {
          refetchCurrentUser();
        }}
      />
    </div>
  );
};

export default DoctorOnly;
