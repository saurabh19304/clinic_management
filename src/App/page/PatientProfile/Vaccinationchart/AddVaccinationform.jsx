import React, { useEffect, useState } from 'react';
import { Button, Drawer, Form, message, AutoComplete } from 'antd';
import { CloseOutlined } from '@ant-design/icons';
import axios from 'axios';

const DEFAULT_DOSE_NUMBERS = [
  { value: "0 dose", label: "0 dose" },
  { value: "Dose 1", label: "Dose 1" },
  { value: "Dose 2", label: "Dose 2" },
  { value: "Dose 3", label: "Dose 3" },
  { value: "Dose 4", label: "Dose 4" },
  { value: "Dose 5", label: "Dose 5" },
  { value: "Booster 1", label: "Booster 1" },
  { value: "Booster 2", label: "Booster 2" },
];

const DEFAULT_SCHEDULES = [
  { value: "Birth", label: "Birth" },
  { value: "6 Weeks", label: "6 Weeks" },
  { value: "10 weeks", label: "10 weeks" },
  { value: "14 weeks", label: "14 weeks" },
  { value: "9-12 months", label: "9-12 months" },
  { value: "16-24 months", label: "16-24 months" },
  { value: "5-6 years", label: "5-6 years" },
  { value: "9-14 years", label: "9-14 years" },
  { value: "10 years", label: "10 years" },
  { value: "16 years", label: "16 years" },
  { value: "Carrying Mother", label: "Carrying Mother" },
];

