import React, { useEffect, useState } from 'react';
import { Button, Modal, Form, Input, message, AutoComplete } from 'antd';
import { CloseOutlined } from '@ant-design/icons';
import axios from 'axios';

const DEFAULT_VACCINES = [
  { value: "Oral Cholera Vaccine", label: "Oral Cholera Vaccine" },
  { value: "Tuberculosis (BCG)", label: "Tuberculosis (BCG)" },
  { value: "Hepatitis B", label: "Hepatitis B (Hep B)" },
  { value: "Polio (OPV / IPV)", label: "Polio (OPV / IPV)" },
  { value: "DTP (Diphtheria, Tetanus, Pertussis)", label: "DTP" },
  { value: "Hib (Haemophilus influenzae type b)", label: "Hib" },
  { value: "Pneumococcal (PCV)", label: "Pneumococcal (PCV)" },
  { value: "Pentavalent", label: "Pentavalent (DTP+HepB+Hib)" },
  { value: "Rotavirus", label: "Rotavirus Vaccine" },
  { value: "MMR", label: "MMR (Measles, Mumps, Rubella)" },
  { value: "Typhoid", label: "Typhoid Conjugate Vaccine (TCV)" },
  { value: "Hepatitis A", label: "Hepatitis A" },
  { value: "Varicella", label: "Varicella (Chickenpox)" },
  { value: "HPV", label: "HPV (Human Papillomavirus)" },
  { value: "Influenza", label: "Influenza (Flu)" },
];

const DEFAULT_MANUFACTURERS = [
  { value: "Shantha Biotechnics", label: "Shantha Biotechnics" },
  { value: "Serum Institute of India", label: "Serum Institute of India (SII)" },
  { value: "Bharat Biotech", label: "Bharat Biotech" },
  { value: "GlaxoSmithKline", label: "GlaxoSmithKline (GSK)" },
  { value: "Sanofi Pasteur", label: "Sanofi Pasteur" },
  { value: "Biological E. Limited", label: "Biological E. Limited" },
  { value: "Panacea Biotec", label: "Panacea Biotec" },
  { value: "Pfizer", label: "Pfizer" },
  { value: "Zydus Lifesciences", label: "Zydus Lifesciences" },
  { value: "Merck & Co. (MSD)", label: "Merck & Co. (MSD)" },
  { value: "Indian Immunologicals Limited", label: "Indian Immunologicals Limited" },
];

const DEFAULT_BRANDS = [
  { value: "Rabivax-S", label: "Rabivax-S" },
  { value: "Shanchol", label: "Shanchol" },
  { value: "Tubervac", label: "Tubervac (BCG)" },
  { value: "GeneVac-B", label: "GeneVac-B (Hep B)" },
  { value: "BOPV", label: "BOPV (Polio)" },
  { value: "Triple Antigen", label: "Triple Antigen (DTP)" },
  { value: "HibPRO", label: "HibPRO (Hib)" },
  { value: "Prevenar 13", label: "Prevenar 13 (PCV)" },
  { value: "Easyfour", label: "Easyfour / Easyfive" },
  { value: "Rotavac", label: "Rotavac" },
  { value: "Rotasiil", label: "Rotasiil" },
  { value: "Tresivac", label: "Tresivac (MMR)" },
  { value: "Priorix", label: "Priorix (MMR)" },
  { value: "Typbar TCV", label: "Typbar TCV" },
  { value: "Havrix", label: "Havrix (Hep A)" },
  { value: "Variped", label: "Variped (Varicella)" },
  { value: "Gardasil", label: "Gardasil (HPV)" },
  { value: "Fluarix", label: "Fluarix (Flu)" },
  { value: "Boostrix", label: "Boostrix (Tdap)" },
];

const DEFAULT_VACCINE_TYPES = [
  { value: "Oral Cholera Vaccine", label: "Oral Cholera Vaccine" },
  { value: "Oral Suspension / Drops", label: "Oral Suspension / Drops" },
  { value: "Injectable Suspension", label: "Injectable Suspension" },
  { value: "Lyophilized Powder", label: "Lyophilized Powder" },
  { value: "Tuberculosis", label: "Tuberculosis" },
  { value: "Hepatitis B", label: "Hepatitis B" },
  { value: "Polio", label: "Polio" },
  { value: "Rotavirus", label: "Rotavirus" },
  { value: "MMR", label: "MMR" },
  { value: "Typhoid", label: "Typhoid" },
  { value: "Influenza", label: "Influenza" },
];

