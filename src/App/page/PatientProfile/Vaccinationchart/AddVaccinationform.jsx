import { Button, Drawer, Form, Input } from 'antd';
import React from 'react';

/** Simple reusable rule builder — replace with your real validation rules if you have one elsewhere */
const getMedicineFieldRules = ({ label, required = false, max = 120 }) => {
  const rules = [];
  if (required) {
    rules.push({ required: true, message: `${label} is required` });
  }
  if (max) {
    rules.push({ max, message: `${label} must be under ${max} characters` });
  }
  return rules;
};

const createFieldLabel = (label, required = false) => (
  <span>
    {label}
    {required && <span style={{ color: 'red' }}> *</span>}
  </span>
);

const AddVaccinationform = ({ open, setOpen }) => {
  const [form] = Form.useForm();
  

  const onClose = () => {
    setOpen(false);
  };

  const addDrugHandler = (values) => {
    console.log('Vaccination form submitted:', values);
    // TODO: wire this up to your actual submit/save logic (API call, state update, etc.)
    form.resetFields();
    setOpen(false);
  };

  return (
    <Drawer
      title="Add Vaccination"
      closable={{ 'aria-label': 'Close Button' }}
      onClose={onClose}
      open={open}
      width={400}
    >
      <Form
        name="addDrugForm"
        form={form}
        onFinish={addDrugHandler}
        layout="vertical"
      >
        <Form.Item
          label={createFieldLabel('Product Name', true)}
          name="product_name"
          rules={getMedicineFieldRules({ label: 'Product Name', required: true, max: 120 })}
        >
          <Input type="text" maxLength={120} />
        </Form.Item>

        <Form.Item
          label={createFieldLabel('Manufacturer')}
          name="manufacturer"
          rules={getMedicineFieldRules({ label: 'Manufacturer', max: 120 })}
        >
          <Input type="text" maxLength={120} />
        </Form.Item>

        <Form.Item
          label={createFieldLabel('Vaccine type', true)}
          name="vaccine_type"
          rules={getMedicineFieldRules({ label: 'Vaccine type', required: true, max: 80 })}
        >
          <Input type="text" maxLength={80} />
        </Form.Item>

        <Form.Item
          label={createFieldLabel('Vaccination Brand', true)}
          name="vaccine_brand"
          rules={getMedicineFieldRules({ label: 'Vaccine Brand', required: true, max: 300 })}
        >
          <Input type="text" maxLength={80} />
        </Form.Item>

        <Form.Item
          label={createFieldLabel('Dose Number')}
          name="vaccine_number"
          rules={getMedicineFieldRules({ label: 'Dose Number', max: 80 })}
        >
          <Input type="text" maxLength={80} />
        </Form.Item>

        <Form.Item
          label={createFieldLabel('Schedule')}
          name="schedule"
          rules={getMedicineFieldRules({ label: 'Schedule', max: 120 })}
        >
          <Input type="date" />
        </Form.Item>

        <Form.Item
          label={createFieldLabel('Prescription')}
          name="prescription"
          rules={getMedicineFieldRules({ label: 'Prescription', max: 120 })}
        >
          <Input type="text" maxLength={120} />
        </Form.Item>

        <Form.Item
          label={createFieldLabel('Route Of Administration')}
          name="route_of_administration"
          rules={getMedicineFieldRules({ label: 'Route Of Administration', max: 120 })}
        >
          <Input type="text" maxLength={120} />
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, marginTop: 24 }}>
          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            style={{ borderRadius: 8, fontWeight: 600 }}
          >
            Add Dose
          </Button>
        </Form.Item>
      </Form>
    </Drawer>
  );
};

export default AddVaccinationform;