/**
 * Resolve the value encoded in prescription UHID/ABHA barcodes.
 * Returns digits-only string suitable for CODE128 (staging print window uses this).
 */
export function resolvePatientBarcodeRaw(patient) {
  if (!patient) return '';
  const raw =
    patient.uhid ||
    patient.patient_uhid ||
    patient.patient__uhid ||
    patient.appointment__appointment_number ||
    patient.abha_number ||
    patient.abha ||
    '';
  if (!raw) return '';
  // Keep the raw string as-is if it's alphanumeric (CODE128 can encode alphanumerics)
  const cleaned = String(raw).replace(/\s/g, '').trim();
  return cleaned;
}

/** Whether a scannable barcode can be rendered for this patient. */
export function hasPatientBarcode(patient) {
  return Boolean(resolvePatientBarcodeRaw(patient));
}
