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
    patient.abha_number ||
    patient.abha ||
    '';
  if (!raw) return '';
  const digits = String(raw).replace(/\D/g, '');
  return digits || String(raw).trim();
}

/** Whether a scannable barcode can be rendered for this patient. */
export function hasPatientBarcode(patient) {
  return Boolean(resolvePatientBarcodeRaw(patient));
}
