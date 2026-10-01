// Dental SVG Assets
// Upper Arch teeth (Crown at top, roots pointing down)
import upperIncisorImg from "../../../assest/images/dental/incisor 1.svg";
import upperCanineImg from "../../../assest/images/dental/canine 1.svg";
import upperPremolarImg from "../../../assest/images/dental/premolar 1.svg";
import upperMolarImg from "../../../assest/images/dental/molar 1.svg";

// Lower Arch teeth (Roots pointing up, crown at bottom)
import lowerIncisorImg from "../../../assest/images/dental/Upper_incisor 2.svg";
import lowerCanineImg from "../../../assest/images/dental/Upper_canine 3.svg";
import lowerPremolarImg from "../../../assest/images/dental/Upper_premolar 1.svg";
import lowerMolarImg from "../../../assest/images/dental/Upper_molar 4.svg";

// Condition definitions matching backend catalog
export const STATUS_OPTIONS = [
  { key: "healthy", label: "Healthy", color: "#34C759", bg: "#EAFBF0", border: "#86EFAC", defaultPrice: 0 },
  { key: "cavity", label: "Cavity", color: "#EF4444", bg: "#FEECEC", border: "#FCA5A5", defaultPrice: 0 },
  { key: "filling", label: "Filling", color: "#CA9200", bg: "#FEF7E6", border: "#FCD34D", defaultPrice: 1800 },
  { key: "root_canal", label: "Root canal", color: "#0019FF", bg: "#EBF0FF", border: "#93C5FD", defaultPrice: 6500 },
  { key: "crown", label: "Crown", color: "#8A38F5", bg: "#F5EEFF", border: "#C4B5FD", defaultPrice: 9000 },
  { key: "missing", label: "Missing tooth", color: "#7D1E0B", bg: "#FBECE9", border: "#FDBA74", defaultPrice: 1200 },
  { key: "recommended", label: "Recommended Treatment", color: "#1384E0", bg: "#E7F4FC", border: "#67E8F9", defaultPrice: 0 },
  { key: "braces", label: "Braces", color: "#5B7A99", bg: "#EEF2F6", border: "#5B7A99", defaultPrice: 42000 },
];

export const STATUS_MAP = STATUS_OPTIONS.reduce((acc, curr) => {
  acc[curr.key] = curr;
  return acc;
}, {});

// Finding tag options
export const FINDING_PRESETS = [
  "Cavity",
  "Fracture",
  "Discoloration",
  "Sensitivity",
  "Plaque Buildup",
  "Gum Recession",
  "Wear / Attritiion",
];

// Surface names mapping
export const SURFACE_LABELS = {
  B: "Buccal/Facial",
  M: "Mesial",
  O: "Occlusal/Incisal",
  D: "Distal",
  L: "L-lingual/palatal",
};

