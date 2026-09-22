import React, { useEffect, useState, useRef } from "react";
import {
  Drawer,
  Form,
  Input,
  Select,
  Radio,
  DatePicker,
  Button,
  AutoComplete,
  message,
  Row,
  Col,
  Divider,
  Tag,
} from "antd";
import { PlusOutlined, ThunderboltFilled } from "@ant-design/icons";
import dayjs from "dayjs";
import {
  DEFAULT_AGE_MILESTONES,
  VACCINATION_ROUTES,
  VACCINATION_SITES,
  validateVaccinationInput,
} from "./vaccinationUtils";
import {
  getVaccines,
  getVaccinesAutofill,
  getBrands,
  createBrand,
  getManufacturers,
  getVaccinationRecommendations,
  updateVaccinationRecord,
  createCustomVaccine,
} from "../../../services/vaccinationService";
import RecommendationsBanner from "./components/RecommendationsBanner";

const DEFAULT_DOSE_NUMBERS = [
  { value: "Dose 1", label: "Dose 1" },
  { value: "Dose 2", label: "Dose 2" },
  { value: "Dose 3", label: "Dose 3" },
  { value: "Dose 4", label: "Dose 4" },
  { value: "Dose 5", label: "Dose 5" },
  { value: "Birth Dose", label: "Birth Dose (0 dose)" },
  { value: "Booster 1", label: "Booster 1" },
  { value: "Booster 2", label: "Booster 2" },
];

