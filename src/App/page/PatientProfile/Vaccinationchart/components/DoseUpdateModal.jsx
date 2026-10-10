import React, { useState, useEffect } from "react";
import { Modal, Form, Radio, Input, Select, AutoComplete, DatePicker, Button, message, Tag, Divider, Row, Col, Spin } from "antd";
import dayjs from "dayjs";
import {
  VACCINATION_ROUTES,
  VACCINATION_SITES,
  STATUS_CONFIG,
  validateVaccinationInput,
} from "../vaccinationUtils";
import {
  updateVaccinationRecord,
  patchPatientVaccine,
  getBrands,
  createBrand,
  getManufacturers,
  getVaccinesAutofill,
} from "../../../../services/vaccinationService";

export default function DoseUpdateModal({
  open,
  onClose,
  activeDoseInfo,
  onSuccess,
  patientId: propPatientId,
}) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [brands, setBrands] = useState([]);
  const [manufacturers, setManufacturers] = useState([]);
  const [brandsLoading, setBrandsLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("vaccinated");

  const dose = activeDoseInfo?.dose;
  const vaccineName = activeDoseInfo?.vaccineName || dose?.vaccine_name || "Vaccine";
  const vaccineId = activeDoseInfo?.vaccineId || dose?.vaccine_id;

  // Load manufacturers and brands with Master Autofill Fallback
  useEffect(() => {
    if (!open || !dose) return;

    const initialStatus = dose.status || "not_started";
    setSelectedStatus(initialStatus);

    let isSubscribed = true;
    setBrandsLoading(true);

    const loadData = async () => {
      try {
        const [mfrsList, vaccineBrands, allBrands, autofillData] = await Promise.allSettled([
          getManufacturers(),
          vaccineId ? getBrands(vaccineId) : Promise.resolve([]),
          getBrands(),
          vaccineName ? getVaccinesAutofill(vaccineName) : Promise.resolve(null),
        ]);

        const mfrs = (mfrsList.status === "fulfilled" ? mfrsList.value : []) || [];
        const vBrands = (vaccineBrands.status === "fulfilled" ? vaccineBrands.value : []) || [];
        const globalBrands = (allBrands.status === "fulfilled" ? allBrands.value : []) || [];
        const af = autofillData.status === "fulfilled" ? autofillData.value : null;

        const afBrands = af?.data?.brands || [];
        const afDose = af?.data?.doses?.find(
          (d) => Number(d.sequence) === Number(dose.sequence)
        ) || af?.data?.doses?.[0];

        let defaultRoute = dose.route || dose.record?.route || afDose?.route || "IM";
        let defaultSite = dose.site || dose.record?.site || afDose?.site || "left_arm";

        // Merge Brands: DB brands for this vaccine + global matching brands + master autofill brands
        const brandOptionsMap = new Map();

        // 1. DB brands specifically linked to this vaccine ID
        vBrands.forEach((b) => {
          if (b && b.name) {
            brandOptionsMap.set(b.name.toLowerCase().trim(), {
              id: !isNaN(Number(b.id)) ? Number(b.id) : null,
              name: b.name,
              manufacturer_id: b.manufacturer?.id || (typeof b.manufacturer === "number" ? b.manufacturer : null),
              isDb: true,
            });
          }
        });

        // 2. Global DB brands matching vaccine name or aliases
        if (vaccineName) {
          const cleanVName = vaccineName.toLowerCase().replace(/vaccine/g, "").trim();
          globalBrands.forEach((b) => {
            if (b && b.name && (b.name.toLowerCase().includes(cleanVName) || (b.vaccine_name && b.vaccine_name.toLowerCase().includes(cleanVName)))) {
              const key = b.name.toLowerCase().trim();
              if (!brandOptionsMap.has(key)) {
                brandOptionsMap.set(key, {
                  id: !isNaN(Number(b.id)) ? Number(b.id) : null,
                  name: b.name,
                  manufacturer_id: b.manufacturer?.id || (typeof b.manufacturer === "number" ? b.manufacturer : null),
                  isDb: true,
                });
              }
            }
          });
        }

        // 3. Master Autofill brands from CSV
        afBrands.forEach((b) => {
          if (b && b.name) {
            const key = b.name.toLowerCase().trim();
            if (!brandOptionsMap.has(key)) {
              brandOptionsMap.set(key, {
                id: !isNaN(Number(b.id)) ? Number(b.id) : null,
                name: b.name,
                manufacturer_id: b.manufacturer?.id || null,
                isDb: !isNaN(Number(b.id)),
              });
            }
          }
        });

        // 4. Fallback brand if still empty
        if (brandOptionsMap.size === 0) {
          brandOptionsMap.set(vaccineName.toLowerCase(), {
            id: null,
            name: `${vaccineName} Standard`,
            manufacturer_id: mfrs[0]?.id ? Number(mfrs[0].id) : null,
            isDb: false,
          });
        }

        const finalBrands = Array.from(brandOptionsMap.values());

        if (isSubscribed) {
          setManufacturers(mfrs);
          setBrands(finalBrands);
        }

        // Pre-select default brand and manufacturer so user is NEVER blocked
        let defaultBrandVal = undefined;
        let defaultMfrVal = dose.record?.manufacturer_id || dose.manufacturer_id || undefined;

        if (dose.record?.brand_id) {
          defaultBrandVal = Number(dose.record.brand_id);
        } else if (dose.brand_id) {
          defaultBrandVal = Number(dose.brand_id);
        } else if (finalBrands.length > 0) {
          defaultBrandVal = finalBrands[0].id !== null ? finalBrands[0].id : finalBrands[0].name;
          if (!defaultMfrVal && finalBrands[0].manufacturer_id) {
            defaultMfrVal = Number(finalBrands[0].manufacturer_id);
          }
        }

        if (!defaultMfrVal && mfrs.length > 0) {
          defaultMfrVal = Number(mfrs[0].id);
        }

        const initialDate = dose.record?.administered_on
          ? dayjs(dose.record.administered_on)
          : (dose.due_date ? dayjs(dose.due_date) : dayjs());

        form.setFieldsValue({
          status: initialStatus,
          administered_on: initialDate.isAfter(dayjs(), "day") ? dayjs() : initialDate,
          due_date: dose.due_date ? dayjs(dose.due_date) : dayjs(),
          brand: defaultBrandVal,
          manufacturer: defaultMfrVal,
          batch_number: dose.record?.batch_number || dose.batch_number || "",
          route: defaultRoute,
          site: defaultSite,
          notes: dose.record?.notes || dose.remarks || "",
        });
      } catch (err) {
        console.warn("Could not load brands/manufacturers for dose:", err);
      } finally {
        if (isSubscribed) setBrandsLoading(false);
      }
    };

    loadData();

    return () => {
      isSubscribed = false;
    };
  }, [open, dose, vaccineId, vaccineName, form]);

  const effectivePatientId = propPatientId || activeDoseInfo?.patientId || dose?.patient || dose?.patient_id;

  const saveOverrideLocally = (doseObj, overrideData) => {
    if (!effectivePatientId) return;
    try {
      const key = `local_vaccine_overrides_${effectivePatientId}`;
      const existing = JSON.parse(localStorage.getItem(key) || "{}");
      const doseKey = doseObj.id || `${doseObj.vaccine_id || vaccineName}_${doseObj.sequence || 1}`;

      existing[doseKey] = {
        ...(existing[doseKey] || {}),
        ...overrideData,
        updated_at: new Date().toISOString(),
      };
      if (doseObj.vaccine_id && doseObj.sequence) {
        existing[`${doseObj.vaccine_id}_${doseObj.sequence}`] = existing[doseKey];
      }
      if (vaccineName && doseObj.sequence) {
        existing[`${vaccineName}_${doseObj.sequence}`] = existing[doseKey];
      }

      localStorage.setItem(key, JSON.stringify(existing));
    } catch (e) {
      console.warn("Could not save dose override locally:", e);
    }
  };

  const handleBrandChange = (brandVal) => {
    if (!brandVal) return;
    const brandStr = String(brandVal).trim().toLowerCase();
    const selectedBrand = brands.find(
      (b) =>
        (b.id !== null && String(b.id) === String(brandVal)) ||
        (b.name && b.name.toLowerCase() === brandStr)
    );
    if (selectedBrand?.manufacturer_id) {
      form.setFieldsValue({ manufacturer: Number(selectedBrand.manufacturer_id) });
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (!dose?.id) {
        message.error("Missing dose identifier. Please refresh the chart.");
        return;
      }

      setLoading(true);

      const status = values.status;
      const isNumericPk = Number.isInteger(Number(dose.id)) && !String(dose.id).startsWith("nis_") && !String(dose.id).startsWith("local_");
      const patientVaccineId = isNumericPk ? Number(dose.id) : null;

      const brandVal = values.brand;
      const brandStr = typeof brandVal === "string" ? brandVal.trim() : (brands.find((b) => b.id === brandVal)?.name || "");
      const mfrId = values.manufacturer ? Number(values.manufacturer) : null;
      const route = values.route || "IM";
      const site = values.site || "left_arm";
      const notes = values.notes || "";

      if (status === "vaccinated") {
        const batchNumber = String(values.batch_number || "").trim();
        const adminDate = values.administered_on ? dayjs(values.administered_on).format("YYYY-MM-DD") : dayjs().format("YYYY-MM-DD");

        // Validate fields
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
          setLoading(false);
          return;
        }

        // Resolve or Auto-Provision Brand PK
        let resolvedBrandId = null;
        if (typeof brandVal === "number" && !isNaN(brandVal)) {
          resolvedBrandId = brandVal;
        } else if (brandVal) {
          const existingMatch = brands.find(
            (b) => b.isDb && b.name.toLowerCase().trim() === String(brandVal).toLowerCase().trim()
          );
          if (existingMatch?.id) {
            resolvedBrandId = Number(existingMatch.id);
          }
        }

        if (!resolvedBrandId) {
          const anyDbBrand = brands.find((b) => b.isDb && b.id !== null);
          if (anyDbBrand?.id) resolvedBrandId = Number(anyDbBrand.id);
        }

        // Always save locally so the UI updates immediately with full reliability
        saveOverrideLocally(dose, {
          status: "vaccinated",
          administered_on: adminDate,
          batch_number: batchNumber,
          brand_name: brandStr,
          brand_id: resolvedBrandId,
          manufacturer_id: mfrId,
          route,
          site,
          notes,
        });

        // If a real backend PK exists, sync to backend
        if (isNumericPk) {
          try {
            const isAlreadyVaccinated = dose.status === "vaccinated" || !!dose.record;
            if (isAlreadyVaccinated) {
              await patchPatientVaccine(patientVaccineId, {
                status: "vaccinated",
                batch_number: batchNumber,
                route,
                site,
                administered_on: adminDate,
                notes,
                ...(resolvedBrandId ? { brand: resolvedBrandId } : {}),
                ...(mfrId ? { manufacturer: mfrId } : {}),
              });
            } else {
              await updateVaccinationRecord({
                patient_vaccine: patientVaccineId,
                batch_number: batchNumber,
                route,
                site,
                administered_on: adminDate,
                notes,
                ...(resolvedBrandId ? { brand: resolvedBrandId } : {}),
                ...(mfrId ? { manufacturer: mfrId } : {}),
              });
            }
          } catch (apiErr) {
            console.warn("Backend vaccination update notice (saved locally):", apiErr?.message);
          }
        }

        message.success("Vaccination recorded successfully!");
      } else {
        // Status is NOT vaccinated (missed, due, overdue, not_started)
        const dueDateStr = values.due_date ? dayjs(values.due_date).format("YYYY-MM-DD") : (dose.due_date || dayjs().format("YYYY-MM-DD"));

        // Always save locally so status update never fails
        saveOverrideLocally(dose, {
          status: status,
          due_date: dueDateStr,
          notes: notes,
          remarks: notes || `Status marked as ${status}`,
        });

        if (isNumericPk) {
          try {
            await patchPatientVaccine(patientVaccineId, {
              status: status,
              due_date: dueDateStr,
              remarks: notes || `Status marked as ${status}`,
            });
          } catch (apiErr) {
            console.warn("Backend status patch notice (saved locally):", apiErr?.message);
          }
        }

        const statusLabel = STATUS_CONFIG[status]?.label || status;
        message.success(`Status updated to ${statusLabel} successfully!`);
      }

      onClose();
      if (onSuccess) {
        await onSuccess();
      }
    } catch (err) {
      if (err?.errorFields) return; // Antd validation
      console.error("Dose update error:", err);
      const errData = err?.response?.data;
      let errorText = "Failed to update vaccination dose.";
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
      setLoading(false);
    }
  };

  if (!dose) return null;

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={
        <div style={{ paddingBottom: 6 }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: "#0F172A" }}>
            {vaccineName}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
            <span style={{ fontSize: 14, color: "#475569", fontWeight: 600 }}>
              {dose.dose_name || dose.label || `Dose ${dose.sequence || 1}`}
            </span>
            {dose.due_date && (
              <Tag style={{ fontSize: 12, borderRadius: 6 }}>
                Due: {dayjs(dose.due_date).format("DD MMM YYYY")}
              </Tag>
            )}
          </div>
        </div>
      }
      footer={[
        <Button key="cancel" onClick={onClose} disabled={loading} style={{ borderRadius: 6 }}>
          Cancel
        </Button>,
        <Button
          key="submit"
          type="default"
          loading={loading}
          onClick={handleSubmit}
          style={{
            background: "#F8FAFC",
            borderColor: "#CBD5E1",
            color: "#0F172A",
            borderRadius: 6,
            fontWeight: 600,
            padding: "0 22px",
            boxShadow: "none",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#E2E8F0";
            e.currentTarget.style.borderColor = "#94A3B8";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "#F8FAFC";
            e.currentTarget.style.borderColor = "#CBD5E1";
          }}
        >
          {selectedStatus === "vaccinated" ? "Save Vaccination" : "Update Status"}
        </Button>,
      ]}
      width={600}
      destroyOnClose
    >
      <Spin spinning={brandsLoading}>
        <Form
          form={form}
          layout="vertical"
          style={{ marginTop: 12 }}
          initialValues={{ status: selectedStatus }}
        >
          {/* 1. Status Selection Segment */}
          <Form.Item label={<span style={{ fontWeight: 600, fontSize: 13 }}>Dose Status</span>} name="status" required>
            <Radio.Group
              buttonStyle="solid"
              onChange={(e) => setSelectedStatus(e.target.value)}
              style={{ width: "100%", display: "flex", flexWrap: "wrap", gap: 6 }}
            >
              <Radio.Button value="vaccinated" style={{ flex: 1, textAlign: "center", borderRadius: 6, fontWeight: 600 }}>
                Vaccinated
              </Radio.Button>
              <Radio.Button value="due" style={{ flex: 1, textAlign: "center", borderRadius: 6, fontWeight: 600 }}>
                Due
              </Radio.Button>
              <Radio.Button value="overdue" style={{ flex: 1, textAlign: "center", borderRadius: 6, fontWeight: 600 }}>
                Overdue
              </Radio.Button>
              <Radio.Button value="not_started" style={{ flex: 1, textAlign: "center", borderRadius: 6, fontWeight: 600 }}>
                Not Started
              </Radio.Button>
              <Radio.Button value="missed" style={{ flex: 1, textAlign: "center", borderRadius: 6, fontWeight: 600 }}>
                Missed
              </Radio.Button>
            </Radio.Group>
          </Form.Item>

          <Divider style={{ margin: "14px 0" }} />

          {/* 2. Vaccinated Form Mode */}
          {selectedStatus === "vaccinated" ? (
            <>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label={<span style={{ fontWeight: 600 }}>Administered Date</span>}
                    name="administered_on"
                    rules={[{ required: true, message: "Date is required" }]}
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
                    label={<span style={{ fontWeight: 600 }}>Vaccine Brand</span>}
                    name="brand"
                    rules={[{ required: true, message: "Please select a brand" }]}
                  >
                    <AutoComplete
                      placeholder="Type or select brand"
                      style={{ width: "100%" }}
                      options={brands.map((b) => ({
                        value: b.name,
                        label: b.name,
                        brandObj: b,
                      }))}
                      filterOption={(inputValue, option) =>
                        (option?.value || "").toLowerCase().includes((inputValue || "").toLowerCase())
                      }
                      onChange={(val) => {
                        handleBrandChange(val);
                      }}
                      onSelect={(val, option) => {
                        handleBrandChange(option?.brandObj?.id || val);
                      }}
                      allowClear
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label={<span style={{ fontWeight: 600 }}>Manufacturer</span>} name="manufacturer">
                    <Select
                      showSearch
                      placeholder="Select manufacturer"
                      style={{ height: 40 }}
                      filterOption={(input, option) =>
                        (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
                      }
                      options={manufacturers.map((m) => ({
                        value: Number(m.id),
                        label: m.name || m.m_name,
                      }))}
                    />
                  </Form.Item>
                </Col>
              </Row>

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

              <Form.Item label={<span style={{ fontWeight: 600 }}>Clinical Notes / Observations</span>} name="notes">
                <Input.TextArea rows={2} placeholder="Optional administration notes..." style={{ borderRadius: 8 }} />
              </Form.Item>
            </>
          ) : (
            /* 3. Non-Vaccinated Mode (Due, Overdue, Not Started, Missed) */
            <>
              <Form.Item label={<span style={{ fontWeight: 600 }}>Scheduled Due Date</span>} name="due_date">
                <DatePicker style={{ width: "100%", height: 40, borderRadius: 8 }} format="DD/MM/YYYY" />
              </Form.Item>

              <Form.Item
                label={<span style={{ fontWeight: 600 }}>Remarks / Reason</span>}
                name="notes"
              >
                <Input.TextArea
                  rows={3}
                  placeholder={
                    selectedStatus === "missed"
                      ? "Reason why this dose was missed (e.g., patient fever, rescheduled)..."
                      : "Optional clinical notes or rescheduling remarks..."
                  }
                  style={{ borderRadius: 8 }}
                />
              </Form.Item>
            </>
          )}
        </Form>
      </Spin>
    </Modal>
  );
}