const DEFAULT_DOSE_NUMBERS = [
  { value: "Dose 1", label: "Dose 1" },
  { value: "Dose 2", label: "Dose 2" },
  { value: "Dose 3", label: "Dose 3" },
  { value: "Dose 4", label: "Dose 4" },
  { value: "Dose 5", label: "Dose 5" },
  { value: "Booster 1", label: "Booster 1" },
  { value: "Booster 2", label: "Booster 2" },
];

const DEFAULT_SCHEDULES = [
  { value: "At Birth", label: "At Birth" },
  { value: "6 weeks", label: "6 weeks" },
  { value: "10 weeks", label: "10 weeks" },
  { value: "14 weeks", label: "14 weeks" },
  { value: "18 weeks", label: "18 weeks" },
  { value: "6 months", label: "6 months" },
  { value: "9 months", label: "9 months" },
  { value: "12 months", label: "12 months" },
  { value: "15 months", label: "15 months" },
  { value: "2 years", label: "2 years" },
  { value: "5 years", label: "5 years" },
];

const DEFAULT_ROUTES = [
  { value: "Oral", label: "Oral" },
  { value: "Intramuscular (IM)", label: "Intramuscular (IM)" },
  { value: "Subcutaneous (SC)", label: "Subcutaneous (SC)" },
  { value: "Intradermal (ID)", label: "Intradermal (ID)" },
  { value: "Nasal", label: "Nasal" },
];

