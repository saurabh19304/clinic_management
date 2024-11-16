import { Button, Result, message } from "antd";
import Typography from "antd/es/typography/Typography";
import React, { useEffect, useState } from "react";
import MiniOnboardingModal from "../../component/Dashboard/MiniOnboardingModal";
import { useAuth } from "../../../context/auth-context";
import axios from "axios";

const DoctorOnly = () => {
  const [loading, setLoading] = useState(false);
  const [registerModal, setRegisterModal] = useState(false);
  const [branchDetails, setBranchDetails] = useState();
  const authData = useAuth();
  const { refetchCurrentUser, currUser } = authData;

  useEffect(() => {
    fetchBranchDetails();
  }, []);

  const fetchBranchDetails = () => {
    axios
      .get(`/apiV1/user-branch/`)
      .then((res) => {
        setBranchDetails(
          res?.data?.filter((e) => e?.id === currUser?.current_branch?.id)[0] ??
            null
        );
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      });
  };

  const changeToDoctor = () => {
    setLoading(true);
    axios
      .put(`/apiV1/team/${branchDetails?.roles?.team}/`, {
        roles: 7,
      })
      .then((res) => {
        refetchCurrentUser();
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  console.log({ currUser });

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
                if (currUser?.master_data) {
                  changeToDoctor();
                } else {
                  setRegisterModal(true);
                }
              }}
              type="primary"
              key="console"
              loading={loading}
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