// 32 Adult Teeth in Universal & FDI Numbering
export const ALL_TEETH = [
  // Upper (Maxillary) 1 to 16
  { id: 1, number: 1, fdi: 18, name: "Third Molar (Wisdom)", type: "Molar", arch: "upper", asset: upperMolarImg },
  { id: 2, number: 2, fdi: 17, name: "Second Molar", type: "Molar", arch: "upper", asset: upperMolarImg },
  { id: 3, number: 3, fdi: 16, name: "First Molar", type: "Molar", arch: "upper", asset: upperMolarImg },
  { id: 4, number: 4, fdi: 15, name: "Second Premolar", type: "Premolar", arch: "upper", asset: upperPremolarImg },
  { id: 5, number: 5, fdi: 14, name: "First Premolar", type: "Premolar", arch: "upper", asset: upperPremolarImg },
  { id: 6, number: 6, fdi: 13, name: "Canine", type: "Canine", arch: "upper", asset: upperCanineImg },
  { id: 7, number: 7, fdi: 12, name: "Lateral Incisor", type: "Incisor", arch: "upper", asset: upperIncisorImg },
  { id: 8, number: 8, fdi: 11, name: "Central Incisor", type: "Incisor", arch: "upper", asset: upperIncisorImg },
  { id: 9, number: 9, fdi: 21, name: "Central Incisor", type: "Incisor", arch: "upper", asset: upperIncisorImg },
  { id: 10, number: 10, fdi: 22, name: "Lateral Incisor", type: "Incisor", arch: "upper", asset: upperIncisorImg },
  { id: 11, number: 11, fdi: 23, name: "Canine", type: "Canine", arch: "upper", asset: upperCanineImg },
  { id: 12, number: 12, fdi: 24, name: "First Premolar", type: "Premolar", arch: "upper", asset: upperPremolarImg },
  { id: 13, number: 13, fdi: 25, name: "Second Premolar", type: "Premolar", arch: "upper", asset: upperPremolarImg },
  { id: 14, number: 14, fdi: 26, name: "First Molar", type: "Molar", arch: "upper", asset: upperMolarImg },
  { id: 15, number: 15, fdi: 27, name: "Second Molar", type: "Molar", arch: "upper", asset: upperMolarImg },
  { id: 16, number: 16, fdi: 28, name: "Third Molar (Wisdom)", type: "Molar", arch: "upper", asset: upperMolarImg },

  // Lower (Mandibular) 32 down to 17
  { id: 32, number: 32, fdi: 48, name: "Third Molar (Wisdom)", type: "Molar", arch: "lower", asset: lowerMolarImg },
  { id: 31, number: 31, fdi: 47, name: "Second Molar", type: "Molar", arch: "lower", asset: lowerMolarImg },
  { id: 30, number: 30, fdi: 46, name: "First Molar", type: "Molar", arch: "lower", asset: lowerMolarImg },
  { id: 29, number: 29, fdi: 45, name: "Second Premolar", type: "Premolar", arch: "lower", asset: lowerPremolarImg },
  { id: 28, number: 28, fdi: 44, name: "First Premolar", type: "Premolar", arch: "lower", asset: lowerPremolarImg },
  { id: 27, number: 27, fdi: 43, name: "Canine", type: "Canine", arch: "lower", asset: lowerCanineImg },
  { id: 26, number: 26, fdi: 42, name: "Lateral Incisor", type: "Incisor", arch: "lower", asset: lowerIncisorImg },
  { id: 25, number: 25, fdi: 41, name: "Central Incisor", type: "Incisor", arch: "lower", asset: lowerIncisorImg },
  { id: 24, number: 24, fdi: 31, name: "Central Incisor", type: "Incisor", arch: "lower", asset: lowerIncisorImg },
  { id: 23, number: 23, fdi: 32, name: "Lateral Incisor", type: "Incisor", arch: "lower", asset: lowerIncisorImg },
  { id: 22, number: 22, fdi: 33, name: "Canine", type: "Canine", arch: "lower", asset: lowerCanineImg },
  { id: 21, number: 21, fdi: 34, name: "First Premolar", type: "Premolar", arch: "lower", asset: lowerPremolarImg },
  { id: 20, number: 20, fdi: 35, name: "Second Premolar", type: "Premolar", arch: "lower", asset: lowerPremolarImg },
  { id: 19, number: 19, fdi: 36, name: "First Molar", type: "Molar", arch: "lower", asset: lowerMolarImg },
  { id: 18, number: 18, fdi: 37, name: "Second Molar", type: "Molar", arch: "lower", asset: lowerMolarImg },
  { id: 17, number: 17, fdi: 38, name: "Third Molar (Wisdom)", type: "Molar", arch: "lower", asset: lowerMolarImg },
];

export const UPPER_TEETH = ALL_TEETH.filter((t) => t.arch === "upper");
export const LOWER_TEETH = ALL_TEETH.filter((t) => t.arch === "lower");

// FDI & Universal Lookup Helpers
export const FDI_TO_TOOTH = ALL_TEETH.reduce((acc, tooth) => {
  acc[tooth.fdi] = tooth;
  return acc;
}, {});

export const UNIVERSAL_TO_TOOTH = ALL_TEETH.reduce((acc, tooth) => {
  acc[tooth.number] = tooth;
  return acc;
}, {});