const AddVaccinationform = ({ open, setOpen, patientId, onSaveSuccess }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [rawVaccines, setRawVaccines] = useState([]);
  const [rawManufacturers, setRawManufacturers] = useState([]);
  const [rawBrands, setRawBrands] = useState([]);
  const [vaccineOptions, setVaccineOptions] = useState(DEFAULT_VACCINES);
  const [manufacturerOptions, setManufacturerOptions] = useState(DEFAULT_MANUFACTURERS);
  const [brandOptions, setBrandOptions] = useState(DEFAULT_BRANDS);
  const [vaccineTypeOptions, setVaccineTypeOptions] = useState(DEFAULT_VACCINE_TYPES);
  const [doseNumberOptions, setDoseNumberOptions] = useState(DEFAULT_DOSE_NUMBERS);
  const [scheduleOptions, setScheduleOptions] = useState(DEFAULT_SCHEDULES);
  const [routeOptions, setRouteOptions] = useState(DEFAULT_ROUTES);
  const [prescriptionOptions, setPrescriptionOptions] = useState(DEFAULT_VACCINES);

  const onClose = () => {
    form.resetFields();
    setOpen(false);
  };

  const parseMilestone = (milestoneStr) => {
    if (!milestoneStr || milestoneStr.toLowerCase().includes("birth")) {
      return { age_value: 0, age_type: "birth" };
    }
    const num = parseInt(milestoneStr.replace(/[^0-9]/g, ""), 10) || 0;
    const lower = milestoneStr.toLowerCase();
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

      const mergedMap = new Map();
      DEFAULT_VACCINES.forEach(item => mergedMap.set(item.value.toLowerCase(), item));
      apiItems.forEach(item => mergedMap.set(item.value.toLowerCase(), item));
      const finalVaccines = Array.from(mergedMap.values());
      setVaccineOptions(finalVaccines);
      setPrescriptionOptions(finalVaccines);
      setVaccineTypeOptions((prev) => {
        const mergedTypes = new Map();
        DEFAULT_VACCINE_TYPES.forEach(item => mergedTypes.set(item.value.toLowerCase(), item));
        apiItems.forEach(item => mergedTypes.set(item.value.toLowerCase(), item));
        return Array.from(mergedTypes.values());
      });
    } catch (error) {
      setVaccineOptions(DEFAULT_VACCINES);
      setPrescriptionOptions(DEFAULT_VACCINES);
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

      const mergedMap = new Map();
      DEFAULT_MANUFACTURERS.forEach(item => mergedMap.set(item.value.toLowerCase(), item));
      apiItems.forEach(item => mergedMap.set(item.value.toLowerCase(), item));
      setManufacturerOptions(Array.from(mergedMap.values()));
    } catch (error) {
      setManufacturerOptions(DEFAULT_MANUFACTURERS);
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

      const mergedMap = new Map();
      DEFAULT_BRANDS.forEach(item => mergedMap.set(item.value.toLowerCase(), item));
      apiItems.forEach(item => mergedMap.set(item.value.toLowerCase(), item));
      setBrandOptions(Array.from(mergedMap.values()));
    } catch (error) {
      setBrandOptions(DEFAULT_BRANDS);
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
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      closable={false}
      width={470}
      centered
      destroyOnClose
      styles={{
        content: {
          padding: 0,
          borderRadius: 16,
          overflow: 'hidden',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
          border: '1px solid #E2E8F0',
        },
      }}
    >
      <div style={{ padding: '20px 24px', backgroundColor: '#FFFFFF' }}>
        {/* Header with Circular (X) Button and Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              width: 30,
              height: 30,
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
              fontSize: 16,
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
        <div style={{ height: 1, backgroundColor: '#E2E8F0', marginTop: 16, marginBottom: 18 }} />

        {/* Form Fields matching the Figma Design Exactly */}
        <Form
          name="addVaccinationModalForm"
          form={form}
          onFinish={addDrugHandler}
          layout="vertical"
          requiredMark={false}
          style={{ width: '100%' }}
        >
          {/* 1. Product Name * */}
          <Form.Item
            name="product_name"
            label={
              <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                Product Name <span style={{ color: '#EF4444' }}>*</span>
              </span>
            }
            rules={[{ required: true, message: 'Please enter product name' }]}
            style={{ marginBottom: 14 }}
          >
            <AutoComplete
              placeholder="Search or enter product name...."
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

          {/* 2. Manufacture */}
          <Form.Item
            name="manufacturer"
            label={
              <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                Manufacture
              </span>
            }
            style={{ marginBottom: 14 }}
          >
            <AutoComplete
              placeholder="Search or enter product name...."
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

          {/* 3. Vaccine Type * */}
          <Form.Item
            name="vaccine_type"
            label={
              <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                Vaccine Type <span style={{ color: '#EF4444' }}>*</span>
              </span>
            }
            rules={[{ required: true, message: 'Please enter or select vaccine type' }]}
            style={{ marginBottom: 14 }}
          >
            <AutoComplete
              placeholder="Select drug form...."
              options={vaccineTypeOptions}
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

          {/* 4. Vaccine Brand * */}
          <Form.Item
            name="vaccine_brand"
            label={
              <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                Vaccine Brand <span style={{ color: '#EF4444' }}>*</span>
              </span>
            }
            rules={[{ required: true, message: 'Please enter or select vaccine brand' }]}
            style={{ marginBottom: 14 }}
          >
            <AutoComplete
              placeholder="Search or enter composition name...."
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

          {/* 5. Dose Number */}
          <Form.Item
            name="dose_number"
            label={
              <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                Dose Number
              </span>
            }
            style={{ marginBottom: 14 }}
          >
            <AutoComplete
              placeholder="Enter shedule"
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

          {/* 6. Schedule */}
          <Form.Item
            name="schedule"
            label={
              <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                Schedule
              </span>
            }
            style={{ marginBottom: 14 }}
          >
            <AutoComplete
              placeholder="Enter therapeutic class"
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

          {/* 7. Route of Administration */}
          <Form.Item
            name="route_of_administration"
            label={
              <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                Route of Administration
              </span>
            }
            style={{ marginBottom: 14 }}
          >
            <AutoComplete
              placeholder="Enter therapeutic class"
              options={routeOptions}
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

          {/* 8. Prescription */}
          <Form.Item
            name="prescription"
            label={
              <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                Prescription
              </span>
            }
            style={{ marginBottom: 20 }}
          >
            <AutoComplete
              placeholder="Enter therapeutic class"
              options={prescriptionOptions}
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

          {/* Action Footer Buttons (Cancel & ADD / Save Aligned to Left) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6 }}>
            <Button
              onClick={onClose}
              style={{
                borderRadius: 8,
                height: 38,
                padding: '0 20px',
                fontWeight: 500,
                color: '#334155',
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
                backgroundColor: '#0052CC',
                borderRadius: 8,
                height: 38,
                padding: '0 26px',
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
    </Modal>
  );
};

export default AddVaccinationform;