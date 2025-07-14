import axios from "axios";

export const getTranslatedPrescription = async (
  prescription,
  targetLanguage
) => {
  if (targetLanguage === "en") return prescription;
  try {
    const values = {
      prescription: prescription?.map((each) => ({
        frequency_obj: {
          title: each?.frequency_obj?.title,
        },
        Intake_obj: {
          title: each?.Intake_obj?.title,
        },
        route_obj: {
          title: [
            each?.route_obj?.title ?? "",
            each?.route_obj?.description ?? "",
          ]?.join("*"),
        },
      })),
      instruction: "",
      advice: "",
    };
    const translationRes = await translateHandler(values, "en", targetLanguage);
    const translationData = translationRes?.data?.result;
    const prevMedicineData = JSON.parse(JSON.stringify(prescription));
    prevMedicineData?.forEach((each, ind) => {
      let route_obj_og =
        translationData?.prescription[ind]?.route_obj?.title.split("*");
      let route_obj = {
        title: route_obj_og[0] ?? "",
        description: route_obj_og[1] ?? "",
      };
      each.frequency_obj = {
        ...each?.frequency_obj,
        ...translationData?.prescription[ind]?.frequency_obj,
      };
      each.Intake_obj = {
        ...each?.Intake_obj,
        ...translationData?.prescription[ind]?.Intake_obj,
      };
      each.route_obj = {
        ...each?.route_obj,
        ...route_obj,
      };
    });
    return prevMedicineData;
  } catch (err) {
    console.error("Error while translating prescription medicines!");
    return prescription;
  }
};

export const getTranslatedInstruction = async (instruction, targetLanguage) => {
  if (targetLanguage === "en") return instruction;
  try {
    const values = {
      prescription: [],
      instruction: instruction?.join("*"),
      advice: "",
    };
    const translationRes = await translateHandler(values, "en", targetLanguage);
    const translationData = translationRes?.data?.result;
    const newInstruction = translationData?.instruction?.split("*");
    return newInstruction;
  } catch (err) {
    console.error("Error while translating Instruction!");
    return instruction;
  }
};

export const getTranslatedAdvice = async (advice, targetLanguage) => {
  if (targetLanguage === "en") return advice;
  try {
    const values = {
      prescription: [],
      advice: advice?.join("*"),
      instruction: "",
    };
    const translationRes = await translateHandler(values, "en", targetLanguage);
    const translationData = translationRes?.data?.result;
    const newAdvice = translationData?.advice?.split("*");
    return newAdvice;
  } catch (err) {
    console.error("Error while translating Advice!");
    return advice;
  }
};

export const getAllTranslated = async (
  prescription,
  instruction,
  advice,
  targetLanguage
) => {
  if (targetLanguage === "en")
    return {
      prescription,
      advice,
      instruction,
    };
  try {
    const values = {
      prescription: prescription?.map((each) => ({
        frequency_obj: {
          title: each?.frequency_obj?.title,
        },
        Intake_obj: {
          title: each?.Intake_obj?.title,
        },
        route_obj: {
          title: [
            each?.route_obj?.title ?? "",
            each?.route_obj?.description ?? "",
          ]?.join("*"),
        },
      })),
      instruction: instruction?.join("*"),
      advice: "",
    };
    const translationRes = await translateHandler(values, "en", targetLanguage);
    if (!translationRes || !translationRes.data || !translationRes.data.result) {
      // If translation failed, return original data
      return {
        prescription,
        advice,
        instruction,
      };
    }
    const translationData = translationRes.data.result;
    const prevMedicineData = JSON.parse(JSON.stringify(prescription));
    prevMedicineData?.forEach((each, ind) => {
      let route_obj_og =
        translationData?.prescription[ind]?.route_obj?.title.split("*");
      let route_obj = {
        title: route_obj_og[0] ?? "",
        description: route_obj_og[1] ?? "",
      };
      each.frequency_obj = {
        ...each?.frequency_obj,
        ...translationData?.prescription[ind]?.frequency_obj,
      };
      each.Intake_obj = {
        ...each?.Intake_obj,
        ...translationData?.prescription[ind]?.Intake_obj,
      };
      each.route_obj = {
        ...each?.route_obj,
        ...route_obj,
      };
    });
    return {
      prescription: prevMedicineData,
      advice: advice,
      instruction: translationData?.instruction?.split("*"),
    };
  } catch (err) {
    // If any error occurs, return original data
    console.error("Error while translating prescription medicines!", err);
    return {
      prescription,
      advice,
      instruction,
    };
  }
};

export const translateHandler = async (value, source, target) => {
  try {
    // const res = await axios.post("/apiV1/prescription-translator/", {
    //   source_language: source,
    //   target_language: target,
    //   input: value,
    // });
    // return res;
    return null;
  } catch (error) {
    // Log error but do not throw, always resolve
    console.error("Error in translateHandler:", error);
    return null;
  }
};
