import { Button, Drawer, Form, Input, message, Select } from 'antd';
import axios from 'axios';
import React, { useEffect, useState } from 'react';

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

const AddVaccinationform = ({ open, setOpen,patientId }) => {
  const [form] = Form.useForm();
  const token = localStorage.getItem('authToken')
const [loading, setLoading] = useState(false);
const [vaccinename, setVaccinename] = useState([]);
const [manufacturer, setManufacturer] = useState([]);
  const onClose = () => {
    setOpen(false);
  };

  const addDrugHandler = (values) => {
    console.log('Vaccination form submitted:', values);
    // TODO: wire this up to your actual submit/save logic (API call, state update, etc.)
    form.resetFields();
    setOpen(false);
  };

  useEffect(() => {
    vaccineinfo()
    manufactureinfo()
  }, []);

  const vaccineinfo = async()=>{
      try {
        setLoading(true)
        const res = await axios.get(`/apiV1/vaccination/vaccines/`,{
          headers:{
            Authorization:`Bearer ${token}`
          }
        })
      const normal = await res.data.data.map((v) => ({
  id: v.id,
  vaccine_name: v.name,
  short_name: v.short_name,
}));
      
      

        setVaccinename(normal)
        // console.log(res.data.data);
        
        
      } catch (error) {
        setLoading(false)
        message.error(error)
      }
      finally{setLoading(false)}
    }
   const manufactureinfo = async()=>{
      try {
        setLoading(true)
        const res = await axios.get(`/apiV1/vaccination/manufacturers/`,{
          headers:{
            Authorization:`Bearer ${token}`
          }
        })
        ;
        
      const normal = await res.data.data.map((v) => ({
  id: v.id,
  m_name: v.name,
 country: v.country,
}));
      console.log(normal)
      

       setManufacturer(normal)
        // console.log(res.data.data);
        
        
      } catch (error) {
        setLoading(false)
        message.error(error)
      }
      finally{setLoading(false)}
    }

    const getVaccineData = async()=>{
      try {
        setLoading(true)
        await axios.post(`/apiV1/vaccination/chart/${patientId}`,form,{
          headers:{
            Authorization:`Bearer ${token}`
          }
        })

      console.log();
        
        
       
        
      } catch (error) {
          setLoading(false)
          console.log(error);
  
          
          
      } finally{ setLoading(false)}
      
    }
  


    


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
          label={createFieldLabel('Vaccine Name', true)}
          name="vaccine_name"
          // rules={getMedicineFieldRules({ label: 'Vaccine Name', required: true, max: 10 })}
        >
        <Select
  showSearch
  placeholder="Search vaccine by name"
  loading={loading}
>
  {vaccinename.map((v) => (
    <Select.Option key={v.v_id} value={v.vaccine_name}>
      {v.vaccine_name}
    </Select.Option>
  ))}
</Select>
        </Form.Item>

        <Form.Item
          label={createFieldLabel('Manufacturer')}
          name="manufacturer"
          // rules={getMedicineFieldRules({ label: 'Select Manufacturer', max: 120 })}
        >
            <Select
  showSearch
  placeholder="Select Manufacturer"
  loading={loading}


>
  {manufacturer.map((v) => (
    <Select.Option key={v.d} value={v.m_name}>
      {v.m_name}
    </Select.Option>
  ))}
</Select>
        </Form.Item>

        <Form.Item
          label={createFieldLabel('Vaccine Use To treat', true)}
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
            loading={loading}
            
            size="large"
            block
            style={{ borderRadius: 8, fontWeight: 600 }}
          onClick={()=> getVaccineData()}
          >
            Add Dose
          </Button>
        </Form.Item>
      </Form>
    </Drawer>
  );
};

export default AddVaccinationform;