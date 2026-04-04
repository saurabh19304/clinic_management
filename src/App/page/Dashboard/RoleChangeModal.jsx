import React, { useEffect, useMemo, useState } from "react";
import { Alert, Button, Input, Modal, Radio, Select, Space, Steps, Tag, Typography } from "antd";
import {
  EditOutlined,
  LoginOutlined,
  MenuOutlined,
  ProfileOutlined,
} from "@ant-design/icons";
import {
  getHealthcareProfessionals,
  setCurrentManagerSession,
  updateHealthcareProfessional,
  nhprRoleChange,
  nhprIdentityInitiate,
  nhprIdentityVerifyOtp,
} from "./nhprWorkflowStore";

const { Text, Title } = Typography;

const COMBINED_ROLE = "Healthcare Professional and Facility Manager";
const CASE_ONE_ROLE = "I am a Healthcare Professional";
const CASE_TWO_ROLE = "I am a Facility manager/Administrator";
const COMBINED_ROLE_LABEL = "I am a Healthcare Professional and Facility Manager";

const CASE_TWO_CATEGORY_OPTIONS = [
  { label: "Clinic", value: "Clinic" },
  { label: "Hospital", value: "Hospital" },
  { label: "Diagnostic Centre", value: "Diagnostic Centre" },
];

const CASE_TWO_SUBCATEGORY_OPTIONS = {
  Clinic: [
    { label: "General Clinic", value: "General Clinic" },
    { label: "Speciality Clinic", value: "Speciality Clinic" },
  ],
  Hospital: [
    { label: "Multi-speciality", value: "Multi-speciality" },
    { label: "Day Care", value: "Day Care" },
  ],
  "Diagnostic Centre": [
    { label: "Pathology", value: "Pathology" },
    { label: "Radiology", value: "Radiology" },
  ],
};

const getRoleChangeCase = (roleType) => {
  if (roleType === "Healthcare Professional") {
    return "case-1";
  }

  if (roleType === "Facility Manager / Administration") {
    return "case-2";
  }

  return "combined";
};

const buildManualContent = (roleChangeCase) => {
  if (roleChangeCase === "case-1") {
    return {
      alertTitle:
        "CASE 1: Healthcare Professional to Healthcare Professional and Facility Manager",
      alertDescription:
        "Move from Role 1 to Role 3, then start facility registration from the Health Facility Registry menu.",
      steps: [
        { title: "Login/Register" },
        { title: "OTP Verify" },
        { title: "HPR Profile" },
        { title: "Change Role" },
        { title: "Completed" },
      ],
      loginItems: [
        "Step 1: Open the website nhpr.abdm.gov.in and click on Login/Register.",
        "Step 2: Login via HPID and password or Mobile number and OTP.",
      ],
      otpItems: [
        "Step 3: Enter the OTP received on your mobile number.",
        "Step 4: Click on Login.",
      ],
      profileItems: [
        "Step 5: This is the HPR profile. To edit the role, click on the pen icon.",
        `Step 6: Here the role selected is "${CASE_ONE_ROLE}".`,
      ],
      roleItems: [
        `Step 7: Select the role as "${COMBINED_ROLE_LABEL}".`,
        "Step 8: Now the role has changed. Open the three lines at the left side and select Health Facility Registry from the drop down.",
        "Step 9: Start filling the facility details to register a new facility.",
      ],
      successMessage:
        "Role changed successfully. You can now open Health Facility Registry from the left menu and start facility registration.",
      completionDescription:
        "The user now has combined access and may register a facility from Health Facility Registry.",
    };
  }

  if (roleChangeCase === "case-2") {
    return {
      alertTitle:
        "CASE 2: Facility Manager / Administrator to Healthcare Professional and Facility Manager",
      alertDescription:
        "Move from Role 2 to Role 3, then begin healthcare professional registration.",
      steps: [
        { title: "Login/Register" },
        { title: "OTP Verify" },
        { title: "HFR Profile" },
        { title: "Edit Role" },
        { title: "Completed" },
      ],
      loginItems: [
        "Step 1: Open the website nhpr.abdm.gov.in and click on Login/Register.",
        "Step 2: Login via HPID and password or Mobile number and OTP.",
      ],
      otpItems: [
        "Step 3: Enter the OTP received on your mobile number.",
        "Step 4: This is the HFR profile.",
      ],
      profileItems: [
        "Step 5: Click on the three lines at the left corner.",
        "Step 6: Select Profile and click on Edit Profile to change the role.",
        `Step 7: Here the initial role selected is "${CASE_TWO_ROLE}".`,
      ],
      roleItems: [
        `Step 8: Change the role to "${COMBINED_ROLE_LABEL}".`,
        "Step 9: Select the category and sub category and then click on submit button.",
        "Step 10: Now the role has changed and you may start registering yourself as a healthcare professional.",
      ],
      successMessage:
        "Role changed successfully. You can now proceed with healthcare professional registration as a combined role user.",
      completionDescription:
        "The user now has combined access and may continue healthcare professional registration.",
    };
  }

  return {
    alertTitle: "Combined Role Active",
    alertDescription: "This user already has the combined role.",
    steps: [{ title: "Role Status" }, { title: "Completed" }],
    loginItems: [],
    otpItems: [],
    profileItems: [],
    roleItems: [],
    successMessage: "",
    completionDescription: "The user is already mapped to the combined role.",
  };
};

