/**
 * Resolve the value encoded in prescription UHID/ABHA barcodes.
 * Returns the exact patient UHID string for CODE128 encoding and scanning.
 */

export function formatUhidStandard(val) {
  if (!val) return '';
  const str = String(val).trim();
  const digits = str.replace(/\D/g, '');
  // Keep 10-digit UHID uniform without dashes across the platform
  if (digits.length === 10) {
    return digits;
  }
  if (digits.length === 14) {
    return `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6, 10)}-${digits.slice(10, 14)}`;
  }
  if (/^[\d-]+$/.test(str)) {
    return str.replace(/-/g, '');
  }
  return str;
}

export function resolvePatientBarcodeRaw(patient) {
  let p = patient;
  // If patient has no barcode/uhid/abha, fallback to active sessionStorage patientData
  if (
    !p ||
    (!p.uhid &&
      !p.patient_uhid &&
      !p.patient__uhid &&
      !p.abha_number &&
      !p.abha &&
      !p.patient__abha_number &&
      !p.patient__abha)
  ) {
    try {
      if (typeof window !== 'undefined' && window.sessionStorage) {
        const stored = sessionStorage.getItem('patientData');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed && typeof parsed === 'object') {
            p = { ...parsed, ...(p || {}) };
          }
        }
        if (!p?.uhid && !p?.abha_number && !p?.abha) {
          const storedAppt = sessionStorage.getItem('appointmentDetails');
          if (storedAppt) {
            const parsedAppt = JSON.parse(storedAppt);
            if (parsedAppt && typeof parsedAppt === 'object') {
              p = { ...parsedAppt, ...(p || {}) };
            }
          }
        }
      }
    } catch (_) {}
  }
  if (!p) return '';
  const raw =
    p.uhid ||
    p.patient_uhid ||
    p.patient__uhid ||
    p.patient?.uhid ||
    p.patient?.patient_uhid ||
    p.patient?.patient__uhid ||
    p.details?.uhid ||
    p.details?.patient_uhid ||
    p.details?.patient__uhid ||
    p.appointment?.uhid ||
    p.appointment?.patient?.uhid ||
    p.appointment?.patient_uhid ||
    p.appointment__uhid ||
    p.abha_number ||
    p.abha ||
    p.patient__abha_number ||
    p.patient__abha ||
    p.appointment_number ||
    p.appointment__appointment_number ||
    '';
  if (!raw) return '';
  const cleaned = String(raw).replace(/\s/g, '').trim();
  return formatUhidStandard(cleaned);
}

/** Whether a scannable barcode can be rendered for this patient. */
export function hasPatientBarcode(patient) {
  return Boolean(resolvePatientBarcodeRaw(patient));
}
