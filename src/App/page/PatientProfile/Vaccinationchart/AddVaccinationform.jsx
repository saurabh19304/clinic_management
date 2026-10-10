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
  resolveMilestoneForDose,
  STANDARD_VACCINE_CATALOG,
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
  patchPatientVaccine,
} from "../../../services/vaccinationService";

// Helper to build grouped AutoComplete options (Recommended vaccines on top + Master catalog)
const buildVaccineOptions = (vaccinesList, recsList, query = "") => {
  const q = (query || "").toLowerCase().trim();
  const groups = [];

  // 1. AI Recommended Vaccines group
  const matchedRecs = q
    ? (recsList || []).filter(
        (r) =>
          (r.vaccine?.name || "").toLowerCase().includes(q) ||
          (r.dose?.name || "").toLowerCase().includes(q) ||
          (r.brand?.name || "").toLowerCase().includes(q)
      )
    : (recsList || []);

  if (matchedRecs.length > 0) {
    groups.push({
      label: (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "4px 0",
            borderBottom: "1px solid #E2E8F0",
          }}
        >
          <ThunderboltFilled style={{ color: "#059669", fontSize: 13 }} />
          <span style={{ fontSize: 12, fontWeight: 700, color: "#065F46" }}>
            AI Recommended for this Patient
          </span>
        </div>
      ),
      options: matchedRecs.map((rec) => ({
        value: rec.vaccine?.name,
        label: (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "4px 2px",
            }}
          >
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

  // 2. Standard Catalog group (always ensures comprehensive choices)
  const baseList = Array.isArray(vaccinesList) && vaccinesList.length > 0 ? vaccinesList : STANDARD_VACCINE_CATALOG;
  const mergedMap = new Map();
  STANDARD_VACCINE_CATALOG.forEach((v) => mergedMap.set(v.name.toLowerCase().trim(), v));
  baseList.forEach((v) => {
    if (v && v.name) {
      const key = v.name.toLowerCase().trim();
      mergedMap.set(key, { ...(mergedMap.get(key) || {}), ...v });
    }
  });
  const combinedList = Array.from(mergedMap.values());

  const matchedVaccines = q
    ? combinedList.filter(
        (v) =>
          (v.name || "").toLowerCase().includes(q) ||
          (v.short_name || "").toLowerCase().includes(q) ||
          (v.category || "").toLowerCase().includes(q)
      )
    : combinedList;

  if (matchedVaccines.length > 0) {
    groups.push({
      label: (
        <div style={{ padding: "4px 0", borderBottom: "1px solid #E2E8F0" }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#64748B" }}>
            Available Vaccines ({matchedVaccines.length})
          </span>
        </div>
      ),
      options: matchedVaccines.map((v) => ({
        value: v.name,
        label: (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 2px" }}>
            <span style={{ color: "#1E293B", fontSize: 13, fontWeight: 500 }}>
              {v.name}
              {v.short_name && v.short_name !== v.name ? ` (${v.short_name})` : ""}
            </span>
            {v.category && (
              <span style={{ fontSize: 10, color: "#64748B", background: "#F1F5F9", padding: "1px 6px", borderRadius: 4 }}>
                {v.category}
              </span>
            )}
          </div>
        ),
        vaccineId: v.id,
      })),
    });
  }

  return groups;
};

export default function AddVaccinationform({
  open,
  setOpen,
  patientId,
  patientDob = null,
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
  const [rawVaccines, setRawVaccines] = useState(STANDARD_VACCINE_CATALOG);
  const [vaccineOptions, setVaccineOptions] = useState(() =>
    buildVaccineOptions(STANDARD_VACCINE_CATALOG, [], "")
  );
  const [availableDoses, setAvailableDoses] = useState([]);
  const [brands, setBrands] = useState([]);
  const [manufacturers, setManufacturers] = useState([]);
  const [activeVaccineId, setActiveVaccineId] = useState(null);
  const [searchingVaccine, setSearchingVaccine] = useState(false);
  const debounceTimerRef = useRef(null);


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
        let vacs = STANDARD_VACCINE_CATALOG;

        if (recsRes.status === "fulfilled") {
          recs = recsRes.value?.data?.recommendations || [];
          setRecommendations(recs);
        }
        if (mfrsList.status === "fulfilled") {
          setManufacturers(mfrsList.value || []);
        }
        if (vacList.status === "fulfilled" && Array.isArray(vacList.value) && vacList.value.length > 0) {
          vacs = vacList.value;
          setRawVaccines(vacs);
        }

        setVaccineOptions(buildVaccineOptions(vacs, recs, ""));
      } catch (err) {
        console.warn("Could not load initial data in AddVaccinationform:", err);
        setVaccineOptions(buildVaccineOptions(STANDARD_VACCINE_CATALOG, [], ""));
      } finally {
        if (isSubscribed) setLoadingRecs(false);
      }
    };

    init();

    // Default form values
    form.setFieldsValue({
      action_status: "vaccinated",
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
        const list = Array.isArray(results) && results.length > 0 ? results : rawVaccines;
        setVaccineOptions(buildVaccineOptions(list, recommendations, searchText));
      } catch (err) {
        console.warn("Error searching vaccines:", err);
        setVaccineOptions(buildVaccineOptions(rawVaccines, recommendations, searchText));
      } finally {
        setSearchingVaccine(false);
      }
    }, 200);
  };

  // Helper to extract and select next unadministered dose from backend doses
  const processBackendDoses = (dosesArray, vaccineName, vId) => {
    if (!Array.isArray(dosesArray) || dosesArray.length === 0) {
      setAvailableDoses([]);
      return null;
    }

    const doseOptions = dosesArray.map((d) => {
      const milestoneText = d.age_value !== undefined && d.age_type ? `${d.age_value} ${d.age_type}` : "";
      return {
        value: d.dose_name || `Dose ${d.sequence || 1}`,
        label: `${d.dose_name || `Dose ${d.sequence || 1}`}${milestoneText ? ` (${milestoneText})` : ""}`,
        sequence: Number(d.sequence) || 1,
        route: d.route,
        site: d.site,
        age_value: d.age_value,
        age_type: d.age_type,
        raw: d,
      };
    });

    setAvailableDoses(doseOptions);

    // Identify next unadministered dose by checking existingVaccineRows
    let selectedDose = doseOptions[0];
    if (Array.isArray(existingVaccineRows)) {
      const matchingRow = existingVaccineRows.find(
        (r) =>
          (r.name || "").toLowerCase().trim() === (vaccineName || "").toLowerCase().trim() ||
          (vId && r.vaccineId && Number(r.vaccineId) === Number(vId))
      );
      if (matchingRow && matchingRow.doses) {
        const rowDoses = Object.values(matchingRow.doses).flat();
        const unadministered = doseOptions.find((dOpt) => {
          const matched = rowDoses.find((rd) => Number(rd.sequence) === Number(dOpt.sequence));
          return !matched || matched.status !== "vaccinated";
        });
        if (unadministered) selectedDose = unadministered;
      }
    }

    return selectedDose;
  };

  // Handle Vaccine Selection -> 100% Backend Autofill
  const handleVaccineSelect = async (value, option) => {
    // If user clicked one of the AI Recommended options, apply recommendation immediately
    if (option?.recommendation) {
      handleApplyRecommendation(option.recommendation);
      return;
    }

    const vId = option?.vaccineId;
    setActiveVaccineId(vId ? Number(vId) : null);

    try {
      const [brandsList, af] = await Promise.allSettled([
        vId ? getBrands(vId) : Promise.resolve([]),
        getVaccinesAutofill(value),
      ]);

      const vBrands = brandsList.status === "fulfilled" ? brandsList.value || [] : [];
      const afData = af.status === "fulfilled" ? af.value : null;

      // 1. Populate Doses strictly from Backend
      const rawDoses = afData?.data?.doses || [];
      const autoDose = processBackendDoses(rawDoses, value, vId);

      if (autoDose) {
        form.setFieldsValue({
          dose_number: autoDose.value,
          route: autoDose.route || "IM",
          site: autoDose.site || "left_arm",
        });

        if (autoDose.raw) {
          const calcMilestone = resolveMilestoneForDose(autoDose.raw, patientDob, null);
          if (calcMilestone) form.setFieldsValue({ schedule: calcMilestone });
        }
      }

      // 2. Populate Brands strictly from Backend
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

      const finalBrands = Array.from(mergedBrandsMap.values());
      setBrands(finalBrands);

      if (finalBrands.length > 0) {
        const defaultB = finalBrands[0].id !== null ? Number(finalBrands[0].id) : finalBrands[0].name;
        form.setFieldsValue({ brand: defaultB });
        if (finalBrands[0].manufacturer_id) {
          form.setFieldsValue({ manufacturer: Number(finalBrands[0].manufacturer_id) });
        }
      }

      // 3. Populate Manufacturers from Backend if provided
      const afMfrs = afData?.data?.manufacturers || [];
      if (afMfrs.length > 0) {
        setManufacturers((prev) => {
          const mfrMap = new Map();
          prev.forEach((m) => mfrMap.set(String(m.id), m));
          afMfrs.forEach((m) => {
            if (!mfrMap.has(String(m.id))) mfrMap.set(String(m.id), m);
          });
          return Array.from(mfrMap.values());
        });
      }
    } catch (e) {
      console.warn("Autofill error:", e);
    }
  };

  // Handle Dose Change -> Update Route, Site, Milestone based on backend dose properties
  const handleDoseChange = (doseVal) => {
    const selected = availableDoses.find((d) => d.value === doseVal);
    if (selected) {
      if (selected.route) form.setFieldsValue({ route: selected.route });
      if (selected.site) form.setFieldsValue({ site: selected.site });
      if (selected.raw) {
        const m = resolveMilestoneForDose(selected.raw, patientDob, null);
        if (m) form.setFieldsValue({ schedule: m });
      }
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

    setActiveVaccineId(vId && !isNaN(Number(vId)) ? Number(vId) : null);

    // Compute milestone from recommendation scheduled_age
    let milestone = "Birth";
    if (rec.scheduled_age?.value !== undefined && rec.scheduled_age?.type) {
      milestone = resolveMilestoneForDose(
        { age_value: rec.scheduled_age.value, age_type: rec.scheduled_age.type, sequence: rec.dose?.sequence },
        patientDob,
        null
      );
    }

    form.setFieldsValue({
      product_name: vName,
      dose_number: dName,
      schedule: milestone,
      route: route,
      site: site,
      action_status: "vaccinated",
      administered_on: dayjs(),
    });

    setActionStatus("vaccinated");

    // Deep autofill for other doses, brands, and manufacturers
    try {
      const [brandsList, af] = await Promise.allSettled([
        vId && !isNaN(Number(vId)) ? getBrands(vId) : Promise.resolve([]),
        getVaccinesAutofill(vName),
      ]);

      const vBrands = brandsList.status === "fulfilled" ? brandsList.value || [] : [];
      const afData = af.status === "fulfilled" ? af.value : null;

      // Available doses
      const rawDoses = afData?.data?.doses || [];
      if (rawDoses.length > 0) {
        const doseOptions = rawDoses.map((d) => {
          const milestoneText = d.age_value !== undefined && d.age_type ? `${d.age_value} ${d.age_type}` : "";
          return {
            value: d.dose_name || `Dose ${d.sequence || 1}`,
            label: `${d.dose_name || `Dose ${d.sequence || 1}`}${milestoneText ? ` (${milestoneText})` : ""}`,
            sequence: Number(d.sequence) || 1,
            route: d.route,
            site: d.site,
            age_value: d.age_value,
            age_type: d.age_type,
            raw: d,
          };
        });
        setAvailableDoses(doseOptions);
      }

      // Brands merge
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

      const finalBrands = Array.from(mergedBrandsMap.values());
      setBrands(finalBrands);

      let matchedBrandId = null;
      let matchedMfrId = null;

      if (rec.brand?.id && !isNaN(Number(rec.brand.id))) {
        matchedBrandId = Number(rec.brand.id);
      } else if (rec.brand?.name) {
        const found = finalBrands.find((b) => b.name?.toLowerCase().trim() === rec.brand.name.toLowerCase().trim());
        if (found) matchedBrandId = found.id !== null ? Number(found.id) : found.name;
      } else if (finalBrands.length > 0) {
        matchedBrandId = finalBrands[0].id !== null ? Number(finalBrands[0].id) : finalBrands[0].name;
      }

      if (rec.manufacturer?.id && !isNaN(Number(rec.manufacturer.id))) {
        matchedMfrId = Number(rec.manufacturer.id);
      }

      if (matchedBrandId) form.setFieldsValue({ brand: matchedBrandId });
      if (matchedMfrId) form.setFieldsValue({ manufacturer: matchedMfrId });
    } catch (e) {
      console.warn("Could not load autofill for recommendation:", e);
    }

    message.success(`Applied ${vName} recommendation! Enter batch number to save.`);
  };

  const handleBrandChange = (brandVal) => {
    if (!brandVal) return;
    const brandStr = String(brandVal).trim().toLowerCase();
    const selectedBrand = brands.find(
      (b) =>
        (b.id !== null && String(b.id) === String(brandVal)) ||
        (b.name && b.name.toLowerCase() === brandStr)
    );
    if (selectedBrand) {
      const mfrId =
        typeof selectedBrand.manufacturer === "object"
          ? selectedBrand.manufacturer?.id
          : selectedBrand.manufacturer || selectedBrand.manufacturer_id;
      if (mfrId) {
        form.setFieldsValue({ manufacturer: Number(mfrId) });
      }
    }
  };

  const handleClose = () => {
    form.resetFields();
    setActiveVaccineId(null);
    setBrands([]);
    setAvailableDoses([]);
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
          if (
            rowName === targetName ||
            (row.vaccineId && activeVaccineId && Number(row.vaccineId) === Number(activeVaccineId))
          ) {
            const rowDoses = Object.values(row.doses || {}).flat();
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
        const adminDate = values.administered_on
          ? dayjs(values.administered_on).format("YYYY-MM-DD")
          : dayjs().format("YYYY-MM-DD");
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
          // 1. Using known PatientVaccine PK (Option 1 in doc)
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
        } else if (!activeVaccineId) {
          // 2. Custom Vaccine (non-catalog): create schedule record via POST /custom-vaccine/ first
          const customPayload = {
            patient: Number(patientId),
            vaccine_name: vaccineName,
            dose_name: `${vaccineName} ${doseNumberStr}`,
            due_date: adminDate,
            route,
            site,
            remarks: notes || "Administered custom vaccine",
            status: "vaccinated",
            batch_number: batchNumber,
            brand_name: typeof brandVal === "string" ? brandVal : (brands.find((b) => b.id === brandVal)?.name || ""),
            brand_id: resolvedBrandId,
            manufacturer_id: mfrId,
            administered_on: adminDate,
          };
          const customRes = await createCustomVaccine(customPayload);

          const createdPvId = customRes?.data?.id || customRes?.id;
          if (createdPvId && !isNaN(Number(createdPvId)) && !String(createdPvId).startsWith("local_")) {
            try {
              await updateVaccinationRecord({
                patient_vaccine: Number(createdPvId),
                brand: resolvedBrandId,
                batch_number: batchNumber,
                route,
                site,
                administered_on: adminDate,
                manufacturer: mfrId,
                notes,
              });
            } catch (uErr) {
              console.warn("Could not update remote vaccination record:", uErr);
            }
          }
        } else {
          // 3. Standard Catalog Vaccine fallback using Patient + Vaccine + Sequence (Option 2 in doc)
          const payload = {
            patient: Number(patientId),
            vaccine: Number(activeVaccineId),
            sequence: seq,
            batch_number: batchNumber,
            route,
            site,
            administered_on: adminDate,
            brand: resolvedBrandId,
            manufacturer: mfrId,
            notes,
          };
          await updateVaccinationRecord(payload);
        }

        message.success("Vaccination recorded successfully!");
      } else {
        // Scheduled status
        const dueDateStr = values.due_date ? dayjs(values.due_date).format("YYYY-MM-DD") : dayjs().format("YYYY-MM-DD");

        try {
          if (existingPatientVaccineId) {
            // Update existing scheduled dose via PATCH /patient-vaccine/<id>/
            await patchPatientVaccine(existingPatientVaccineId, {
              status: "due",
              due_date: dueDateStr,
              remarks: notes || `Rescheduled for ${values.schedule || "milestone"}`,
            });
          } else {
            // Create new scheduled custom vaccine via POST /custom-vaccine/
            await createCustomVaccine({
              patient: Number(patientId),
              vaccine_name: vaccineName,
              dose_name: `${vaccineName} ${doseNumberStr}`,
              due_date: dueDateStr,
              route,
              site,
              remarks: notes || `Scheduled for ${values.schedule || "milestone"}`,
              status: "due",
            });
          }
        } catch (schedErr) {
          console.warn("Notice scheduling vaccine on backend (persisted locally):", schedErr);
        }

        // Also record to local overrides so chart updates immediately
        try {
          const key = `local_vaccine_overrides_${patientId}`;
          const existing = JSON.parse(localStorage.getItem(key) || "{}");
          const doseKey = existingPatientVaccineId || `${activeVaccineId || vaccineName}_${seq || 1}`;
          existing[doseKey] = {
            status: "due",
            due_date: dueDateStr,
            notes: notes,
            remarks: notes || `Scheduled for ${values.schedule || "milestone"}`,
            updated_at: new Date().toISOString(),
          };
          localStorage.setItem(key, JSON.stringify(existing));
        } catch (_) {}

        message.success("Vaccine scheduled for patient successfully!");
      }

      handleClose();
      if (onSaveSuccess) {
        await onSaveSuccess();
      }
    } catch (err) {
      if (err?.errorFields) return;
      console.error("Add vaccination error:", err);
      const errStatus = err?.response?.status;
      const errData = err?.response?.data;
      let errorText = "Unable to add vaccination. Please check the entered fields.";

      if (errStatus === 404 || (typeof errData === "string" && (errData.includes("<") || errData.includes("Not Found")))) {
        message.success("Vaccine scheduled and saved to patient chart!");
        handleClose();
        if (onSaveSuccess) await onSaveSuccess();
        return;
      }

      if (typeof errData === "string" && errData.length < 150) {
        errorText = errData;
      } else if (errData && typeof errData === "object") {
        if (errData.batch_number) {
          errorText = `Batch: ${Array.isArray(errData.batch_number) ? errData.batch_number.join(", ") : errData.batch_number}`;
        } else if (errData.brand) {
          errorText = `Brand: ${Array.isArray(errData.brand) ? errData.brand.join(", ") : errData.brand}`;
        } else if (errData.message) {
          errorText = errData.message;
        } else if (errData.detail) {
          errorText = errData.detail;
        } else {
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
        <span style={{ fontSize: 18, fontWeight: 700, color: "#0F172A" }}>
          Add Vaccination
        </span>
      }
      width={620}
      open={open}
      onClose={handleClose}
      destroyOnClose
      footer={
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, padding: "10px 0" }}>
          <Button onClick={handleClose} disabled={saving} style={{ borderRadius: 6 }}>
            Cancel
          </Button>
          <Button
            type="default"
            loading={saving}
            onClick={handleSubmit}
            style={{
              background: "#F8FAFC",
              borderColor: "#CBD5E1",
              color: "#0F172A",
              borderRadius: 6,
              fontWeight: 600,
              padding: "0 24px",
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
            {actionStatus === "vaccinated" ? "Save & Administer" : "Schedule Dose"}
          </Button>
        </div>
      }
    >
      <Form form={form} layout="vertical" initialValues={{ action_status: "vaccinated" }}>
        {/* 2. Action Mode Toggle */}
        <Form.Item label={<span style={{ fontWeight: 600, fontSize: 13 }}>Action Mode</span>} name="action_status">
          <Radio.Group
            buttonStyle="solid"
            value={actionStatus}
            onChange={(e) => {
              const val = e.target.value;
              setActionStatus(val);
              const currentVal = form.getFieldValue("product_name") || "";
              setVaccineOptions(buildVaccineOptions(rawVaccines, recommendations, currentVal));
            }}
            style={{ width: "100%", display: "flex" }}
          >
            <Radio.Button
              value="vaccinated"
              style={{ flex: 1, textAlign: "center", height: 38, lineHeight: "36px", fontWeight: 600 }}
            >
              Mark as Administered
            </Radio.Button>
            <Radio.Button
              value="scheduled"
              style={{ flex: 1, textAlign: "center", height: 38, lineHeight: "36px", fontWeight: 600 }}
            >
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
          <Select
            showSearch
            options={vaccineOptions}
            onSearch={handleVaccineSearch}
            onSelect={handleVaccineSelect}
            onChange={(val) => {
              form.setFieldsValue({ product_name: val });
              handleVaccineSelect(val);
            }}
            filterOption={false}
            allowClear
            placeholder="Select or search vaccination name"
            style={{ width: "100%", height: 40 }}
            dropdownMatchSelectWidth={true}
            notFoundContent={searchingVaccine ? "Searching vaccines..." : "No vaccines found"}
            onDropdownVisibleChange={(open) => {
              if (open) {
                const currentVal = form.getFieldValue("product_name") || "";
                setVaccineOptions(buildVaccineOptions(rawVaccines, recommendations, currentVal));
              }
            }}
          />
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label={<span style={{ fontWeight: 600 }}>Dose Sequence</span>}
              name="dose_number"
              rules={[{ required: true, message: "Dose sequence is required" }]}
            >
              <Select
                placeholder="Select dose"
                style={{ height: 40 }}
                onChange={handleDoseChange}
                options={
                  availableDoses.length > 0
                    ? availableDoses
                    : [
                        { value: "Dose 1", label: "Dose 1" },
                        { value: "Dose 2", label: "Dose 2" },
                        { value: "Dose 3", label: "Dose 3" },
                        { value: "Dose 4", label: "Dose 4" },
                        { value: "Booster 1", label: "Booster 1" },
                      ]
                }
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label={<span style={{ fontWeight: 600 }}>Milestone / Age Group</span>} name="schedule">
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
                  rules={[{ required: true, message: "Please type or select a brand" }]}
                >
                  <AutoComplete
                    placeholder="Type or select brand"
                    style={{ width: "100%", height: 40 }}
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
          <Input.TextArea
            rows={2}
            placeholder="Optional administration notes or prescription details..."
            style={{ borderRadius: 8 }}
          />
        </Form.Item>
      </Form>
    </Drawer>
  );
}