const renderBulletItems = (items) => (
  <div className="abd-role-change__bullet-list">
    {items.map((item) => (
      <Text key={item} className="abd-role-change__bullet-item">
        {item}
      </Text>
    ))}
  </div>
);

const RoleChangeModal = ({ open, onClose, currentSession, onRoleUpdated }) => {
  const [step, setStep] = useState(0);
  const [loginMode, setLoginMode] = useState("mobile");
  const [identifier, setIdentifier] = useState("");
  const [registeredMobile, setRegisteredMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [category, setCategory] = useState(undefined);
  const [subcategory, setSubcategory] = useState(undefined);
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [selectedProfessional, setSelectedProfessional] = useState(null);
  const [loginPortalOpened, setLoginPortalOpened] = useState(false);
  const [profileActionCompleted, setProfileActionCompleted] = useState(false);
  const [selectedTargetRole, setSelectedTargetRole] = useState(COMBINED_ROLE_LABEL);

  useEffect(() => {
    if (!open) {
      return;
    }

    const professionals = getHealthcareProfessionals();
    const matchedProfessional =
      professionals.find((professional) => professional.hpid === currentSession?.hpid) ||
      professionals[0] ||
      null;

    setSelectedProfessional(matchedProfessional);
    setIdentifier(matchedProfessional?.hpid || "");
    setRegisteredMobile(matchedProfessional?.mobile || "");
    setStep(0);
    setLoginMode("mobile");
    setOtp("");
    setCategory(undefined);
    setSubcategory(undefined);
    setFieldErrors({});
    setSuccessMessage("");
    setErrorMessage("");
    setTransactionId("");
    setLoginPortalOpened(false);
    setProfileActionCompleted(false);
    setSelectedTargetRole(COMBINED_ROLE_LABEL);
  }, [currentSession?.hpid, open]);

  const roleChangeCase = getRoleChangeCase(selectedProfessional?.roleType);
  const isCaseOne = roleChangeCase === "case-1";
  const isCaseTwo = roleChangeCase === "case-2";
  const manualContent = useMemo(() => buildManualContent(roleChangeCase), [roleChangeCase]);
  const subcategoryOptions = useMemo(
    () => CASE_TWO_SUBCATEGORY_OPTIONS[category] || [],
    [category]
  );

  const validateLoginStep = () => {
    const nextErrors = {
      loginPortalOpened: loginPortalOpened ? "" : "Open Login/Register first.",
      identifier:
        loginMode === "hpid" && !identifier.trim()
          ? "HPID / username is required."
          : "",
      registeredMobile: /^\d{10}$/.test(registeredMobile)
        ? ""
        : "Registered mobile number must be 10 digits.",
    };

    setFieldErrors(nextErrors);
    return Object.values(nextErrors).every((value) => !value);
  };

  const validateOtpStep = () => {
    const nextErrors = {
      otp: /^\d{6}$/.test(otp) ? "" : "OTP must be 6 digits.",
    };

    setFieldErrors(nextErrors);
    return !nextErrors.otp;
  };

  const validateRoleStep = () => {
    const nextErrors = {
      profileActionCompleted: profileActionCompleted
        ? ""
        : isCaseOne
        ? "Use the pen icon action to open role edit."
        : "Open menu and edit profile first.",
      targetRole:
        selectedTargetRole === COMBINED_ROLE_LABEL
          ? ""
          : "Select the combined role to continue.",
      category: "",
      subcategory: "",
    };

    if (!isCaseTwo) {
      setFieldErrors(nextErrors);
      return !nextErrors.profileActionCompleted && !nextErrors.targetRole;
    }

    nextErrors.category = category ? "" : "Category is required.";
    nextErrors.subcategory = subcategory ? "" : "Sub category is required.";

    setFieldErrors(nextErrors);
    return (
      !nextErrors.profileActionCompleted &&
      !nextErrors.targetRole &&
      !nextErrors.category &&
      !nextErrors.subcategory
    );
  };

  const handleNext = async () => {
    setErrorMessage("");
    setSuccessMessage("");

    if (roleChangeCase === "combined") {
      setStep(1);
      return;
    }

    if (step === 0 && !validateLoginStep()) {
      return;
    }

    if (step === 1 && !validateOtpStep()) {
      return;
    }

    if (step === 3 && !validateRoleStep()) {
      return;
    }

    setLoading(true);

    try {
      if (step === 0) {
        const response = await nhprIdentityInitiate({
          mode: "AADHAAR_OTP",
          identityNumber: registeredMobile,
          consentAccepted: true,
        });
        const data = response.data || response;
        setTransactionId(data.transactionId || "");
        setSuccessMessage("OTP sent to the registered mobile number.");
      } else if (step === 1) {
        await nhprIdentityVerifyOtp({
          transactionId,
          otp,
        });
        setSuccessMessage("OTP verified successfully.");
      } else if (step === 2) {
        setSuccessMessage(
          isCaseOne
            ? "HPR profile opened in edit mode using the pen icon."
            : "Profile and Edit Profile opened from the left menu."
        );
      } else if (step === 3) {
        await nhprRoleChange(selectedProfessional.hpid, "admin");

        const updatedProfessional = updateHealthcareProfessional(selectedProfessional.hpid, {
          roleType: COMBINED_ROLE,
          roleCategory: category || undefined,
          roleSubCategory: subcategory || undefined,
        });

        const updatedSession = {
          hpid: updatedProfessional.hpid,
          name: updatedProfessional.name,
          roleType: updatedProfessional.roleType,
        };

        setSelectedProfessional(updatedProfessional);
        setCurrentManagerSession(updatedSession);
        onRoleUpdated?.(updatedSession);
        setSuccessMessage(manualContent.successMessage);
      }

      setStep((currentStep) => Math.min(currentStep + 1, manualContent.steps.length - 1));
    } catch (error) {
      const errData = error.response?.data;
      const msg =
        errData?.message ||
        errData?.detail ||
        "Unable to complete this step right now. Please try again.";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={820}
      centered
      title="Role Change as per NHPR Manual"
    >
      <div className="abd-card__search-panel">
        <Alert
          type={roleChangeCase === "combined" ? "success" : "info"}
          showIcon
          className="abd-card__alert"
          message={manualContent.alertTitle}
          description={
            selectedProfessional
              ? `${manualContent.alertDescription} ${selectedProfessional.name} (${selectedProfessional.hpid}) is currently registered as ${selectedProfessional.roleType}.`
              : manualContent.alertDescription
          }
        />

        <Steps current={step} items={manualContent.steps} />

        {selectedProfessional ? (
          <div className="abd-card__selection-panel">
            <div className="abd-card__selection-header">
              <Text strong>Current Profile</Text>
              <Tag color="processing">{selectedProfessional.roleType}</Tag>
            </div>
            <Text type="secondary">Mobile: +91 {selectedProfessional.mobile}</Text>
          </div>
        ) : null}

        {roleChangeCase === "combined" ? (
          <Alert
            type="success"
            showIcon
            className="abd-card__alert"
            message="No role change required"
            description="This user is already registered as Healthcare Professional and Facility Manager."
          />
        ) : null}

        {step === 0 && roleChangeCase !== "combined" ? (
          <>
            <div className="abd-card__section">
              <Text className="abd-card__section-step">Manual Steps</Text>
              <Title level={5} className="abd-card__section-title">
                Login / Register
              </Title>
              {renderBulletItems(manualContent.loginItems)}
            </div>

            <div className="abd-card__section">
              <Text className="abd-card__section-step">Simulation</Text>
              <Title level={5} className="abd-card__section-title">
                Choose Login Method
              </Title>
              <Space className="abd-card__actions" wrap style={{ marginBottom: 12 }}>
                <Button
                  icon={<LoginOutlined />}
                  onClick={() => {
                    setLoginPortalOpened(true);
                    setFieldErrors((prev) => ({ ...prev, loginPortalOpened: "" }));
                  }}
                >
                  Open Login/Register
                </Button>
              </Space>
              <Select
                value={loginMode}
                onChange={setLoginMode}
                options={[
                  { label: "Login via Mobile Number and OTP", value: "mobile" },
                  { label: "Login via HPID and Password", value: "hpid" },
                ]}
                style={{ width: "100%", marginBottom: 12 }}
                size="large"
              />
              <Space.Compact style={{ width: "100%" }}>
                <Input
                  size="large"
                  placeholder={
                    loginMode === "hpid"
                      ? "Healthcare Professional ID / Username"
                      : "Mobile Number"
                  }
                  value={loginMode === "hpid" ? identifier : registeredMobile}
                  onChange={(event) => {
                    const value = event.target.value;
                    if (loginMode === "hpid") {
                      setIdentifier(value);
                    } else {
                      setRegisteredMobile(value.replace(/\D/g, ""));
                    }
                  }}
                />
              </Space.Compact>
              {fieldErrors.identifier ? <Text type="danger">{fieldErrors.identifier}</Text> : null}
              {fieldErrors.loginPortalOpened ? (
                <Text type="danger">{fieldErrors.loginPortalOpened}</Text>
              ) : null}
              {fieldErrors.registeredMobile ? (
                <Text type="danger">{fieldErrors.registeredMobile}</Text>
              ) : null}
              <Text type="secondary" style={{ display: "block", marginTop: 8 }}>
                Use the registered mobile number here, as described in the manual.
              </Text>
            </div>
          </>
        ) : null}

        {step === 1 && roleChangeCase !== "combined" ? (
          <div className="abd-card__section">
            <Text className="abd-card__section-step">Manual Steps</Text>
            <Title level={5} className="abd-card__section-title">
              OTP Verification
            </Title>
            {renderBulletItems(manualContent.otpItems)}
            <Input
              size="large"
              maxLength={6}
              placeholder="Enter OTP"
              value={otp}
              onChange={(event) => {
                setOtp(event.target.value.replace(/\D/g, ""));
                setFieldErrors((prev) => ({ ...prev, otp: "" }));
              }}
            />
            {fieldErrors.otp ? <Text type="danger">{fieldErrors.otp}</Text> : null}
          </div>
        ) : null}

        {step === 2 && roleChangeCase !== "combined" ? (
          <div className="abd-card__section">
            <Text className="abd-card__section-step">Manual Steps</Text>
            <Title level={5} className="abd-card__section-title">
              {isCaseOne ? "HPR Profile" : "HFR Profile"}
            </Title>
            {renderBulletItems(manualContent.profileItems)}
            <Alert
              type="info"
              showIcon
              className="abd-card__alert"
              message="Current selected role"
              description={isCaseOne ? CASE_ONE_ROLE : CASE_TWO_ROLE}
            />
            <Space className="abd-card__actions" wrap>
              {isCaseOne ? (
                <Button
                  icon={<EditOutlined />}
                  onClick={() => {
                    setProfileActionCompleted(true);
                    setFieldErrors((prev) => ({ ...prev, profileActionCompleted: "" }));
                    setSuccessMessage("Pen icon clicked. Role edit mode opened.");
                  }}
                >
                  Click Pen Icon
                </Button>
              ) : (
                <>
                  <Button
                    icon={<MenuOutlined />}
                    onClick={() => {
                      setProfileActionCompleted(false);
                      setSuccessMessage("Left menu opened.");
                    }}
                  >
                    Open Left Menu
                  </Button>
                  <Button
                    icon={<ProfileOutlined />}
                    onClick={() => {
                      setProfileActionCompleted(true);
                      setFieldErrors((prev) => ({ ...prev, profileActionCompleted: "" }));
                      setSuccessMessage("Profile and Edit Profile opened.");
                    }}
                  >
                    Edit Profile
                  </Button>
                </>
              )}
            </Space>
          </div>
        ) : null}

        {step === 3 && isCaseOne ? (
          <div className="abd-card__section">
            <Text className="abd-card__section-step">Manual Steps</Text>
            <Title level={5} className="abd-card__section-title">
              Change Role to Combined Access
            </Title>
            {renderBulletItems(manualContent.roleItems)}
            <Alert
              type="info"
              showIcon
              className="abd-card__alert"
              message="Select New Role"
              description={COMBINED_ROLE_LABEL}
            />
            <Radio.Group
              value={selectedTargetRole}
              onChange={(event) => {
                setSelectedTargetRole(event.target.value);
                setFieldErrors((prev) => ({ ...prev, targetRole: "" }));
              }}
              className="abd-role-change__radio-group"
            >
              <Space direction="vertical" style={{ width: "100%" }}>
                <Radio value={CASE_ONE_ROLE}>{CASE_ONE_ROLE}</Radio>
                <Radio value={COMBINED_ROLE_LABEL}>{COMBINED_ROLE_LABEL}</Radio>
              </Space>
            </Radio.Group>
            {fieldErrors.profileActionCompleted ? (
              <Text type="danger">{fieldErrors.profileActionCompleted}</Text>
            ) : null}
            {fieldErrors.targetRole ? <Text type="danger">{fieldErrors.targetRole}</Text> : null}
          </div>
        ) : null}

        {step === 3 && isCaseTwo ? (
          <div className="abd-card__search-panel">
            <div className="abd-card__section">
              <Text className="abd-card__section-step">Manual Steps</Text>
              <Title level={5} className="abd-card__section-title">
                Edit Role and Profile Details
              </Title>
              {renderBulletItems(manualContent.roleItems)}
            </div>

            <Alert
              type="info"
              showIcon
              className="abd-card__alert"
              message="Change Role To"
              description={COMBINED_ROLE_LABEL}
            />

            <Radio.Group
              value={selectedTargetRole}
              onChange={(event) => {
                setSelectedTargetRole(event.target.value);
                setFieldErrors((prev) => ({ ...prev, targetRole: "" }));
              }}
              className="abd-role-change__radio-group"
            >
              <Space direction="vertical" style={{ width: "100%" }}>
                <Radio value={CASE_TWO_ROLE}>{CASE_TWO_ROLE}</Radio>
                <Radio value={COMBINED_ROLE_LABEL}>{COMBINED_ROLE_LABEL}</Radio>
              </Space>
            </Radio.Group>
            {fieldErrors.profileActionCompleted ? (
              <Text type="danger">{fieldErrors.profileActionCompleted}</Text>
            ) : null}
            {fieldErrors.targetRole ? <Text type="danger">{fieldErrors.targetRole}</Text> : null}

            <Select
              size="large"
              placeholder="Select category"
              value={category}
              onChange={(value) => {
                setCategory(value);
                setSubcategory(undefined);
                setFieldErrors((prev) => ({ ...prev, category: "", subcategory: "" }));
              }}
              options={CASE_TWO_CATEGORY_OPTIONS}
            />
            {fieldErrors.category ? <Text type="danger">{fieldErrors.category}</Text> : null}

            <Select
              size="large"
              placeholder="Select sub category"
              value={subcategory}
              onChange={(value) => {
                setSubcategory(value);
                setFieldErrors((prev) => ({ ...prev, subcategory: "" }));
              }}
              options={subcategoryOptions}
              disabled={!category}
            />
            {fieldErrors.subcategory ? (
              <Text type="danger">{fieldErrors.subcategory}</Text>
            ) : null}
          </div>
        ) : null}

        {step === manualContent.steps.length - 1 ? (
          <Alert
            type="success"
            showIcon
            className="abd-card__alert"
            message="Role change completed"
            description={manualContent.completionDescription}
          />
        ) : null}

        {errorMessage ? (
          <Alert type="error" showIcon className="abd-card__alert" message={errorMessage} />
        ) : null}

        {successMessage ? (
          <Alert type="success" showIcon className="abd-card__alert" message={successMessage} />
        ) : null}

        <Space className="abd-card__actions" wrap>
          <Button onClick={onClose}>Close</Button>
          {step > 0 && step < manualContent.steps.length - 1 ? (
            <Button onClick={() => setStep((currentStep) => currentStep - 1)}>Back</Button>
          ) : null}
          {step < manualContent.steps.length - 1 ? (
            <Button type="primary" loading={loading} onClick={handleNext}>
              {step === manualContent.steps.length - 2 ? "Submit" : "Next"}
            </Button>
          ) : null}
        </Space>
      </div>
    </Modal>
  );
};

export default RoleChangeModal;
