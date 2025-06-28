import { CloseOutlined } from "@ant-design/icons";
import { Form, Input } from "antd";
import { useWatch } from "antd/es/form/Form";
import Modal from "antd/es/modal/Modal";
import React, { useEffect } from "react";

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
    <Modal
      open={open}
      closable={true}
      closeIcon={<CloseOutlined onClick={onClose} />}
      okButtonProps={{
        onClick: () => {
          form.submit();
        },
        className: "w-100",
        loading: loading,
      }}
      okText={"Submit"}
      cancelButtonProps={{ style: { display: "none" } }}
      title="Create Doctor Referral Card"
    >
      <Form className="mt-3" layout="vertical" form={form} onFinish={onSubmit}>
        <Form.Item
          rules={[{ required: true, message: "Doctor name is required!" }]}
          name={"lead_name"}
        >
          <Input placeholder={`Doctor's Name`} className="w-100" />
        </Form.Item>
        <Form.Item
          rules={[{ required: true, message: "Speciality is required!" }]}
          name={"specialty"}
        >
          <Input placeholder={`Speciality`} className="w-100" />
        </Form.Item>
        <Form.Item
          rules={[{ required: true, message: "Phone Number is required!" }]}
          name={"contact"}
          extra="Whatsapp number is preferred for easy communication with doctors."
        >
          <Input placeholder={`Phone Number`} type="number" className="w-100" />
        </Form.Item>
        <Form.Item
          rules={[{ required: true, message: "Clinic Name is required!" }]}
          name={"clinic_name"}
        >
          <Input placeholder={`Clinic/Hospital Name`} className="w-100" />
        </Form.Item>
        <Form.Item
          rules={[{ required: true, message: "Address is required!" }]}
          name={"clinic_address"}
        >
          <Input.TextArea
            rows={3}
            placeholder={`Clinic/Hospital Address`}
            className="w-100"
          />
        </Form.Item>
        <Form.Item
          rules={[{ required: true, message: "Public Phone No is required!" }]}
          name={"clinic_contact"}
        >
          <Input placeholder={`Public Contact No`} type="number" className="w-100" />
        </Form.Item>
      </Form>
      <div className="details_card p-3">
        <p className="m-0">
          Dear, <b>{patientName}</b>
        </p>
        <p className="m-0">
          After reviewing your case, I recommend you visit Dr.{" "}
          <b>{doctorName ?? `[Doctor Name]`}</b>, a specialist in{" "}
          <b>{specialty ?? `[Specialty]`}</b>. Their clinic{" "}
          <b>{clinicName ?? `[Clinic Name]`}</b> is at{" "}
          <b>{clinicAddress ?? `[Clinic Address]`}</b>. For more info contact
          them on <b>{publicContact ?? `[Clinic Contact]`}</b>.
        </p>
        <p className="m-0">
          Please bring your medical records with you to the appointment.
        </p>
        <div className="mt-2">
          <p className="m-0">Best,</p>
          <p className="m-0">
            <b>{doctorRecommending},</b>
          </p>
          <p className="m-0">Welldone Health</p>
        </div>
      </div>
    </Modal>
  );
};

export default CreateDoctorCard;
