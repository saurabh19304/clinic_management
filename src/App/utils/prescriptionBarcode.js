/**
 * Resolve the value encoded in prescription UHID/ABHA barcodes.
 * Returns the exact patient UHID string for CODE128 encoding and scanning.
 */

export function formatUhidStandard(val) {
  if (!val) return '';
  const str = String(val).trim();
  if (str.includes('-')) return str;
  const digits = str.replace(/\D/g, '');
  if (digits.length === 10) {
    return `${digits.slice(0, 4)}-${digits.slice(4, 7)}-${digits.slice(7, 10)}`;
  }
  if (digits.length === 14) {
    return `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6, 10)}-${digits.slice(10, 14)}`;
  }
  return str;
}

export function resolvePatientBarcodeRaw(patient) {
  if (!patient) return '';
  const raw =
    patient.uhid ||
    patient.patient_uhid ||
    patient.patient__uhid ||
    patient.patient?.uhid ||
    patient.patient?.patient_uhid ||
    patient.patient?.patient__uhid ||
    patient.details?.uhid ||
    patient.details?.patient_uhid ||
    patient.details?.patient__uhid ||
    patient.appointment?.uhid ||
    patient.appointment?.patient?.uhid ||
    patient.appointment?.patient_uhid ||
    patient.appointment__uhid ||
    patient.abha_number ||
    patient.abha ||
    patient.appointment_number ||
    patient.appointment__appointment_number ||
    '';
  if (!raw) return '';
  const cleaned = String(raw).replace(/\s/g, '').trim();
  return formatUhidStandard(cleaned);
}

/** Whether a scannable barcode can be rendered for this patient. */
export function hasPatientBarcode(patient) {
  return Boolean(resolvePatientBarcodeRaw(patient));
}
