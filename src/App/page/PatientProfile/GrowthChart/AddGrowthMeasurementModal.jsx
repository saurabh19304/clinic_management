import React, { useState } from 'react';
import { Modal, Form, InputNumber, Input, DatePicker, message, Row, Col } from 'antd';
import dayjs from 'dayjs';

const AddGrowthMeasurementModal = ({
  open,
  onClose,
  onSubmit,
  patientDob,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleFinish = async (values) => {
    setLoading(true);
    try {
      const visitDate = values.visit_date ? values.visit_date.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD');
      
      let ageMonths = 12;
      let ageLabel = '1 Year';
      if (patientDob) {
        const totalDays = dayjs(visitDate).diff(dayjs(patientDob), 'day');
        ageMonths = parseFloat((Math.max(0, totalDays) / 30.4375).toFixed(1));
        const years = Math.floor(totalDays / 365.25);
        const remDays = totalDays % 365.25;
        const months = Math.floor(remDays / 30.4375);
        ageLabel = years > 0 ? `${years}y ${months}m` : `${months}m`;
      }

      const weight = values.weight ? parseFloat(values.weight) : null;
      const height = values.height ? parseFloat(values.height) : null;
      const hc = values.head_circumference ? parseFloat(values.head_circumference) : null;
      const bmi = weight && height ? parseFloat((weight / Math.pow(height / 100, 2)).toFixed(1)) : null;

      const record = {
        id: `rec-${Date.now()}`,
        visit_date: visitDate,
        age_months: ageMonths,
        age_label: ageLabel,
        weight,
        height,
        head_circumference: hc,
        bmi,
        notes: values.notes || 'Growth evaluation',
      };

      if (onSubmit) {
        await onSubmit(record);
      }

      message.success('Growth measurement saved successfully!');
      form.resetFields();
      onClose();
    } catch (err) {
      console.error('Failed to save growth measurement:', err);
      message.error('Failed to save measurement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={
        <span style={{ fontSize: 17, fontWeight: 700, color: '#0F172A' }}>
          Record Growth Measurement
        </span>
      }
      open={open}
      onCancel={onClose}
      onOk={() => form.submit()}
      confirmLoading={loading}
      okText="Save Measurement"
      cancelText="Cancel"
      okButtonProps={{
        style: {
          backgroundColor: '#F8FAFC',
          borderColor: '#CBD5E1',
          color: '#0F172A',
          borderRadius: 6,
          height: 38,
          fontWeight: 600,
        },
      }}
      cancelButtonProps={{
        style: { borderRadius: 6, height: 38, fontWeight: 600 },
      }}
      width={520}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        initialValues={{
          visit_date: dayjs(),
        }}
        style={{ marginTop: 16 }}
      >
        <Form.Item
          name="visit_date"
          label={<span style={{ fontWeight: 600, color: '#334155' }}>Date of Visit</span>}
          rules={[{ required: true, message: 'Please select date' }]}
        >
          <DatePicker style={{ width: '100%', height: 40, borderRadius: 6 }} format="DD MMM YYYY" />
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="weight"
              label={<span style={{ fontWeight: 600, color: '#334155' }}>Weight (kg)</span>}
              rules={[
                { required: true, message: 'Enter weight' },
                { type: 'number', min: 0.5, max: 300, message: 'Weight must be between 0.5 and 300 kg' },
              ]}
            >
              <InputNumber
                placeholder="e.g. 10.5"
                min={0.5}
                max={300}
                step={0.1}
                style={{ width: '100%', height: 40, borderRadius: 6, display: 'flex', alignItems: 'center' }}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="height"
              label={<span style={{ fontWeight: 600, color: '#334155' }}>Length / Height (cm)</span>}
              rules={[
                { required: true, message: 'Enter height' },
                { type: 'number', min: 25, max: 250, message: 'Height must be between 25 and 250 cm' },
              ]}
            >
              <InputNumber
                placeholder="e.g. 75.0"
                min={25}
                max={250}
                step={0.5}
                style={{ width: '100%', height: 40, borderRadius: 6, display: 'flex', alignItems: 'center' }}
              />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="head_circumference"
          label={<span style={{ fontWeight: 600, color: '#334155' }}>Head Circumference (cm)</span>}
          rules={[
            { type: 'number', min: 20, max: 75, message: 'Head circumference must be between 20 and 75 cm' },
          ]}
        >
          <InputNumber
            placeholder="e.g. 44.5"
            min={20}
            max={75}
            step={0.2}
            style={{ width: '100%', height: 40, borderRadius: 6, display: 'flex', alignItems: 'center' }}
          />
        </Form.Item>

        <Form.Item
          name="notes"
          label={<span style={{ fontWeight: 600, color: '#334155' }}>Clinical Notes / Remarks</span>}
        >
          <Input.TextArea
            placeholder="Doctor observations, nutritional advice, or milestone notes..."
            rows={3}
            style={{ borderRadius: 6 }}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default AddGrowthMeasurementModal;