const AddVaccinationform = ({ open, setOpen, patientId, onSaveSuccess }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [rawVaccines, setRawVaccines] = useState([]);
  const [rawManufacturers, setRawManufacturers] = useState([]);
  const [rawBrands, setRawBrands] = useState([]);
  const [vaccineOptions, setVaccineOptions] = useState([]);
  const [manufacturerOptions, setManufacturerOptions] = useState([]);
  const [brandOptions, setBrandOptions] = useState([]);
  const [doseNumberOptions, setDoseNumberOptions] = useState(DEFAULT_DOSE_NUMBERS);
  const [scheduleOptions, setScheduleOptions] = useState(DEFAULT_SCHEDULES);

  const onClose = () => {
    form.resetFields();
    setOpen(false);
  };

  const parseMilestone = (milestoneStr) => {
    if (!milestoneStr) return { age_value: 0, age_type: "birth" };
    const lower = String(milestoneStr).toLowerCase().trim();
    if (lower === "birth" || lower === "at birth") {
      return { age_value: 0, age_type: "birth" };
    }
    if (lower.includes("carrying") || lower.includes("mother")) {
      return { age_value: 20, age_type: "year" };
    }
    const match = lower.match(/\d+/);
    const num = match ? parseInt(match[0], 10) : 0;
    if (lower.includes("day")) return { age_value: num, age_type: "day" };
    if (lower.includes("week")) return { age_value: num, age_type: "week" };
    if (lower.includes("month")) return { age_value: num, age_type: "month" };
    if (lower.includes("year")) return { age_value: num, age_type: "year" };
    return { age_value: 0, age_type: "birth" };
  };

  const addDrugHandler = async (values) => {
    setLoading(true);
    try {
      const vaccineName = values.product_name || values.vaccine_name;
      const manufacturerName = values.manufacturer;
      const vaccineBrandName = values.vaccine_brand;
      const vaccineType = values.vaccine_type;
      const doseNumberStr = values.dose_number || "Dose 1";
      const scheduleStr = values.schedule || "At Birth";
      const routeStr = values.route_of_administration || "Oral";
      const prescriptionStr = values.prescription || vaccineName || "";

      const milestoneRule = parseMilestone(scheduleStr);
      let targetSequence = parseInt(String(doseNumberStr).replace(/[^0-9]/g, ""), 10) || 1;

      // 1. Resolve or structure Vaccine
      let vaccinePayload;
      const matchedVaccine = rawVaccines.find(
        (v) => (v.name || '').toLowerCase() === (vaccineName || '').toLowerCase()
      );
      if (matchedVaccine && matchedVaccine.id) {
        vaccinePayload = { id: matchedVaccine.id };
        try {
          const dosesRes = await axios.get(`/apiV1/vaccination/doses/?vaccine=${matchedVaccine.id}`);
          const existingDoses = dosesRes.data?.data || [];
          const existingSequences = existingDoses.map((d) => d.sequence);
          if (existingSequences.includes(targetSequence)) {
            const maxSeq = existingSequences.length > 0 ? Math.max(...existingSequences) : 0;
            targetSequence = maxSeq + 1;
          }
        } catch (err) {
          console.warn("Could not verify dose sequence uniqueness:", err);
        }
      } else {
        vaccinePayload = {
          name: vaccineName,
          short_name: (vaccineName || '').substring(0, 8),
          description: vaccineType || "Standard vaccination",
          gender: "all",
          is_mandatory: true
        };
      }

      // 2. Resolve or structure Manufacturer
      let manufacturerPayload = null;
      if (manufacturerName) {
        const matchedMfr = rawManufacturers.find(
          (m) => (m.name || m.m_name || '').toLowerCase() === (manufacturerName || '').toLowerCase()
        );
        if (matchedMfr && matchedMfr.id) {
          manufacturerPayload = { id: matchedMfr.id };
        } else {
          manufacturerPayload = {
            name: manufacturerName,
            country: "India",
            website: "https://welldonehealth.in"
          };
        }
      }

      // 3. Resolve or structure Brand
      let brandPayload = null;
      if (vaccineBrandName) {
        const matchedBrand = rawBrands.find(
          (b) => (b.name || '').toLowerCase() === (vaccineBrandName || '').toLowerCase()
        );
        if (matchedBrand && matchedBrand.id) {
          brandPayload = { id: matchedBrand.id };
        } else {
          brandPayload = {
            name: vaccineBrandName
          };
        }
      }

      // 4. Construct unified Setup payload
      const payload = {
        vaccine: vaccinePayload,
        dose: {
          dose_name: `${vaccineName} ${doseNumberStr}`,
          sequence: targetSequence,
          age_value: milestoneRule.age_value,
          age_type: milestoneRule.age_type
        },
        manufacturer: manufacturerPayload,
        brand: brandPayload,
        disease_treated: vaccineType || "",
        route: routeStr || "IM",
        notes: prescriptionStr ? `Prescription: ${prescriptionStr}` : ""
      };

      const res = await axios.post(`/apiV1/vaccination/setup/`, payload);
      message.success("Vaccine and schedule configured successfully!");

      if (onSaveSuccess) {
        await onSaveSuccess({
          name: vaccineName,
          doseNumber: targetSequence,
          brand: vaccineBrandName,
          manufacturer: manufacturerName,
          schedule: scheduleStr,
          route: routeStr,
          prescription: prescriptionStr,
          notes: prescriptionStr ? `Prescription: ${prescriptionStr}` : "",
          backendData: res.data
        });
      }
      form.resetFields();
      setOpen(false);
    } catch (error) {
      console.error("Setup API error:", error);
      const errorMsg = error?.response?.data?.non_field_errors?.[0] ||
        error?.response?.data?.message ||
        (error?.response?.data?.name ? String(error.response.data.name[0]) : null) ||
        "Failed to send vaccination data to backend.";
      message.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchVaccines();
      fetchManufacturers();
      fetchBrands();
    }
  }, [open]);

  const fetchVaccines = async () => {
    try {
      const res = await axios.get(`/apiV1/vaccination/vaccines/`);
      const apiData = res.data?.data || [];
      setRawVaccines(apiData);
      const apiItems = apiData.map((v) => ({
        value: v.name,
        label: `${v.name} ${v.short_name ? `(${v.short_name})` : ''}`,
      }));

      const finalVaccines = [];
      const seenVaccines = new Set();
      apiItems.forEach((item) => {
        if (!seenVaccines.has(item.value.toLowerCase())) {
          seenVaccines.add(item.value.toLowerCase());
          finalVaccines.push(item);
        }
      });

      setVaccineOptions(finalVaccines);
    } catch (error) {
      console.warn("Could not load vaccines:", error);
      setVaccineOptions([]);
    }
  };

  const fetchManufacturers = async () => {
    try {
      const res = await axios.get(`/apiV1/vaccination/manufacturers/`);
      const apiData = res.data?.data || [];
      setRawManufacturers(apiData);
      const apiItems = apiData.map((v) => ({
        value: v.name,
        label: `${v.name} ${v.country ? `(${v.country})` : ''}`,
      }));
      setManufacturerOptions(apiItems);
    } catch (error) {
      console.warn("Could not load manufacturers:", error);
      setManufacturerOptions([]);
    }
  };

  const fetchBrands = async () => {
    try {
      const res = await axios.get(`/apiV1/vaccination/brands/`);
      const apiData = res.data?.data || [];
      setRawBrands(apiData);
      const apiItems = apiData.map((b) => ({
        value: b.name,
        label: `${b.name} ${b.manufacturer_name ? `(${b.manufacturer_name})` : ''}`,
      }));
      setBrandOptions(apiItems);
    } catch (error) {
      console.warn("Could not load brands:", error);
      setBrandOptions([]);
    }
  };

  const handleVaccineChange = async (val) => {
    const matched = rawVaccines.find(
      (v) => (v.name || '').toLowerCase() === (val || '').toLowerCase()
    );
    if (matched && matched.id) {
      try {
        const dosesRes = await axios.get(`/apiV1/vaccination/doses/?vaccine=${matched.id}`);
        const doses = dosesRes.data?.data || [];
        if (doses.length > 0) {
          const maxSeq = Math.max(...doses.map((d) => d.sequence || 0));
          form.setFieldsValue({ dose_number: `Dose ${maxSeq + 1}` });
        }
      } catch (err) {
        console.warn("Could not check vaccine doses:", err);
      }
    }
  };

  return (
    <Drawer
      title={null}
      placement="right"
      onClose={onClose}
      open={open}
      width={440}
      closable={false}
      styles={{
        body: {
          padding: 0,
        },
      }}
    >
      <div style={{ padding: '24px', backgroundColor: '#FFFFFF', minHeight: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Header with Circular (X) Button and Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              border: '1px solid #CBD5E1',
              backgroundColor: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#334155',
              padding: 0,
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#F1F5F9';
              e.currentTarget.style.borderColor = '#94A3B8';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#FFFFFF';
              e.currentTarget.style.borderColor = '#CBD5E1';
            }}
          >
            <CloseOutlined style={{ fontSize: 13, color: '#0F172A' }} />
          </button>
          <span
            style={{
              fontSize: 18,
              fontWeight: 700,
              color: '#0F172A',
              fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
              letterSpacing: '-0.2px',
            }}
          >
            Add Vaccination
          </span>
        </div>

        {/* Subtle Horizontal Divider */}
        <div style={{ height: 1, backgroundColor: '#E2E8F0', marginTop: 16, marginBottom: 20 }} />

        {/* Form Fields: ONLY 5 REQUIRED FIELDS */}
        <Form
          name="addVaccinationDrawerForm"
          form={form}
          onFinish={addDrugHandler}
          layout="vertical"
          requiredMark={false}
          style={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column' }}
        >
          {/* 1. Vaccine Name * */}
          <Form.Item
            name="product_name"
            label={
              <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                Vaccine Name <span style={{ color: '#EF4444' }}>*</span>
              </span>
            }
            rules={[{ required: true, message: 'Please enter vaccine name' }]}
            style={{ marginBottom: 16 }}
          >
            <AutoComplete
              placeholder="Search or enter vaccine name..."
              options={vaccineOptions}
              onSelect={handleVaccineChange}
              filterOption={(inputValue, option) =>
                (option?.label || option?.value || '')
                  .toLowerCase()
                  .includes(inputValue.toLowerCase())
              }
              allowClear
              className="custom-vaccine-input"
              style={{ width: '100%', height: 40 }}
            />
          </Form.Item>

          {/* 2. Manufacturer */}
          <Form.Item
            name="manufacturer"
            label={
              <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                Manufacturer
              </span>
            }
            style={{ marginBottom: 16 }}
          >
            <AutoComplete
              placeholder="Search or enter manufacturer..."
              options={manufacturerOptions}
              filterOption={(inputValue, option) =>
                (option?.label || option?.value || '')
                  .toLowerCase()
                  .includes(inputValue.toLowerCase())
              }
              allowClear
              className="custom-vaccine-input"
              style={{ width: '100%', height: 40 }}
            />
          </Form.Item>

          {/* 3. Dose Number */}
          <Form.Item
            name="dose_number"
            label={
              <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                Dose Number
              </span>
            }
            style={{ marginBottom: 16 }}
          >
            <AutoComplete
              placeholder="Select or enter dose number (e.g. Dose 1)..."
              options={doseNumberOptions}
              filterOption={(inputValue, option) =>
                (option?.label || option?.value || '')
                  .toLowerCase()
                  .includes(inputValue.toLowerCase())
              }
              allowClear
              className="custom-vaccine-input"
              style={{ width: '100%', height: 40 }}
            />
          </Form.Item>

          {/* 4. Vaccine Brand */}
          <Form.Item
            name="vaccine_brand"
            label={
              <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                Vaccine Brand
              </span>
            }
            style={{ marginBottom: 16 }}
          >
            <AutoComplete
              placeholder="Search or enter brand name..."
              options={brandOptions}
              filterOption={(inputValue, option) =>
                (option?.label || option?.value || '')
                  .toLowerCase()
                  .includes(inputValue.toLowerCase())
              }
              allowClear
              className="custom-vaccine-input"
              style={{ width: '100%', height: 40 }}
            />
          </Form.Item>

          {/* 5. Schedule (Matched with Age milestones) */}
          <Form.Item
            name="schedule"
            label={
              <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                Schedule (Age) <span style={{ color: '#EF4444' }}>*</span>
              </span>
            }
            rules={[{ required: true, message: 'Please select schedule age' }]}
            style={{ marginBottom: 24 }}
          >
            <AutoComplete
              placeholder="Select age schedule (e.g. 6 Weeks, 9-12 months)..."
              options={scheduleOptions}
              filterOption={(inputValue, option) =>
                (option?.label || option?.value || '')
                  .toLowerCase()
                  .includes(inputValue.toLowerCase())
              }
              allowClear
              className="custom-vaccine-input"
              style={{ width: '100%', height: 40 }}
            />
          </Form.Item>

          {/* Action Footer Buttons Aligned at Bottom */}
          <div style={{ marginTop: 'auto', paddingTop: 20, borderTop: '1px solid #E2E8F0', display: 'flex', gap: 12 }}>
            <Button
              onClick={onClose}
              style={{
                flex: 1,
                borderRadius: 8,
                height: 40,
                fontWeight: 600,
                color: '#475569',
                borderColor: '#CBD5E1',
                fontSize: 13,
                backgroundColor: '#FFFFFF',
              }}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              style={{
                flex: 1,
                backgroundColor: '#0052CC',
                borderRadius: 8,
                height: 40,
                fontWeight: 600,
                fontSize: 13,
                border: 'none',
                boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
              }}
            >
              Save
            </Button>
          </div>
        </Form>
      </div>

      {/* Global CSS tweaks for clean input borders & rounded styling */}
      <style>{`
        .custom-vaccine-input .ant-select-selector {
          border-radius: 8px !important;
          border-color: #CBD5E1 !important;
          height: 40px !important;
          display: flex !important;
          align-items: center !important;
          font-size: 13.5px !important;
        }
        .custom-vaccine-input .ant-select-selector:hover {
          border-color: #94A3B8 !important;
        }
        .custom-vaccine-input.ant-select-focused .ant-select-selector {
          border-color: #3B82F6 !important;
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.15) !important;
        }
        .custom-vaccine-input .ant-select-selection-placeholder {
          color: #94A3B8 !important;
          font-size: 13px !important;
        }
      `}</style>
    </Drawer>
  );
};

export default AddVaccinationform;