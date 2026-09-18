import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Button, Drawer, Form, message, AutoComplete, Spin, Select } from 'antd';
import { CloseOutlined, ThunderboltFilled } from '@ant-design/icons';
import axios from 'axios';
import {
  getMilestoneLabel,
  defaultMilestoneForSeq,
  VACCINATION_ROUTES,
  VACCINATION_SITES,
} from './vaccinationUtils';
import { getVaccinationRecommendations } from '../../../services/vaccinationService';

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
  const [autofilling, setAutofilling] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [rawVaccines, setRawVaccines] = useState([]);
  const [rawManufacturers, setRawManufacturers] = useState([]);
  const [rawBrands, setRawBrands] = useState([]);
  const [vaccineOptions, setVaccineOptions] = useState([]);
  const [manufacturerOptions, setManufacturerOptions] = useState([]);
  const [brandOptions, setBrandOptions] = useState([]);
  const [doseNumberOptions, setDoseNumberOptions] = useState(DEFAULT_DOSE_NUMBERS);
  const [scheduleOptions, setScheduleOptions] = useState(DEFAULT_SCHEDULES);

  const autofillRecordsRef = useRef([]);
  const autofillMetadataRef = useRef({ route: "IM", site: "left_arm" });
  const debounceTimerRef = useRef(null);

  const onClose = () => {
    form.resetFields();
    autofillRecordsRef.current = [];
    autofillMetadataRef.current = { route: "IM", site: "left_arm" };
    setRecommendations([]);
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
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
      const routeStr = values.route_of_administration || autofillMetadataRef.current.route || "IM";
      const siteStr = autofillMetadataRef.current.site || "left_arm";
      const prescriptionStr = values.prescription || vaccineName || "";

      const milestoneRule = parseMilestone(scheduleStr);
      let targetSequence = parseInt(String(doseNumberStr).replace(/[^0-9]/g, ""), 10) || 1;

      // 1. Resolve or structure Vaccine
      let vaccinePayload;
      const matchedVaccine = rawVaccines.find(
        (v) => (v.name || '').toLowerCase() === (vaccineName || '').toLowerCase()
      );

      let existingDose = null;
      if (matchedVaccine && matchedVaccine.id) {
        vaccinePayload = { id: matchedVaccine.id };
        try {
          const dosesRes = await axios.get(`/apiV1/vaccination/doses/?vaccine=${matchedVaccine.id}`);
          const dosesList = dosesRes.data?.data || dosesRes.data?.results || dosesRes.data || [];
          existingDose = dosesList.find((d) => Number(d.sequence) === targetSequence);
        } catch (err) {
          console.warn("Could not verify dose sequence:", err);
        }
      } else {
        vaccinePayload = {
          name: vaccineName,
          short_name: (vaccineName || '').substring(0, 8),
          description: vaccineType || "Standard vaccination",
          gender: "all",
          is_mandatory: true,
        };
      }

      // 2. Resolve or structure Manufacturer
      let manufacturerPayload = null;
      let resolvedMfrId = null;
      if (manufacturerName) {
        const matchedMfr = rawManufacturers.find(
          (m) => (m.name || m.m_name || '').toLowerCase() === (manufacturerName || '').toLowerCase()
        );
        if (matchedMfr && matchedMfr.id) {
          manufacturerPayload = { id: matchedMfr.id };
          resolvedMfrId = matchedMfr.id;
        } else {
          manufacturerPayload = {
            name: manufacturerName,
            country: "India",
            website: "https://welldonehealth.in",
          };
        }
      }

      // 3. Resolve or structure Brand
      let brandPayload = null;
      let resolvedBrandId = null;
      if (vaccineBrandName) {
        const matchedBrand = rawBrands.find(
          (b) => (b.name || '').toLowerCase() === (vaccineBrandName || '').toLowerCase()
        );
        if (matchedBrand && matchedBrand.id) {
          brandPayload = { id: matchedBrand.id };
          resolvedBrandId = matchedBrand.id;
        } else {
          brandPayload = {
            name: vaccineBrandName,
          };
        }
      }

      let res = null;

      if (existingDose) {
        // Dose already exists in master catalog — do not call /setup/ to avoid uniqueness errors
        res = {
          data: {
            status: true,
            message: "Vaccine dose added to schedule successfully!",
            data: {
              vaccine: { id: matchedVaccine.id, name: matchedVaccine.name },
              dose: { id: existingDose.id, sequence: existingDose.sequence },
              manufacturer: resolvedMfrId ? { id: resolvedMfrId } : null,
              brand: resolvedBrandId ? { id: resolvedBrandId } : null,
            },
          },
        };
        message.success("Vaccine dose added to schedule successfully!");
      } else {
        // Add custom vaccine for this patient via POST /apiV1/vaccination/custom-vaccine/
        const customPayload = {
          patient: Number(patientId),
          vaccine_name: vaccineName,
          dose_name: `${vaccineName} ${doseNumberStr}`,
          due_date: new Date().toISOString().split("T")[0],
          route: routeStr || "IM",
          site: siteStr || "left_arm",
          remarks: prescriptionStr ? `Prescription: ${prescriptionStr}` : "",
        };

        try {
          res = await axios.post(`/apiV1/vaccination/custom-vaccine/`, customPayload);
          message.success("Custom vaccine scheduled for patient successfully!");
        } catch (customErr) {
          console.warn("Could not add custom-vaccine:", customErr);
          // If custom vaccine already exists or returned error, notify doctor
          throw customErr;
        }
      }

      if (onSaveSuccess) {
        await onSaveSuccess({
          name: vaccineName,
          doseNumber: targetSequence,
          brand: vaccineBrandName,
          manufacturer: manufacturerName,
          schedule: scheduleStr,
          route: routeStr,
          site: siteStr,
          prescription: prescriptionStr,
          notes: prescriptionStr ? `Prescription: ${prescriptionStr}` : "",
          backendData: res?.data,
        });
      }
      form.resetFields();
      setOpen(false);
    } catch (error) {
      console.error("Add vaccination error:", error);
      const errData = error?.response?.data;
      let errorMsg = "Failed to save vaccination data.";
      if (typeof errData === "string") {
        errorMsg = errData;
      } else if (typeof errData === "object" && errData !== null) {
        if (errData.detail) errorMsg = errData.detail;
        else if (errData.message) errorMsg = errData.message;
        else if (errData.non_field_errors) errorMsg = Array.isArray(errData.non_field_errors) ? errData.non_field_errors.join(", ") : errData.non_field_errors;
        else if (errData.name) errorMsg = Array.isArray(errData.name) ? errData.name.join(", ") : errData.name;
        else {
          const firstKey = Object.keys(errData)[0];
          if (firstKey) {
            const firstVal = errData[firstKey];
            errorMsg = `${firstKey}: ${Array.isArray(firstVal) ? firstVal.join(", ") : firstVal}`;
          }
        }
      }
      message.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommendations = async () => {
    if (!patientId) return;
    setLoadingRecs(true);
    try {
      const data = await getVaccinationRecommendations(patientId);
      const recs = data?.data?.recommendations || [];
      setRecommendations(recs);
    } catch (err) {
      console.warn("Could not fetch ML recommendations:", err);
      setRecommendations([]);
    } finally {
      setLoadingRecs(false);
    }
  };

  const handleApplyRecommendation = (rec) => {
    if (!rec) return;
    const vaccineName = rec.vaccine?.name || "";
    const doseName = rec.dose?.name || (rec.dose?.sequence ? `Dose ${rec.dose.sequence}` : "Dose 1");
    let scheduleStr = "";
    if (rec.scheduled_age) {
      if (rec.scheduled_age.type === "birth" || rec.scheduled_age.value === "0" || rec.scheduled_age.value === 0) {
        scheduleStr = "Birth";
      } else {
        const val = rec.scheduled_age.value;
        const type = rec.scheduled_age.type || "week";
        scheduleStr = getMilestoneLabel(type, val);
      }
    }
    const brandName = rec.brand?.name || "";
    const mfrName = rec.manufacturer?.name || "";
    const route = rec.route || "IM";
    const site = rec.site || "left_arm";

    autofillMetadataRef.current = { route, site };

    const updateFields = {
      product_name: vaccineName,
      dose_number: doseName,
      route_of_administration: route,
      site: site,
    };
    if (scheduleStr) updateFields.schedule = scheduleStr;
    if (brandName) updateFields.vaccine_brand = brandName;
    if (mfrName) updateFields.manufacturer = mfrName;

    form.setFieldsValue(updateFields);

    if (mfrName) {
      setManufacturerOptions((prev) =>
        prev.some((o) => (o.value || '').toLowerCase() === mfrName.toLowerCase())
          ? prev
          : [{ value: mfrName, label: mfrName }, ...prev]
      );
    }
    if (brandName) {
      setBrandOptions((prev) =>
        prev.some((o) => (o.value || '').toLowerCase() === brandName.toLowerCase())
          ? prev
          : [{ value: brandName, label: brandName }, ...prev]
      );
    }
    if (scheduleStr) {
      setScheduleOptions((prev) =>
        prev.some((o) => (o.value || '').toLowerCase() === scheduleStr.toLowerCase())
          ? prev
          : [{ value: scheduleStr, label: scheduleStr }, ...prev]
      );
    }

    message.success({
      content: `Applied recommended details for ${vaccineName}`,
      key: "rec-applied-msg",
      duration: 2,
    });
  };

  useEffect(() => {
    if (open) {
      fetchVaccines();
      fetchManufacturers();
      fetchBrands();
      if (patientId) {
        fetchRecommendations();
      }
    }
  }, [open, patientId]);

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
      const apiItems = apiData.map((m) => ({
        value: m.name,
        label: `${m.name} ${m.country ? `(${m.country})` : ''}`,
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

  const fallbackDoseSequenceCheck = async (vaccineName) => {
    const matched = rawVaccines.find(
      (v) => (v.name || '').toLowerCase() === (vaccineName || '').toLowerCase()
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

  const fetchAutofill = useCallback(async (vaccineName) => {
    if (!vaccineName || !vaccineName.trim()) return;
    const cleanName = vaccineName.trim();
    setAutofilling(true);
    try {
      const res = await axios.get(
        `/apiV1/vaccination/vaccines/autofill/?search=${encodeURIComponent(cleanName)}`
      );
      const payloadData = res.data?.data !== undefined ? res.data.data : res.data;

      let records = [];
      let mfrList = [];
      let brandList = [];

      if (payloadData && typeof payloadData === 'object' && Array.isArray(payloadData.doses)) {
        records = payloadData.doses;
        mfrList = payloadData.manufacturers || [];
        brandList = payloadData.brands || [];
      } else if (Array.isArray(payloadData)) {
        records = payloadData;
      } else if (payloadData && typeof payloadData === 'object') {
        records = [payloadData];
      }

      if (records.length > 0 || mfrList.length > 0 || brandList.length > 0) {
        autofillRecordsRef.current = records;

        // Populate dose options dynamically if the response contains doses
        const dynamicDoseOptions = records
          .map((r) => {
            const val = r.dose || r.dose_name || (r.sequence ? `Dose ${r.sequence}` : null);
            return val ? { value: val, label: val } : null;
          })
          .filter(Boolean);

        if (dynamicDoseOptions.length > 0) {
          const seen = new Set();
          const mergedDoses = [...dynamicDoseOptions, ...DEFAULT_DOSE_NUMBERS].filter((item) => {
            const k = item.value.toLowerCase();
            if (seen.has(k)) return false;
            seen.add(k);
            return true;
          });
          setDoseNumberOptions(mergedDoses);
        }

        const primary = records[0] || {};
        const doseStr =
          primary.dose ||
          primary.dose_name ||
          (primary.sequence ? `Dose ${primary.sequence}` : "Dose 1");

        let scheduleStr = primary.schedule || primary.age || primary.age_schedule;
        if (!scheduleStr && primary.age_value !== undefined && primary.age_type) {
          scheduleStr = getMilestoneLabel(primary.age_type, primary.age_value);
        }
        if (!scheduleStr && primary.sequence) {
          scheduleStr = defaultMilestoneForSeq(primary.sequence);
        }

        const mfrStr =
          (mfrList.length > 0 ? (typeof mfrList[0] === 'object' ? mfrList[0]?.name : mfrList[0]) : null) ||
          (typeof primary.manufacturer === 'object'
            ? (primary.manufacturer?.name || primary.manufacturer?.m_name)
            : primary.manufacturer) || primary.manufacturer_name || "";

        const brandStr =
          (brandList.length > 0 ? (typeof brandList[0] === 'object' ? brandList[0]?.name : brandList[0]) : null) ||
          (typeof primary.brand === 'object'
            ? primary.brand?.name
            : primary.brand) || primary.brand_name || primary.vaccine_brand || "";

        const routeStr = primary.route || primary.route_of_administration || "IM";
        const siteStr = primary.site || primary.injection_site || "left_arm";

        autofillMetadataRef.current = {
          route: routeStr,
          site: siteStr,
        };

        const updateFields = {};
        if (doseStr) updateFields.dose_number = doseStr;
        if (scheduleStr) updateFields.schedule = scheduleStr;
        if (mfrStr) updateFields.manufacturer = mfrStr;
        if (brandStr) updateFields.vaccine_brand = brandStr;

        form.setFieldsValue(updateFields);

        // Include any newly returned strings into their respective options
        if (mfrList.length > 0) {
          setManufacturerOptions((prev) => {
            const names = mfrList.map((m) => (typeof m === 'object' ? m.name : m)).filter(Boolean);
            const seen = new Set(prev.map((p) => (p.value || '').toLowerCase()));
            const newOpts = names.filter((n) => !seen.has(n.toLowerCase())).map((n) => ({ value: n, label: n }));
            return [...newOpts, ...prev];
          });
        } else if (mfrStr) {
          setManufacturerOptions((prev) =>
            prev.some((o) => (o.value || '').toLowerCase() === mfrStr.toLowerCase())
              ? prev
              : [{ value: mfrStr, label: mfrStr }, ...prev]
          );
        }

        if (brandList.length > 0) {
          setBrandOptions((prev) => {
            const names = brandList.map((b) => (typeof b === 'object' ? b.name : b)).filter(Boolean);
            const seen = new Set(prev.map((p) => (p.value || '').toLowerCase()));
            const newOpts = names.filter((n) => !seen.has(n.toLowerCase())).map((n) => ({ value: n, label: n }));
            return [...newOpts, ...prev];
          });
        } else if (brandStr) {
          setBrandOptions((prev) =>
            prev.some((o) => (o.value || '').toLowerCase() === brandStr.toLowerCase())
              ? prev
              : [{ value: brandStr, label: brandStr }, ...prev]
          );
        }
        if (scheduleStr) {
          setScheduleOptions((prev) =>
            prev.some((o) => (o.value || '').toLowerCase() === scheduleStr.toLowerCase())
              ? prev
              : [{ value: scheduleStr, label: scheduleStr }, ...prev]
          );
        }

        message.success({
          content: `Auto-filled details for ${cleanName}`,
          key: "vaccine-autofill-msg",
          duration: 2,
        });
      } else {
        await fallbackDoseSequenceCheck(cleanName);
      }
    } catch (err) {
      console.warn("Autofill API error, falling back to standard lookup:", err);
      await fallbackDoseSequenceCheck(cleanName);
    } finally {
      setAutofilling(false);
    }
  }, [form, rawVaccines]);

  const handleVaccineSelect = (val) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    fetchAutofill(val);
  };

  const handleVaccineInputChange = (val) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    if (val && val.trim().length >= 2) {
      debounceTimerRef.current = setTimeout(() => {
        fetchAutofill(val);
      }, 400);
    }
  };

  const handleDoseSelect = (selectedDose) => {
    const records = autofillRecordsRef.current || [];
    if (records.length === 0) return;
    const matched = records.find((r) => {
      const label = r.dose || r.dose_name || (r.sequence ? `Dose ${r.sequence}` : '');
      return label.toLowerCase() === (selectedDose || '').toLowerCase();
    });
    if (matched) {
      let scheduleStr = matched.schedule || matched.age || matched.age_schedule;
      if (!scheduleStr && matched.age_value !== undefined && matched.age_type) {
        scheduleStr = getMilestoneLabel(matched.age_type, matched.age_value);
      }
      const mfrStr =
        (typeof matched.manufacturer === 'object'
          ? (matched.manufacturer?.name || matched.manufacturer?.m_name)
          : matched.manufacturer) || matched.manufacturer_name;
      const brandStr =
        (typeof matched.brand === 'object'
          ? matched.brand?.name
          : matched.brand) || matched.brand_name || matched.vaccine_brand;

      const updateFields = {};
      if (scheduleStr) updateFields.schedule = scheduleStr;
      if (mfrStr) updateFields.manufacturer = mfrStr;
      if (brandStr) updateFields.vaccine_brand = brandStr;
      form.setFieldsValue(updateFields);

      if (matched.route) autofillMetadataRef.current.route = matched.route;
      if (matched.site) autofillMetadataRef.current.site = matched.site;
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
        <div style={{ height: 1, backgroundColor: '#E2E8F0', marginTop: 16, marginBottom: 16 }} />

        {/* ML Smart Recommendations Quick-Fill Chips */}
        {loadingRecs ? (
          <div style={{ marginBottom: 16, padding: '10px 12px', background: '#F8FAFC', border: '1px dashed #CBD5E1', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Spin size="small" />
            <span style={{ fontSize: 12, color: '#64748B' }}>Fetching AI recommendations for this patient...</span>
          </div>
        ) : recommendations && recommendations.length > 0 ? (
          <div style={{ marginBottom: 18, padding: '12px 14px', background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#166534', display: 'flex', alignItems: 'center', gap: 6 }}>
                <ThunderboltFilled style={{ color: '#16A34A', fontSize: 13 }} /> Recommended Next Doses
              </span>
              <span style={{ fontSize: 11, color: '#15803D', fontWeight: 500 }}>Click to quick-fill</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {recommendations.slice(0, 5).map((rec, idx) => {
                const isOverdue = rec.timing?.is_overdue || rec.timing?.category === 'overdue';
                const isDue = rec.timing?.is_due || rec.timing?.category === 'due';
                const badge = isOverdue
                  ? { bg: '#FEE2E2', border: '#FCA5A5', text: '#991B1B', label: 'Overdue' }
                  : isDue
                  ? { bg: '#FEF3C7', border: '#FCD34D', text: '#92400E', label: 'Due' }
                  : { bg: '#E0E7FF', border: '#C7D2FE', text: '#3730A3', label: 'Upcoming' };

                const doseLabel = rec.dose?.name || (rec.dose?.sequence ? `${rec.vaccine?.name} D${rec.dose.sequence}` : rec.vaccine?.name);

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleApplyRecommendation(rec)}
                    title={`Click to autofill ${rec.vaccine?.name} (${rec.dose?.name})`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '4px 10px',
                      borderRadius: 6,
                      background: '#FFFFFF',
                      border: '1px solid #D1D5DB',
                      cursor: 'pointer',
                      fontSize: 12,
                      fontWeight: 600,
                      color: '#1F2937',
                      transition: 'all 0.15s ease',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#16A34A';
                      e.currentTarget.style.backgroundColor = '#DCFCE7';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#D1D5DB';
                      e.currentTarget.style.backgroundColor = '#FFFFFF';
                    }}
                  >
                    <span>{doseLabel}</span>
                    <span
                      style={{
                        fontSize: 10,
                        padding: '1px 5px',
                        borderRadius: 4,
                        background: badge.bg,
                        border: `1px solid ${badge.border}`,
                        color: badge.text,
                        fontWeight: 700,
                        lineHeight: '13px',
                      }}
                    >
                      {badge.label}
                    </span>
                    {rec.ml_score !== undefined && rec.ml_score !== null ? (
                      <span
                        style={{
                          fontSize: 10,
                          padding: '1px 4px',
                          borderRadius: 4,
                          background: '#ECFDF5',
                          color: '#047857',
                          fontWeight: 700,
                          lineHeight: '13px',
                        }}
                        title={`Model recommendation score: ${Math.round(rec.ml_score * 100)}%`}
                      >
                        {Math.round(rec.ml_score * 100)}%
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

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
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                  Vaccine Name <span style={{ color: '#EF4444' }}>*</span>
                </span>
                {autofilling && (
                  <span style={{ fontSize: 11, color: '#0052CC', display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 500 }}>
                    <Spin size="small" /> Auto-filling...
                  </span>
                )}
              </div>
            }
            rules={[{ required: true, message: 'Please enter vaccine name' }]}
            style={{ marginBottom: 16 }}
          >
            <AutoComplete
              placeholder="Search or enter vaccine name..."
              options={vaccineOptions}
              onSelect={handleVaccineSelect}
              onChange={handleVaccineInputChange}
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
              onSelect={handleDoseSelect}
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

          {/* 6. Route & Site (2 Columns) */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
            <Form.Item
              name="route_of_administration"
              label={
                <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                  Route
                </span>
              }
              initialValue="IM"
              style={{ marginBottom: 0 }}
            >
              <Select
                placeholder="Select route..."
                style={{ height: 40, width: '100%' }}
                className="custom-vaccine-input"
                options={VACCINATION_ROUTES}
              />
            </Form.Item>

            <Form.Item
              name="site"
              label={
                <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                  Site
                </span>
              }
              initialValue="left_arm"
              style={{ marginBottom: 0 }}
            >
              <Select
                placeholder="Select site..."
                style={{ height: 40, width: '100%' }}
                className="custom-vaccine-input"
                options={VACCINATION_SITES}
              />
            </Form.Item>
          </div>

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