import React, { useState, useEffect } from "react";
import { Modal, Form, Radio, Input, Select, DatePicker, Button, message, Tag, Divider, Row, Col, Spin } from "antd";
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

  const handleBrandChange = (brandVal) => {
    const selectedBrand = brands.find(
      (b) => (b.id !== null && Number(b.id) === Number(brandVal)) || b.name === brandVal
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
      const patientVaccineId = Number(dose.id);

      if (status === "vaccinated") {
        const batchNumber = String(values.batch_number || "").trim();
        const adminDate = values.administered_on ? dayjs(values.administered_on).format("YYYY-MM-DD") : dayjs().format("YYYY-MM-DD");
        const mfrId = values.manufacturer ? Number(values.manufacturer) : null;
        const route = values.route || "IM";
        const site = values.site || "left_arm";
        const notes = values.notes || "";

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

        // Resolve or Auto-Provision Brand PK in Backend
        let resolvedBrandId = null;
        const brandVal = values.brand;

        if (typeof brandVal === "number" && !isNaN(brandVal)) {
          resolvedBrandId = brandVal;
        } else if (brandVal) {
          // Check if brand is already in DB by name
          const existingMatch = brands.find(
            (b) => b.isDb && b.name.toLowerCase().trim() === String(brandVal).toLowerCase().trim()
          );
          if (existingMatch?.id) {
            resolvedBrandId = Number(existingMatch.id);
          } else {
            // Auto-provision brand on-the-fly via POST /apiV1/vaccination/brands/ (Section 3.4)
            try {
              const mfrIdToUse = mfrId || (manufacturers.length > 0 ? Number(manufacturers[0].id) : null);
              const brandPayload = {
                name: String(brandVal).trim(),
              };
              if (vaccineId) brandPayload.vaccine = Number(vaccineId);
              if (mfrIdToUse) brandPayload.manufacturer = Number(mfrIdToUse);

              const newBrandRes = await createBrand(brandPayload);
              const createdId = newBrandRes?.data?.id || newBrandRes?.id;
              if (createdId && !isNaN(Number(createdId))) {
                resolvedBrandId = Number(createdId);
              }
            } catch (createErr) {
              console.warn("Brand auto-creation notice:", createErr);
              // Fallback: look up in DB brands
              const found = brands.find((b) => b.isDb && b.id !== null);
              if (found?.id) resolvedBrandId = Number(found.id);
            }
          }
        }

        // Final safety fallback for brand ID
        if (!resolvedBrandId) {
          const anyDbBrand = brands.find((b) => b.isDb && b.id !== null);
          if (anyDbBrand?.id) resolvedBrandId = Number(anyDbBrand.id);
        }

        const isAlreadyVaccinated = dose.status === "vaccinated" || !!dose.record;

        if (isAlreadyVaccinated) {
          // Editing existing record -> PATCH /patient-vaccine/<id>/
          const patchPayload = {
            status: "vaccinated",
            batch_number: batchNumber,
            route,
            site,
            administered_on: adminDate,
            notes,
          };
          if (resolvedBrandId) patchPayload.brand = resolvedBrandId;
          if (mfrId) patchPayload.manufacturer = mfrId;

          await patchPatientVaccine(patientVaccineId, patchPayload);
          message.success("Vaccination record updated successfully!");
        } else {
          // First time marking as vaccinated -> POST /update/
          const postPayload = {
            patient_vaccine: patientVaccineId,
            batch_number: batchNumber,
            route,
            site,
            administered_on: adminDate,
            notes,
          };
          if (resolvedBrandId) postPayload.brand = resolvedBrandId;
          if (mfrId) postPayload.manufacturer = mfrId;

          try {
            await updateVaccinationRecord(postPayload);
            message.success("Vaccination recorded successfully!");
          } catch (updateErr) {
            // If backend says already administered, cleanly fallback to PATCH
            const msg = updateErr?.response?.data?.message || updateErr?.response?.data?.detail || "";
            if (msg.includes("already been administered")) {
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
              message.success("Vaccination record updated successfully!");
            } else {
              throw updateErr;
            }
          }
        }
      } else {
        // Status is NOT vaccinated (missed, due, overdue, not_started)
        const patchPayload = {
          status: status,
          remarks: values.notes || `Status marked as ${status}`,
        };
        if (values.due_date) {
          patchPayload.due_date = dayjs(values.due_date).format("YYYY-MM-DD");
        }

        await patchPatientVaccine(patientVaccineId, patchPayload);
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
          <div style={{ fontSize: 18, fontWeight: 700, color: "#003893" }}>
            {vaccineName}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
            <span style={{ fontSize: 14, color: "#475569", fontWeight: 600 }}>
              {dose.dose_name || dose.label || `Dose ${dose.sequence || 1}`}
            </span>
            {dose.due_date && (
              <Tag color="blue" style={{ fontSize: 12 }}>
                Due: {dayjs(dose.due_date).format("DD MMM YYYY")}
              </Tag>
            )}
          </div>
        </div>
      }
      footer={[
        <Button key="cancel" onClick={onClose} disabled={loading}>
          Cancel
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={loading}
          onClick={handleSubmit}
          style={{
            background: "#003893",
            borderColor: "#003893",
            fontWeight: 600,
            padding: "0 22px",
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
                    <Select
                      showSearch
                      placeholder="Select brand"
                      style={{ height: 40 }}
                      onChange={handleBrandChange}
                      filterOption={(input, option) =>
                        (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
                      }
                      options={brands.map((b) => ({
                        value: b.id !== null ? Number(b.id) : b.name,
                        label: b.name,
                      }))}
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