export default function AddVaccinationform({
  open,
  setOpen,
  patientId,
  initialRecommendation = null,
  existingVaccineRows = [],
  onSaveSuccess,
}) {
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const [actionStatus, setActionStatus] = useState("vaccinated"); // "vaccinated" | "scheduled"

  // Recommendations state
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(false);

  // Search & Master Catalog state
  const [vaccineOptions, setVaccineOptions] = useState([]);
  const [rawVaccines, setRawVaccines] = useState([]);
  const [brands, setBrands] = useState([]);
  const [manufacturers, setManufacturers] = useState([]);
  const [activeVaccineId, setActiveVaccineId] = useState(null);
  const [_searchingVaccine, setSearchingVaccine] = useState(false);
  const debounceTimerRef = useRef(null);

  // Helper to build grouped AutoComplete options (Recommended vaccines on top + Master catalog)
  const buildVaccineOptions = (vaccinesList, recsList, query = "") => {
    const q = (query || "").toLowerCase().trim();
    const groups = [];

    // 1. AI Recommended Vaccines group
    const matchedRecs = q
      ? recsList.filter(
          (r) =>
            (r.vaccine?.name || "").toLowerCase().includes(q) ||
            (r.dose?.name || "").toLowerCase().includes(q) ||
            (r.brand?.name || "").toLowerCase().includes(q)
        )
      : recsList;

    if (matchedRecs.length > 0) {
      groups.push({
        label: (
          <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 0", borderBottom: "1px solid #E2E8F0" }}>
            <ThunderboltFilled style={{ color: "#059669", fontSize: 13 }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: "#065F46" }}>
              AI Recommended for this Patient
            </span>
          </div>
        ),
        options: matchedRecs.map((rec) => ({
          value: rec.vaccine?.name,
          label: (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 2px" }}>
              <div>
                <span style={{ fontWeight: 600, color: "#0F172A", fontSize: 13 }}>
                  {rec.vaccine?.name}
                </span>
                <span style={{ fontSize: 11, color: "#64748B", marginLeft: 8 }}>
                  ({rec.dose?.name || "Dose 1"})
                </span>
                {rec.brand?.name && (
                  <span style={{ fontSize: 11, color: "#059669", marginLeft: 6, fontWeight: 500 }}>
                    • {rec.brand.name}
                  </span>
                )}
              </div>
              <Tag
                color={rec.timing?.category === "overdue" ? "error" : "warning"}
                style={{ fontSize: 10, padding: "0 6px", borderRadius: 4, margin: 0, fontWeight: 600 }}
              >
                {rec.timing?.category === "overdue" ? "Overdue" : "Due"}
              </Tag>
            </div>
          ),
          vaccineId: rec.vaccine?.id,
          recommendation: rec,
        })),
      });
    }

    // 2. Standard Catalog group
    const matchedVaccines = q
      ? vaccinesList.filter(
          (v) =>
            (v.name || "").toLowerCase().includes(q) ||
            (v.short_name || "").toLowerCase().includes(q)
        )
      : vaccinesList;

    if (matchedVaccines.length > 0) {
      groups.push({
        label: (
          <div style={{ padding: "4px 0", borderBottom: "1px solid #E2E8F0" }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#64748B" }}>
              Vaccine Master Catalog
            </span>
          </div>
        ),
        options: matchedVaccines.map((v) => ({
          value: v.name,
          label: (
            <div style={{ padding: "3px 2px" }}>
              <span style={{ color: "#1E293B", fontSize: 13 }}>
                {v.name}{v.short_name ? ` (${v.short_name})` : ""}
              </span>
            </div>
          ),
          vaccineId: v.id,
        })),
      });
    }

    return groups;
  };

  // Load recommendations and initial master data when opened
  useEffect(() => {
    if (!open || !patientId) return;

    let isSubscribed = true;
    setLoadingRecs(true);

    const init = async () => {
      try {
        const [recsRes, mfrsList, vacList] = await Promise.allSettled([
          getVaccinationRecommendations(patientId),
          getManufacturers(),
          getVaccines(),
        ]);

        if (!isSubscribed) return;

        let recs = [];
        let vacs = [];

        if (recsRes.status === "fulfilled") {
          recs = recsRes.value?.data?.recommendations || [];
          setRecommendations(recs);
        }
        if (mfrsList.status === "fulfilled") {
          setManufacturers(mfrsList.value || []);
        }
        if (vacList.status === "fulfilled") {
          vacs = vacList.value || [];
          setRawVaccines(vacs);
        }

        setVaccineOptions(buildVaccineOptions(vacs, recs, ""));
      } catch (err) {
        console.warn("Could not load initial data in AddVaccinationform:", err);
      } finally {
        if (isSubscribed) setLoadingRecs(false);
      }
    };

    init();

    // Default form values
    form.setFieldsValue({
      action_status: "vaccinated",
      dose_number: "Dose 1",
      schedule: "Birth",
      administered_on: dayjs(),
      due_date: dayjs(),
      route: "IM",
      site: "left_arm",
    });

    if (initialRecommendation) {
      handleApplyRecommendation(initialRecommendation);
    }

    return () => {
      isSubscribed = false;
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, patientId, initialRecommendation, form]);

  // Handle Vaccine Name Search / Autocomplete
  const handleVaccineSearch = (searchText) => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

    if (!searchText) {
      setVaccineOptions(buildVaccineOptions(rawVaccines, recommendations, ""));
      return;
    }

    debounceTimerRef.current = setTimeout(async () => {
      setSearchingVaccine(true);
      try {
        const results = await getVaccines(searchText);
        const list = Array.isArray(results) ? results : rawVaccines;
        setVaccineOptions(buildVaccineOptions(list, recommendations, searchText));
      } catch (err) {
        console.warn("Error searching vaccines:", err);
        setVaccineOptions(buildVaccineOptions(rawVaccines, recommendations, searchText));
      } finally {
        setSearchingVaccine(false);
      }
    }, 200);
  };

  // Handle Vaccine Selection -> Autofill brands, manufacturer, route, site
  const handleVaccineSelect = async (value, option) => {
    // If user clicked one of the AI Recommended options, apply recommendation immediately
    if (option?.recommendation) {
      handleApplyRecommendation(option.recommendation);
      return;
    }

    const vId = option?.vaccineId;
    setActiveVaccineId(vId || null);

    try {
      const [brandsList, af] = await Promise.allSettled([
        vId ? getBrands(vId) : Promise.resolve([]),
        getVaccinesAutofill(value),
      ]);

      const vBrands = brandsList.status === "fulfilled" ? brandsList.value || [] : [];
      const afData = af.status === "fulfilled" ? af.value : null;

      const mergedBrandsMap = new Map();

      vBrands.forEach((b) => {
        if (b && b.name) {
          mergedBrandsMap.set(b.name.toLowerCase().trim(), {
            id: !isNaN(Number(b.id)) ? Number(b.id) : null,
            name: b.name,
            manufacturer_id: b.manufacturer?.id || (typeof b.manufacturer === "number" ? b.manufacturer : null),
            isDb: true,
          });
        }
      });

      const afBrands = afData?.data?.brands || [];
      afBrands.forEach((b) => {
        if (b && b.name) {
          const key = b.name.toLowerCase().trim();
          if (!mergedBrandsMap.has(key)) {
            mergedBrandsMap.set(key, {
              id: !isNaN(Number(b.id)) ? Number(b.id) : null,
              name: b.name,
              manufacturer_id: b.manufacturer?.id || null,
              isDb: !isNaN(Number(b.id)),
            });
          }
        }
      });

      if (mergedBrandsMap.size === 0) {
        mergedBrandsMap.set(value.toLowerCase(), {
          id: null,
          name: `${value} Standard`,
          isDb: false,
        });
      }

      const finalBrands = Array.from(mergedBrandsMap.values());
      setBrands(finalBrands);

      if (finalBrands.length > 0) {
        const defaultB = finalBrands[0].id !== null ? Number(finalBrands[0].id) : finalBrands[0].name;
        form.setFieldsValue({ brand: defaultB });
        if (finalBrands[0].manufacturer_id) {
          form.setFieldsValue({ manufacturer: Number(finalBrands[0].manufacturer_id) });
        }
      }

      // Set default route and site
      const afDose = afData?.data?.doses?.[0];
      if (afDose) {
        if (afDose.route) form.setFieldsValue({ route: afDose.route });
        if (afDose.site) form.setFieldsValue({ site: afDose.site });
      }
    } catch (e) {
      console.warn("Autofill error:", e);
    }
  };

  // Apply ML Recommendation directly to form
  const handleApplyRecommendation = async (rec) => {
    if (!rec) return;

    const vName = rec.vaccine?.name || "";
    const vId = rec.vaccine?.id;
    const dName = rec.dose?.name || (rec.dose?.sequence ? `Dose ${rec.dose.sequence}` : "Dose 1");
    const route = rec.route || "IM";
    const site = rec.site || "left_arm";

    setActiveVaccineId(vId ? Number(vId) : null);

    // Load brands
    let matchedBrandId = null;
    let matchedMfrId = null;
    if (vId) {
      try {
        const brandsList = await getBrands(vId);
        setBrands(brandsList || []);
        if (rec.brand?.id) {
          matchedBrandId = Number(rec.brand.id);
        } else if (brandsList && brandsList.length > 0) {
          matchedBrandId = Number(brandsList[0].id);
        }
        if (rec.manufacturer?.id) {
          matchedMfrId = Number(rec.manufacturer.id);
        }
      } catch (e) {
        console.warn("Could not load brands for recommendation:", e);
      }
    }

    form.setFieldsValue({
      product_name: vName,
      dose_number: dName,
      route: route,
      site: site,
      brand: matchedBrandId || undefined,
      manufacturer: matchedMfrId || undefined,
      action_status: "vaccinated",
      administered_on: dayjs(),
    });

    setActionStatus("vaccinated");
    message.success(`Applied ${vName} recommendation! Enter batch number to save.`);
  };

  const handleBrandChange = (brandVal) => {
    const selectedBrand = brands.find(
      (b) => (b.id !== null && Number(b.id) === Number(brandVal)) || b.name === brandVal
    );
    if (selectedBrand) {
      const mfrId = typeof selectedBrand.manufacturer === "object"
        ? selectedBrand.manufacturer?.id
        : (selectedBrand.manufacturer || selectedBrand.manufacturer_id);
      if (mfrId) {
        form.setFieldsValue({ manufacturer: Number(mfrId) });
      }
    }
  };

  const handleClose = () => {
    form.resetFields();
    setActiveVaccineId(null);
    setBrands([]);
    setOpen(false);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      const vaccineName = values.product_name;
      const doseNumberStr = values.dose_number || "Dose 1";
      const seq = parseInt(String(doseNumberStr).replace(/[^0-9]/g, ""), 10) || 1;
      const status = values.action_status || actionStatus;
      const route = values.route || "IM";
      const site = values.site || "left_arm";
      const notes = values.notes || "";

      // Check if this dose already exists in patient's chart
      let existingPatientVaccineId = null;
      if (Array.isArray(existingVaccineRows)) {
        for (const row of existingVaccineRows) {
          const rowName = (row.name || "").toLowerCase().trim();
          const targetName = (vaccineName || "").toLowerCase().trim();
          if (rowName === targetName || (row.vaccineId && activeVaccineId && Number(row.vaccineId) === Number(activeVaccineId))) {
            const rowDoses = Object.values(row.doses || {});
            const matchedDose = rowDoses.find((d) => Number(d.sequence) === seq);
            if (matchedDose?.patientVaccineId) {
              existingPatientVaccineId = Number(matchedDose.patientVaccineId);
              break;
            }
          }
        }
      }

      if (status === "vaccinated") {
        const batchNumber = String(values.batch_number || "").trim();
        const adminDate = values.administered_on ? dayjs(values.administered_on).format("YYYY-MM-DD") : dayjs().format("YYYY-MM-DD");
        const mfrId = values.manufacturer ? Number(values.manufacturer) : null;

        const validation = validateVaccinationInput({
          status: "vaccinated",
          batch_number: batchNumber,
          brand: values.brand,
          administered_on: adminDate,
          route,
          site,
        });

        if (!validation.valid) {
          message.error(validation.message);
          setSaving(false);
          return;
        }

        // Resolve or Auto-Provision Brand PK in Backend
        let resolvedBrandId = null;
        const brandVal = values.brand;

        if (typeof brandVal === "number" && !isNaN(brandVal)) {
          resolvedBrandId = brandVal;
        } else if (brandVal) {
          // Check if brand is already in DB by name
          const existingMatch = brands.find(
            (b) => b.isDb && b.name?.toLowerCase().trim() === String(brandVal).toLowerCase().trim()
          );
          if (existingMatch?.id) {
            resolvedBrandId = Number(existingMatch.id);
          } else {
            // Auto-provision brand on-the-fly via POST /apiV1/vaccination/brands/
            try {
              const mfrIdToUse = mfrId || (manufacturers.length > 0 ? Number(manufacturers[0].id) : null);
              const brandPayload = {
                name: String(brandVal).trim(),
              };
              if (activeVaccineId) brandPayload.vaccine = Number(activeVaccineId);
              if (mfrIdToUse) brandPayload.manufacturer = Number(mfrIdToUse);

              const newBrandRes = await createBrand(brandPayload);
              if (newBrandRes && newBrandRes.id) {
                resolvedBrandId = Number(newBrandRes.id);
              }
            } catch (createErr) {
              console.warn("Could not auto-provision brand on backend:", createErr);
              const anyDbBrand = brands.find((b) => b.isDb && b.id);
              if (anyDbBrand) resolvedBrandId = Number(anyDbBrand.id);
            }
          }
        }

        if (existingPatientVaccineId) {
          // Option 1: Using known PatientVaccine PK
          await updateVaccinationRecord({
            patient_vaccine: existingPatientVaccineId,
            brand: resolvedBrandId,
            batch_number: batchNumber,
            route,
            site,
            administered_on: adminDate,
            manufacturer: mfrId,
            notes,
          });
        } else {
          // Option 2: Fallback using Patient + Vaccine + Sequence
          const payload = {
            patient: Number(patientId),
            batch_number: batchNumber,
            route,
            site,
            administered_on: adminDate,
            brand: resolvedBrandId,
            manufacturer: mfrId,
            notes,
          };
          if (activeVaccineId) {
            payload.vaccine = Number(activeVaccineId);
            payload.sequence = seq;
          }
          await updateVaccinationRecord(payload);
        }

        message.success("Vaccination recorded successfully!");
      } else {
        // Scheduled status
        const dueDateStr = values.due_date ? dayjs(values.due_date).format("YYYY-MM-DD") : dayjs().format("YYYY-MM-DD");

        await createCustomVaccine({
          patient: Number(patientId),
          vaccine_name: vaccineName,
          dose_name: `${vaccineName} ${doseNumberStr}`,
          due_date: dueDateStr,
          route,
          site,
          remarks: notes || `Scheduled for ${values.schedule || "milestone"}`,
        });

        message.success("Vaccine scheduled for patient successfully!");
      }

      handleClose();
      if (onSaveSuccess) {
        await onSaveSuccess();
      }
    } catch (err) {
      if (err?.errorFields) return;
      console.error("Add vaccination error:", err);
      const errData = err?.response?.data;
      let errorText = "Failed to add vaccination.";
      if (typeof errData === "string") {
        errorText = errData;
      } else if (typeof errData === "object" && errData !== null) {
        if (errData.detail) errorText = errData.detail;
        else if (errData.message) errorText = errData.message;
        else if (errData.batch_number) errorText = `Batch: ${Array.isArray(errData.batch_number) ? errData.batch_number.join(", ") : errData.batch_number}`;
        else if (errData.brand) errorText = `Brand: ${Array.isArray(errData.brand) ? errData.brand.join(", ") : errData.brand}`;
        else {
          const firstKey = Object.keys(errData)[0];
          if (firstKey) {
            const firstVal = errData[firstKey];
            errorText = `${firstKey}: ${Array.isArray(firstVal) ? firstVal.join(", ") : firstVal}`;
          }
        }
      }
      message.error(errorText);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer
      title={
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <PlusOutlined style={{ color: "#003893" }} />
          <span style={{ fontSize: 18, fontWeight: 700, color: "#003893" }}>
            Add Vaccination
          </span>
        </div>
      }
      width={620}
      open={open}
      onClose={handleClose}
      destroyOnClose
      footer={
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, padding: "10px 0" }}>
          <Button onClick={handleClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            type="primary"
            loading={saving}
            onClick={handleSubmit}
            style={{
              background: "#003893",
              borderColor: "#003893",
              fontWeight: 600,
              padding: "0 24px",
            }}
          >
            {actionStatus === "vaccinated" ? "Save & Administer" : "Schedule Dose"}
          </Button>
        </div>
      }
    >
      {/* 1. ML Recommendations Section (Prominently at Top) */}
      <RecommendationsBanner
        recommendations={recommendations}
        loading={loadingRecs}
        onApply={handleApplyRecommendation}
      />

      <Form form={form} layout="vertical" initialValues={{ action_status: "vaccinated" }}>
        {/* 2. Action Mode Toggle */}
        <Form.Item label={<span style={{ fontWeight: 600, fontSize: 13 }}>Action Mode</span>} name="action_status">
          <Radio.Group
            buttonStyle="solid"
            value={actionStatus}
            onChange={(e) => setActionStatus(e.target.value)}
            style={{ width: "100%", display: "flex" }}
          >
            <Radio.Button value="vaccinated" style={{ flex: 1, textAlign: "center", height: 38, lineHeight: "36px", fontWeight: 600 }}>
              Mark as Administered
            </Radio.Button>
            <Radio.Button value="scheduled" style={{ flex: 1, textAlign: "center", height: 38, lineHeight: "36px", fontWeight: 600 }}>
              Schedule for Later
            </Radio.Button>
          </Radio.Group>
        </Form.Item>

        <Divider style={{ margin: "14px 0" }} />

        {/* 3. Vaccine Name Autocomplete */}
        <Form.Item
          label={<span style={{ fontWeight: 600 }}>Vaccine Name</span>}
          name="product_name"
          rules={[{ required: true, message: "Vaccine name is required" }]}
        >
          <AutoComplete
            options={vaccineOptions}
            onSearch={handleVaccineSearch}
            onSelect={handleVaccineSelect}
            onFocus={() => {
              const currentVal = form.getFieldValue("product_name") || "";
              setVaccineOptions(buildVaccineOptions(rawVaccines, recommendations, currentVal));
            }}
            placeholder="Type or click to choose recommended vaccine..."
            style={{ width: "100%", height: 40 }}
            dropdownMatchSelectWidth={true}
          />
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label={<span style={{ fontWeight: 600 }}>Dose Sequence</span>}
              name="dose_number"
              rules={[{ required: true, message: "Dose sequence is required" }]}
            >
              <Select placeholder="Select dose" style={{ height: 40 }} options={DEFAULT_DOSE_NUMBERS} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label={<span style={{ fontWeight: 600 }}>Milestone / Age Group</span>}
              name="schedule"
            >
              <Select
                placeholder="Select milestone"
                style={{ height: 40 }}
                options={DEFAULT_AGE_MILESTONES.map((m) => ({ value: m, label: m }))}
              />
            </Form.Item>
          </Col>
        </Row>

        {/* 4. Administered Fields (if Vaccinated) */}
        {actionStatus === "vaccinated" ? (
          <>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label={<span style={{ fontWeight: 600 }}>Administered Date</span>}
                  name="administered_on"
                  rules={[{ required: true, message: "Administration date is required" }]}
                >
                  <DatePicker
                    style={{ width: "100%", height: 40, borderRadius: 8 }}
                    format="DD/MM/YYYY"
                    disabledDate={(current) => current && current > dayjs().endOf("day")}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label={<span style={{ fontWeight: 600 }}>Batch Number</span>}
                  name="batch_number"
                  rules={[
                    { required: true, message: "Batch number is required" },
                    { min: 4, message: "Batch number must be at least 4 characters" },
                  ]}
                >
                  <Input placeholder="e.g. BAT-9901A" style={{ height: 40, borderRadius: 8 }} />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label={<span style={{ fontWeight: 600 }}>Brand</span>}
                  name="brand"
                  rules={[{ required: true, message: "Please select a brand" }]}
                >
                  <Select
                    placeholder="Select brand"
                    style={{ height: 40 }}
                    onChange={handleBrandChange}
                    options={brands.map((b) => ({
                      value: b.id !== null && !isNaN(Number(b.id)) ? Number(b.id) : b.name,
                      label: b.name,
                    }))}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label={<span style={{ fontWeight: 600 }}>Manufacturer</span>} name="manufacturer">
                  <Select
                    placeholder="Select manufacturer"
                    style={{ height: 40 }}
                    options={manufacturers.map((m) => ({
                      value: Number(m.id),
                      label: m.name || m.m_name,
                    }))}
                  />
                </Form.Item>
              </Col>
            </Row>
          </>
        ) : (
          /* Scheduled Fields */
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                label={<span style={{ fontWeight: 600 }}>Scheduled Due Date</span>}
                name="due_date"
                rules={[{ required: true, message: "Due date is required" }]}
              >
                <DatePicker style={{ width: "100%", height: 40, borderRadius: 8 }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
          </Row>
        )}

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label={<span style={{ fontWeight: 600 }}>Route of Administration</span>}
              name="route"
              rules={[{ required: true, message: "Route is required" }]}
            >
              <Select placeholder="Select route" style={{ height: 40 }} options={VACCINATION_ROUTES} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label={<span style={{ fontWeight: 600 }}>Administration Site</span>}
              name="site"
              rules={[{ required: true, message: "Site is required" }]}
            >
              <Select placeholder="Select site" style={{ height: 40 }} options={VACCINATION_SITES} />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item label={<span style={{ fontWeight: 600 }}>Notes / Remarks</span>} name="notes">
          <Input.TextArea rows={2} placeholder="Optional administration notes or prescription details..." style={{ borderRadius: 8 }} />
        </Form.Item>
      </Form>
    </Drawer>
  );
}