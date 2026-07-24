import { CloseOutlined } from "@ant-design/icons";
import { Form, Input } from "antd";
import { useWatch } from "antd/es/form/Form";
import { Drawer, Button } from "antd";
import React, { useEffect } from "react";

const getLabel = (text, required = true) => (
  <span style={{
    fontFamily: '"Roboto", system-ui, sans-serif',
    fontWeight: 500,
    fontSize: "16px",
    lineHeight: "100%",
    letterSpacing: "-0.02em",
    color: "#0F172A"
  }}>
    {text}
    {required && <span style={{ color: "red", marginLeft: "4px" }}>*</span>}
  </span>
);

const CreateDoctorCard = ({
  open,
  onClose,
  onSubmit,
  form,
  doctorRecommending,
  patientName,
  loading,
}) => {
  const doctorName = useWatch("lead_name", form);
  const specialty = useWatch("specialty", form);
  const clinicName = useWatch("clinic_name", form);
  const clinicAddress = useWatch("clinic_address", form);
  const publicContact = useWatch("clinic_contact", form);

  return (
    <Drawer
      title={
        <div style={{
          fontFamily: '"Roboto", system-ui, sans-serif',
          fontWeight: 600,
          fontSize: "20px",
          lineHeight: "100%",
          letterSpacing: "-0.02em",
          color: "#0F172A"
        }}>
          Create Doctor Referral Card
        </div>
      }
      placement="right"
      width={450}
      onClose={onClose}
      open={open}
      closable={false}
      extra={
        <div 
          onClick={onClose}
          className="prescription-figma-drawer-close"
        >
          <CloseOutlined style={{ fontSize: "14px" }} />
        </div>
      }
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-start', gap: '12px' }}>
          <Button className="prescription-figma-toolbar-btn" style={{ width: "113px", height: "40px" }} onClick={onClose}>Cancel</Button>
          <Button 
            className="prescription-figma-submit-print" 
            style={{ 
              width: "113px", 
              height: "40px", 
              background: 'linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%)',
              border: 'none',
              color: 'white'
            }} 
            type="primary" 
            onClick={() => form.submit()} 
            loading={loading}
          >
            Submit
          </Button>
        </div>
      }
    >
      <Form className="mt-3" layout="vertical" form={form} onFinish={onSubmit} requiredMark={false}>
        <Form.Item
          label={getLabel("Doctor's Name")}
          rules={[{ required: true, message: "Doctor name is required!" }]}
          name={"lead_name"}
        >
          <Input placeholder="Doctor's name" className="w-100 prescription-figma-drawer-input" />
        </Form.Item>
        <Form.Item
          label={getLabel("Speciality")}
          rules={[{ required: true, message: "Speciality is required!" }]}
          name={"specialty"}
        >
          <Input placeholder="Enter specialist" className="w-100 prescription-figma-drawer-input" />
        </Form.Item>
        <Form.Item
          label={getLabel("Phone number")}
          rules={[
            { required: true, message: "Phone Number is required!" },
            { pattern: /^[0-9]{10}$/, message: "Please enter exactly 10 digits!" }
          ]}
          name={"contact"}
          extra="Whatsapp number is preferred for easy communication with doctors."
          getValueFromEvent={(e) => {
            const val = e.target.value.replace(/[^0-9]/g, '');
            return val.slice(0, 10);
          }}
        >
          <Input 
            placeholder="Enter number" 
            type="tel" 
            maxLength={10}
            className="w-100 prescription-figma-drawer-input" 
          />
        </Form.Item>
        <Form.Item
          label={getLabel("Clinic/Hospital Name")}
          rules={[{ required: true, message: "Clinic Name is required!" }]}
          name={"clinic_name"}
        >
          <Input placeholder="Enter clinic name or hospital name" className="w-100 prescription-figma-drawer-input" />
        </Form.Item>
        <Form.Item
          label={getLabel("Hospital/ clinic address")}
          rules={[{ required: true, message: "Address is required!" }]}
          name={"clinic_address"}
        >
          <Input.TextArea
            rows={3}
            placeholder="Enter address"
            className="w-100 prescription-figma-drawer-input"
          />
        </Form.Item>
        <Form.Item
          label={getLabel("Public Contact No")}
          rules={[
            { required: true, message: "Public Phone No is required!" },
            { pattern: /^[0-9]{10}$/, message: "Please enter exactly 10 digits!" }
          ]}
          name={"clinic_contact"}
          getValueFromEvent={(e) => {
            const val = e.target.value.replace(/[^0-9]/g, '');
            return val.slice(0, 10);
          }}
        >
          <Input 
            placeholder="Enter public contact no" 
            type="tel" 
            maxLength={10}
            className="w-100 prescription-figma-drawer-input" 
          />
        </Form.Item>
      </Form>
      <div 
        className="details_card p-4 mt-4"
        style={{
          background: "linear-gradient(to right, #f8fafc, #f1f5f9)",
          border: "1px solid #e2e8f0",
          borderLeft: "4px solid #006CC7",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.02)"
        }}
      >
        <p className="m-0 mb-3" style={{ fontSize: "15px", color: "#334155" }}>
          Dear, <b>{patientName}</b>
        </p>
        <p className="m-0 mb-3" style={{ fontSize: "15px", color: "#334155", lineHeight: "1.6" }}>
          After reviewing your case, I recommend you visit Dr.{" "}
          <b style={{ color: "#0F172A" }}>{doctorName ?? `[Doctor Name]`}</b>, a specialist in{" "}
          <b style={{ color: "#0F172A" }}>{specialty ?? `[Specialty]`}</b>. Their clinic{" "}
          <b style={{ color: "#0F172A" }}>{clinicName ?? `[Clinic Name]`}</b> is at{" "}
          <b style={{ color: "#0F172A" }}>{clinicAddress ?? `[Clinic Address]`}</b>. For more info contact
          them on <b style={{ color: "#0F172A" }}>{publicContact ?? `[Clinic Contact]`}</b>.
        </p>
        <p className="m-0 mb-4" style={{ fontSize: "15px", color: "#334155", fontStyle: "italic" }}>
          Please bring your medical records with you to the appointment.
        </p>
        <div className="mt-2" style={{ borderTop: "1px solid #e2e8f0", paddingTop: "12px" }}>
          <p className="m-0" style={{ fontSize: "14px", color: "#64748b" }}>Best regards,</p>
          <p className="m-0" style={{ fontSize: "16px", color: "#0F172A", fontWeight: "600", marginTop: "4px" }}>
            {doctorRecommending}
          </p>
          <p className="m-0" style={{ fontSize: "14px", color: "#64748b" }}>Welldone Health</p>
        </div>
      </div>
    </Drawer>
  );
};

export default CreateDoctorCard;
