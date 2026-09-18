import axios from "axios";

export const DOSAGE_FIELD_ENDPOINTS = {
  type: "type",
  frequency: "dosage-frequency",
  instruction: "instructions",
  durationType: "duration-type",
  duration: "duration",
  unit: "unit",
  quantity: "quantity",
  route: "route",
};

export const addDosageFieldValue = async ({
  field,
  value,
  doctor,
  drug,
  indication,
}) => {
  const slug = DOSAGE_FIELD_ENDPOINTS[field];

  if (!slug) {
    throw new Error(`Invalid dosage field: ${field}`);
  }

  if (value === undefined || value === null || String(value).trim() === "") {
    throw new Error("Please enter a value");
  }

  // Duration and quantity MUST be positive numbers
  let finalValue = String(value).trim();

  if (field === "duration" || field === "quantity") {
    const numberValue = Number(finalValue);

    if (!Number.isInteger(numberValue) || numberValue <= 0) {
      throw new Error(
        `${field === "duration" ? "Duration" : "Quantity"} must be a positive number`,
      );
    }

    if (numberValue > 32767) {
      throw new Error("Value cannot be greater than 32767");
    }

    finalValue = numberValue;
  };

  try {
    console.log("ADD DOSAGE FIELD:", {
      field,
      endpoint: `/apiV1/dosage-recommendations/add/${slug}/`,
      value: finalValue,
      doctor,
      drug,
    });

    const res = await axios.post(
      `/apiV1/dosage-recommendations/add/${slug}/`,
      {
        value: finalValue,
        doctor,
        drug,
        indication,
      },
    );

    console.log("ADD DOSAGE RESPONSE:", res.status, res.data);

    return res.data;
  } catch (err) {
    console.error(
      "ADD DOSAGE API ERROR:",
      err?.response?.status,
      err?.response?.data,
    );
    const msg =
      err?.response?.data?.message ||
      err?.response?.data?.detail ||
      `Failed to add ${field}`;

    throw new Error(msg);
  }
};