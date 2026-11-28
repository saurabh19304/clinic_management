// MedicalHistorySection.tsx - Merged: JSX styling + real APIs + TypeScript

import React, { useState, useEffect, useCallback, useRef } from "react";

import { Input, Spin, message } from "antd";

import { SearchOutlined } from "@ant-design/icons";

import { MedicalHistorySectionProps } from "./types";

import { CategoryModal } from "./components/CategoryModal";

import medicalHistoryService from "../../../services/medicalHistoryService";

import { addEmrTrainingData } from "../../../services/emrTrainingDataService";

import {
  fetchMedicalHistoryOnSectionOpen,
  fetchCommonSuggestions,
  searchMedicalHistory,
} from "./api";

// @ts-ignore
import "./MedicalHistorySectionJSX.css";
import { cleanMedicalHistoryLabel, isCustomItemOrQuestion, isSurgicalOrProcedureItem } from "../../../utils/cleanMedicalHistory";

import { useDebouncedValue } from "../shared/useDebounce";
import {
  getConsistentConfidence,
  getCategoryDisplayPrefix,
  formatMedicalHistoryItemLabel,
} from "./medicalHistoryFormatters";

export {
  getConsistentConfidence,
  getCategoryDisplayPrefix,
  formatMedicalHistoryItemLabel,
} from "./medicalHistoryFormatters";

// Maps frontend category ID to backend expected tab name

const mapFrontendToBackendTab = (catId: string): string => {
  const map: Record<string, string> = {
    allergies: "allergic_information",

    procedures: "procedure",

    other_history: "other_medical_history",
  };

  return map[catId] || catId;
};

// ── Maps backend category IDs → AddNewQuestionModal keys ─────────────────────

const MODAL_KEY_MAP: Record<string, string> = {
  medical_problems: "medicalProblems",

  surgical_history: "surgicalHistory",

  family_history: "familyHistory",

  lifestyle: "lifestyle",

  risk_factors: "riskFactor",

  allergies: "allergies",

  procedures: "procedure",

  other_history: "other",

  custom_questions: "custom",
};

/** Convert backend catalog shapes → AddNewQuestionModal `categories` format */

const transformToModalCategories = (data: any): any[] => {
  // Array of category objects  e.g. [{ id, name, chips: [{label}] }]

  if (Array.isArray(data)) {
    return data.map((cat: any) => ({
      key: MODAL_KEY_MAP[cat.id] || cat.key || cat.id,

      label: cat.name || cat.label,

      type: cat.type || "chip_selection",

      options: (cat.chips || cat.options || cat.items || [])
        .map((c: any) => {
          if (typeof c === "string") return { label: c, confidence: getConsistentConfidence(c, null) };
          const label = c.label || c.name || c.text || "";
          const rawConf =
            c.confidence ?? c.relevance_score ?? c.ml_score ?? null;
          const confidence = getConsistentConfidence(label, rawConf);
          return label ? { label, confidence } : null;
        })
        .filter(Boolean),
    }));
  }

  // results_by_category object  e.g. { medical_problems: { results: [{name}] } }

  if (data && typeof data === "object") {
    return Object.entries(data).map(([id, catData]: [string, any]) => ({
      key: MODAL_KEY_MAP[id] || id,

      label: id
        .split("_")
        .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" "),

      type: "chip_selection",

      options: (catData?.results || catData?.chips || [])
        .map((c: any) => {
          if (typeof c === "string") return { label: c, confidence: getConsistentConfidence(c, null) };
          const label = c.label || c.name || c.text || "";
          const rawConf =
            c.confidence ?? c.relevance_score ?? c.ml_score ?? null;
          const confidence = getConsistentConfidence(label, rawConf);
          return label ? { label, confidence } : null;
        })
        .filter(Boolean),
    }));
  }

  return [];
};

// ── Hardcoded categories ──────────────────────────────────────────────────────

const CATEGORIES = [
  { id: "medical_problems", label: "Medical Problems" },

  { id: "surgical_history", label: "Surgical History" },

  { id: "family_history", label: "Family History" },

  { id: "lifestyle", label: "Life Style" },

  { id: "risk_factors", label: "Risk Factors" },

  { id: "allergies", label: "Allergic Information" },

  { id: "procedures", label: "Procedure" },

  { id: "other_history", label: "Other Medical History" },

  { id: "custom_questions", label: "Custom Questions" },
];

// ── Component ─────────────────────────────────────────────────────────────────

export const MedicalHistorySection = React.forwardRef<any, any>(
  (
    {
      isOpen,
      doctorId,
      patientId,
      appointmentId,

      previewItems,
      onRemoveChip,
      onClearAll,
      onCategoryClick,
      onSelectChip,

      onPastHistory,
      onDataChange,
      medicalHistorySaving,
      emrSuggestions,
      selectedSymptoms,

      selectedDiagnosis,
    },
    ref,
  ) => {
    const [modalOptionsLoading, setModalOptionsLoading] = useState(false);
    // const [mldata, setMldata] = useState([]);
    const doctorIdStr =
      doctorId == null || doctorId === "" ? "" : String(doctorId);

    const patientIdStr =
      patientId == null || patientId === "" ? "" : String(patientId);

    const appointmentIdStr =
      appointmentId == null || appointmentId === ""
        ? ""
        : String(appointmentId);

    // Modal category options (from ML API or catalog API fallback)

    const [modalCategories, setModalCategories] = useState<any[]>([]);
    const sectionSuggestionsCacheRef = useRef<Record<string, any[]>>({});
    // const token = localStorage.getItem("authToken");

    // Merge EMR ML suggestions into modalCategories options

// const MlRecommendation = useCallback(async () => {
//   try {
//     const res = await axios.get('/apiV1/dosage-recommendations/', {
//       headers: {
//         Authorization: `Bearer ${token}`,
//       },
//     });

//     console.log('the data is-------', res.data);
//     setMldata(res.data);
//   } catch (err) {
//     console.error('Failed to fetch dosage recommendations:', err);
//   }
// }, [token]);

// useEffect(() => {
//   MlRecommendation();
// }, [MlRecommendation]);


const finalModalCategories = React.useMemo(() => {
  if (!emrSuggestions || Object.keys(emrSuggestions).length === 0) {
    return modalCategories;
  }

  // Map of Medical History modal keys to EMR ML backend keys (supporting both singular and plural keys)
  const modalKeyToMlTabMap: Record<string, string[]> = {
    medicalProblems: ["medical_problem", "medical_problems"],
    familyHistory: ["family_history", "family_histories"],
    lifestyle: ["lifestyle", "lifestyles"],
    riskFactor: ["risk_factor", "risk_factors"],
    allergies: ["allergy", "allergies", "allergic_information"],
  };

  return modalCategories.map(cat => {
    const candidateKeys = modalKeyToMlTabMap[cat.key] || [cat.key];
    const matchedKey = candidateKeys.find(k => emrSuggestions && Array.isArray(emrSuggestions[k]) && emrSuggestions[k].length > 0);

    if (matchedKey && emrSuggestions[matchedKey]) {
      const mlChips = (emrSuggestions[matchedKey] || [])
        .map((s: any) => {

          const label = s.label || (typeof s === 'string' ? s : '');


          return label
            ? {
                label,
                confidence: getConsistentConfidence(label, s.confidence ?? null),
              }
            : null;
        })
        .filter(Boolean);

      // Combine keeping order (suggestions first)
      const existingSet = new Set(
        (cat.options || []).map((o: any) => o.label)
      );

      const suggestions = mlChips.filter(
        (s: any) => !existingSet.has(s.label)
      );

      return {
        ...cat,
        options: [
          ...suggestions,
          ...(cat.options || []),
        ].slice(0, 10),
      };
    }

    return cat;
  });
}, [modalCategories, emrSuggestions]);

    // Search

    const [searchValue, setSearchValue] = useState("");

    const [searchResults, setSearchResults] = useState<any[]>([]);

    const [showSuggestions, setShowSuggestions] = useState(false);

    const [activeIndex, setActiveIndex] = useState(-1);

    const [isSearching, setIsSearching] = useState(false);

    const [isAdding, setIsAdding] = useState(false);

    // Common suggestions with confidence (fetched on section open)

    const [
      commonSuggestionsWithConfidence,
      setCommonSuggestionsWithConfidence,
    ] = useState<any[]>([]);

    // Modal

    const [modalCategory, setModalCategory] = useState<{
      id: string;
      label: string;
    } | null>(null);

    // Chip hover

    const [hoveredChip, setHoveredChip] = useState<number | null>(null);

    const searchRowRef = useRef<HTMLDivElement>(null);
    const suggestionsRef = useRef<HTMLDivElement | null>(null);
    const loadedContextRef = useRef<string | null>(null);

    useEffect(() => {
      if (activeIndex >= 0 && suggestionsRef.current) {
        const items = suggestionsRef.current.querySelectorAll('.medical-history-suggestion-item');
        if (items[activeIndex]) {
          (items[activeIndex] as HTMLElement).scrollIntoView({ block: 'nearest' });
        }
      }
    }, [activeIndex]);

    const debouncedQuery = useDebouncedValue(searchValue, 300);

    // ── Load modal catalog options when section opens ────────────────────────

    useEffect(() => {
      if (!isOpen || !doctorIdStr || !patientIdStr || !appointmentIdStr) return;

      const contextKey = `${doctorIdStr}_${patientIdStr}_${appointmentIdStr}`;
      if (loadedContextRef.current === contextKey) return;
      loadedContextRef.current = contextKey;

      const load = async () => {
        // 3. Category chip options for modals

        //    Try ML on-section-open API first (returns catalog_data with ML-ranked chips)

        //    Fallback → catalog API

        try {
          const mlRes = await fetchMedicalHistoryOnSectionOpen(doctorIdStr, {
            patient_id: patientIdStr,

            appointment_id: appointmentIdStr,

            session_context: {
              time_of_day:
                new Date().getHours() < 12
                  ? "morning"
                  : new Date().getHours() < 17
                    ? "afternoon"
                    : "evening",

              day_of_week: [
                "sunday",
                "monday",
                "tuesday",
                "wednesday",
                "thursday",
                "friday",
                "saturday",
              ][new Date().getDay()],

              clinic_location: "main",
            },
          });

          const catalogData = mlRes?.data?.catalog_data;

          if (catalogData) {
            setModalCategories(transformToModalCategories(catalogData));

            return; // ML succeeded — done
          }
        } catch {
          // ML API not live yet — fall through to catalog API
        }

        // Fallback: load category list from catalog API (structure only, no default chips)

        try {
          const catRes = await medicalHistoryService.getCategories(doctorIdStr);

          const cats = catRes?.data?.categories || catRes?.data || [];

          if (cats.length) {
            const structureOnly = cats.map((c: any) => ({
              ...c,

              chips: [],

              options: [],
            }));

            setModalCategories(transformToModalCategories(structureOnly));
          }
        } catch (err) {
          console.warn("Could not load modal category structure:", err);

          setModalCategories([]); // AddNewQuestionModal will use its own FALLBACK_OPTIONS
        }

        // Load common suggestions with confidence for all categories (for the search dropdown)

        if (patientIdStr) {
          try {
            const allTabs = [
              "medical_problems",
              "surgical_history",
              "family_history",
              "lifestyle",
              "risk_factors",
              "allergic_information",
              "procedure",
              "other_medical_history",
            ];

            const allSuggestions: any[] = [];

            await Promise.allSettled(
              allTabs.map(async (tab) => {
                try {
                  const res = await fetchCommonSuggestions(doctorIdStr, {
                    tab,

                    patient_id: patientIdStr ? Number(patientIdStr) : undefined,

                    limit: 10,
                  });

                  if (res?.suggestions?.length > 0) {
                    res.suggestions.forEach((s: any) => {
                      if ((tab === "medical_problems" || tab === "medicalProblems") && (isCustomItemOrQuestion(s) || isSurgicalOrProcedureItem(s))) {
                        return;
                      }
                      const confidenceValue = getConsistentConfidence(s.chip_label || s.label, s.confidence);

                      allSuggestions.push({
                        id: s.chip_id || `common-${s.chip_label}`,

                        label: s.chip_label || s.label,

                        confidence: confidenceValue,

                        category_id: tab,

                        category_display:
                          s.tab_label ||
                          tab
                            .replace(/_/g, " ")
                            .replace(/\b\w/g, (c: string) => c.toUpperCase()),
                      });
                    });
                  }
                } catch {
                  /* skip individual tab errors */
                }
              }),
            );

            if (allSuggestions.length > 0) {
              setCommonSuggestionsWithConfidence(allSuggestions);
            }
          } catch (err) {
            console.warn(
              "Could not load common suggestions with confidence:",
              err,
            );
          }
        }
      };

      load();
    }, [isOpen, doctorIdStr, patientIdStr, appointmentIdStr]);

    // ── Close suggestions on outside click ────────────────────────────────────

    useEffect(() => {
      const handler = (e: MouseEvent) => {
        if (
          searchRowRef.current &&
          !searchRowRef.current.contains(e.target as Node)
        )
          setShowSuggestions(false);
      };

      document.addEventListener("mousedown", handler);

      return () => document.removeEventListener("mousedown", handler);
    }, []);

    // ── Trigger search ─────────────────────────────────────────────────────────

    useEffect(() => {
      if (doctorIdStr) runSearch(debouncedQuery);

      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debouncedQuery, doctorIdStr]);

    // ── Re-trigger search when common suggestions (with confidence) load in ────

    // commonSuggestionsWithConfidence loads asynchronously; if the user already

    // has the dropdown open (or searchValue is empty), we need to re-run so the

    // confidence scores actually appear in the results list.

    useEffect(() => {
      if (
        (commonSuggestionsWithConfidence.length > 0 || previewItems?.length >= 0) &&
        !debouncedQuery.trim() &&
        doctorIdStr
      ) {
        runSearch("");
      }

      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [commonSuggestionsWithConfidence, previewItems]);

    // ── Search API  POST /apiV1/medical-history/{doctorId}/intelligent-search/ ──

    const TAB_DISPLAY_MAP: Record<string, string> = {
      medical_problems: "Medical Problems",
      medicalProblems: "Medical Problems",
      surgical_history: "Surgical History",
      surgicalHistory: "Surgical History",
      family_history: "Family History",
      familyHistory: "Family History",
      lifestyle: "Life Style",
      risk_factors: "Risk Factors",
      riskFactor: "Risk Factors",
      allergic_information: "Allergic Information",
      allergies: "Allergic Information",
      procedure: "Procedure",
      procedures: "Procedure",
      other_medical_history: "Other Medical History",
      other_history: "Other Medical History",
      other: "Other Medical History",
      custom_questions: "Custom Questions",
      custom: "Custom Questions",
    };

    const runSearch = useCallback(
      async (query: string) => {
        try {
          setIsSearching(true);

          const selectedLabels = new Set<string>();
          (previewItems || []).forEach((item: any) => {
            const raw = typeof item === "string" ? item : item?.label || item?.name || "";
            if (!raw) return;
            selectedLabels.add(raw.toLowerCase().trim());
            const cleaned = cleanMedicalHistoryLabel(raw).toLowerCase().trim();
            if (cleaned) selectedLabels.add(cleaned);
            if (raw.includes(":")) {
              const afterColon = raw.split(":")[1]?.toLowerCase().trim();
              if (afterColon) selectedLabels.add(afterColon);
            }
          });

          // Empty query: show balanced common suggestions across ALL categories with confidence
          if (!query.trim()) {
            let suggestionsList: any[] = [];
            if (commonSuggestionsWithConfidence.length > 0) {
              suggestionsList = [...commonSuggestionsWithConfidence];
            } else {
              // Gather balanced options across all finalModalCategories
              finalModalCategories.forEach((cat) => {
                const categoryDisplay = TAB_DISPLAY_MAP[cat.key] || cat.label || cat.key;
                (cat.options || []).slice(0, 3).forEach((opt: string | any) => {
                  const label = typeof opt === "string" ? opt : opt.label;
                  const rawConf = typeof opt === "object" && opt !== null ? opt.confidence : null;
                  const confidence = getConsistentConfidence(label, rawConf);
                  suggestionsList.push({
                    id: `default-${cat.key}-${label.replace(/\s+/g, "_").toLowerCase()}`,
                    label,
                    confidence,
                    category_id: cat.key,
                    category_display: categoryDisplay,
                  });
                });
              });
            }

            // Deduplicate suggestions by lowercase label, keeping the one with highest confidence
            const deduplicatedMap = new Map<string, any>();
            suggestionsList.forEach((s) => {
              const label = (s.label || s.chip_label || "").trim();
              if (!label) return;
              const cat = s.category_id || s.category || "";
              if ((!cat || cat === "medical_problems" || cat === "medicalProblems") && (isCustomItemOrQuestion(s) || isSurgicalOrProcedureItem(s))) {
                return;
              }
              const key = label.toLowerCase();
              if (selectedLabels.has(key)) return;

              const rawConf = getConsistentConfidence(label, s.confidence);
              const existing = deduplicatedMap.get(key);
              if (!existing) {
                deduplicatedMap.set(key, {
                  ...s,
                  label,
                  confidence: rawConf,
                  category_display: TAB_DISPLAY_MAP[s.category_id] || s.category_display || "Medical History",
                });
              } else {
                const existingConf = existing.confidence != null ? Number(existing.confidence) : -1;
                const newConf = rawConf != null ? Number(rawConf) : -1;
                if (newConf > existingConf) {
                  deduplicatedMap.set(key, {
                    ...s,
                    label,
                    confidence: rawConf,
                    category_display: TAB_DISPLAY_MAP[s.category_id] || s.category_display || existing.category_display || "Medical History",
                  });
                }
              }
            });

            const filtered = Array.from(deduplicatedMap.values());
            // Sort by confidence descending
            filtered.sort((a, b) => (Number(b.confidence) || 0) - (Number(a.confidence) || 0));

            setSearchResults(filtered.slice(0, 10));
            setIsSearching(false);
            return;
          }

          // If query is short (1 character), do local search from loaded options/suggestions
          // Backend /apiV1/medical-history/search/ requires at least 2 characters
          if (query.trim().length < 2) {
            const q = query.trim().toLowerCase();
            const localMatches: any[] = [];
            const allLocalSources: any[] = [
              ...commonSuggestionsWithConfidence,
            ];
            finalModalCategories.forEach((cat) => {
              (cat.options || []).forEach((opt: string | any) => {
                const label = typeof opt === "string" ? opt : opt?.label || opt?.name;
                if (!label) return;
                const rawConf = typeof opt === "object" && opt !== null ? opt.confidence : null;
                allLocalSources.push({
                  id: `local-${cat.key}-${String(label).toLowerCase().replace(/\s+/g, '_')}`,
                  label,
                  confidence: getConsistentConfidence(label, rawConf),
                  category_id: cat.key,
                  category_display: TAB_DISPLAY_MAP[cat.key] || cat.label || cat.key,
                });
              });
            });

            const seenKeys = new Set<string>();
            allLocalSources.forEach((item) => {
              const lbl = cleanMedicalHistoryLabel(item.label || item.chip_label || "");
              if (!lbl) return;
              const k = lbl.toLowerCase();
              if (k.includes(q) && !seenKeys.has(k) && !selectedLabels.has(k)) {
                seenKeys.add(k);
                localMatches.push({
                  ...item,
                  label: lbl,
                  confidence: getConsistentConfidence(lbl, item.confidence),
                });
              }
            });

            localMatches.sort((a, b) => (Number(b.confidence) || 0) - (Number(a.confidence) || 0));
            const topResults = localMatches.slice(0, 10);

            // Add custom history item prompt if needed
            topResults.push({
              id: "custom-history-item",
              label: query.trim(),
              isCustom: true,
              category_id: "medical_problems",
              category_display: "Custom Item",
            });

            setSearchResults(topResults);
            setIsSearching(false);
            return;
          }

          let res: any = null;

          try {
            res = await searchMedicalHistory(doctorIdStr, {
              query,
              patient_id: patientIdStr ? Number(patientIdStr) : undefined,
            } as any);
          } catch (mlErr) {
            // ML search is optional; proceed to database search
          }

          // Fallback: If ML search failed or returned empty results, query the database search API
          if (!res || !Array.isArray(res.results) || res.results.length === 0) {
            try {
              const dbRes = await medicalHistoryService.searchItems(
                doctorIdStr,
                query,
              );

              if (dbRes) {
                res = dbRes;
              }
            } catch (dbErr) {
              // Gracefully continue
            }
          }

          const deduplicatedResultsMap = new Map<string, any>();

          const addResultItem = (item: any, catId: string, defaultCatDisplay: string) => {
            const rawLbl = (item.chip_label || item.label || item.name || item.text || item.id || "").trim();
            const lbl = cleanMedicalHistoryLabel(rawLbl);
            if (!lbl) return;
            if ((catId === "medical_problems" || catId === "medicalProblems") && (isCustomItemOrQuestion(item) || isCustomItemOrQuestion(rawLbl) || isCustomItemOrQuestion(lbl) || isSurgicalOrProcedureItem(item) || isSurgicalOrProcedureItem(rawLbl) || isSurgicalOrProcedureItem(lbl))) {
              return;
            }
            const key = lbl.toLowerCase();
            if (selectedLabels.has(key)) return;

            const rawConf = item.confidence ??
              item.relevance_score ??
              item.ml_score ??
              item.relevance ??
              item.confidence_score ??
              item.score ??
              null;
            const conf = getConsistentConfidence(lbl, rawConf);

            const catDisplay = TAB_DISPLAY_MAP[catId] ||
              item.tab_label ||
              item.category_display ||
              defaultCatDisplay;

            const entry = {
              ...item,
              label: lbl,
              id: item.chip_id || item.id || item._id || item.name || `mh-${Date.now()}`,
              confidence: conf != null ? Number(conf) : null,
              category_id: catId,
              category_display: catDisplay,
            };

            const existing = deduplicatedResultsMap.get(key);
            if (!existing) {
              deduplicatedResultsMap.set(key, entry);
            } else {
              const existingConf = existing.confidence != null ? Number(existing.confidence) : -1;
              const newConf = entry.confidence != null ? Number(entry.confidence) : -1;
              if (newConf > existingConf) {
                deduplicatedResultsMap.set(key, entry);
              }
            }
          };

          const resultsArray = Array.isArray(res?.results)
            ? res.results
            : Array.isArray(res?.data?.results)
              ? res.data.results
              : Array.isArray(res)
                ? res
                : [];
          const categoriesData =
            res?.results_by_category ||
            (!Array.isArray(res?.results) && typeof res?.results === 'object' ? res?.results : null) ||
            res?.data?.results_by_category ||
            (!Array.isArray(res?.data?.results) && typeof res?.data?.results === 'object' ? res?.data?.results : null);

          if (Array.isArray(resultsArray) && resultsArray.length > 0) {
            resultsArray.forEach((item: any) => {
              const catId = item.category_id || item.tab || item.category || "medical_problems";
              addResultItem(item, catId, "Medical Problems");
            });
          } else if (categoriesData) {
            Object.entries(categoriesData).forEach(
              ([cat, data]: [string, any]) => {
                const rows = Array.isArray(data) ? data : data?.results || [];
                rows.forEach((item: any) => {
                  const catId = item.category_id || cat || "medical_problems";
                  const defaultDisplay = cat
                    .split("_")
                    .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
                    .join(" ");
                  addResultItem(item, catId, defaultDisplay);
                });
              },
            );
          }

          const flat = Array.from(deduplicatedResultsMap.values());
          // Sort by confidence descending
          flat.sort((a, b) => (Number(b.confidence) || 0) - (Number(a.confidence) || 0));
          const topResults = flat.slice(0, 10);

          // Allow adding custom history if exact match not found
          if (query && query.trim().length > 0) {
            const exactMatch =
              topResults.some(
                (s) => s.label?.toLowerCase() === query.trim().toLowerCase(),
              ) || selectedLabels.has(query.trim().toLowerCase());

            if (!exactMatch) {
              topResults.push({
                id: "custom-" + Date.now(),
                label: query.trim(),
                category_id: "medical_problems",
                category_display: `Add "${query.trim()}" as new`,
                confidence: getConsistentConfidence(query.trim()),
                is_new: true,
              });
            }
          }

          setSearchResults(topResults);
        } catch (err) {
          console.error("Search error:", err);
          setSearchResults([]);
        } finally {
          setIsSearching(false);
        }
      },
      [
        commonSuggestionsWithConfidence,
        doctorIdStr,
        finalModalCategories,
        patientIdStr,
        previewItems,
      ],
    );

    const handleSuggestionClick = useCallback(
      (suggestion: any) => {
        setTimeout(async () => {
          try {
            const rawName =
              suggestion.label ||
              suggestion.chip_label ||
              suggestion.name ||
              (typeof suggestion === "string" ? suggestion : "Unknown");

            const catId = suggestion.category_id || suggestion.category || "medical_problems";
            const name = formatMedicalHistoryItemLabel(rawName, catId);

            if (suggestion.is_new) {
              try {
                await addEmrTrainingData("medical_history", name);
                message.success("Added successfully.");
              } catch (e) {}

              await medicalHistoryService.createItem(doctorIdStr, {
                name,
                chip_label: name,
                category_id: catId,
                patient_id: patientIdStr,
              }).catch((e: any) => console.warn("Failed to create medical history item:", e));
            }

            onSelectChip?.({ ...suggestion, label: name, name, chip_label: name, category_id: catId, category: catId });

            onDataChange?.({
              selected_items: [],
              custom_items: [],
              clinical_notes: "",
            });

            setSearchValue("");
            setShowSuggestions(false);
          } catch (err) {
            console.error("Failed to add item:", err);
          }
        }, 0);
      },
      [doctorIdStr, onDataChange, onSelectChip, patientIdStr],
    );

    const handleAddAsNew = async () => {
      if (!searchValue || !searchValue.trim()) return;

      const value = searchValue.trim();

      setIsAdding(true);

      try {
        addEmrTrainingData("medical_history", value).catch(() => {});

        // Add the new item to medical history
        await medicalHistoryService.createItem(doctorIdStr, {
          name: value,
          chip_label: value,
          category_id: "medical_problems",
          patient_id: patientIdStr,
        }).catch((e: any) => console.warn("Failed to create medical history item:", e));

        const uniqueCustomId = `custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        onSelectChip?.({
          id: uniqueCustomId,
          label: value,
          name: value,
          chip_label: value,
          category_id: "medical_problems",
          category: "medical_problems"
        });

        onDataChange?.({
          selected_items: [],
          custom_items: [],
          clinical_notes: "",
        });

        setSearchValue("");
        setShowSuggestions(false);
        message.success(`Added "${value}" to medical history.`);
      } catch (err: any) {
        message.error(err?.error || err?.message || "Couldn't save, please try again.");
      } finally {
        setIsAdding(false);
      }
    };

    // ── Remove chip  DELETE /apiV1/medical-history/items/{id}/ ───────────────

    const handleChipRemove = useCallback(
      async (item: any) => {
        // Deselect the chip from current selected items in prescription
        onRemoveChip?.(item);

        // Only call deleteItem if this is an explicitly created custom catalog item
        const id = typeof item === "string" ? null : item?.id;
        const isCustomCreatedItem = item?.is_custom_created && id && !String(id).startsWith("local-") && !String(id).startsWith("default-");
        if (isCustomCreatedItem) {
          try {
            await medicalHistoryService.deleteItem(id);
          } catch (err) {}
        }
      },
      [onRemoveChip],
    );

    // ── Modal save  POST /apiV1/medical-history/items/ ────────────────────────

    const handleModalSave = useCallback(
      async (data: any, categoryId: string) => {
        try {
          const categoryLabelMap: Record<string, string> = {
            medical_problems: "Medical Problems",
            surgical_history: "Surgical History",
            family_history: "Family History",
            lifestyle: "Life Style",
            risk_factors: "Risk Factors",
            allergies: "Allergic Information",
            procedures: "Procedure",
            procedure: "Procedure",
            other_history: "Other Medical History",
            custom_questions: "Custom Questions",
          };

          const formatAnswerLabel = (value: any) => {
            if (!value) return "";
            const normalized = String(value).replace(/_/g, " ").trim();
            return normalized.charAt(0).toUpperCase() + normalized.slice(1);
          };

          const isCustom = categoryId === "custom_questions" || data.category === "custom";
          const isYesNoCategory =
            categoryId === "surgical_history" || categoryId === "procedures" || categoryId === "procedure";

          const effectiveCategoryId = isCustom ? "custom_questions" : categoryId;
          const backendCategoryId = mapFrontendToBackendTab(effectiveCategoryId);

          if (isCustom) {
            const allItems = (data.allSelectedQuestions && Array.isArray(data.allSelectedQuestions) && data.allSelectedQuestions.length > 0)
              ? data.allSelectedQuestions
              : [data];

            for (const item of allItems) {
              const qText = item.question || item.questionText || item.label || "Custom Medical History";
              const ans = item.answer || item.selectedAnswer || item.userAnswer;
              let ansText = "";
              if (Array.isArray(ans)) {
                ansText = ans.filter(Boolean).join(", ");
              } else if (ans !== undefined && ans !== null && String(ans).trim()) {
                ansText = String(ans).trim();
              }
              const displayLabel = item.label || (ansText ? `${qText}: ${ansText}` : qText);
              try {
                await addEmrTrainingData("medical_history", displayLabel);
              } catch (e) {}

              const res = await medicalHistoryService.createItem(doctorIdStr, {
                name: displayLabel,
                category_id: backendCategoryId,
                notes: item.notes || "",
                severity: item.severity || null,
                duration: item.durationSince
                  ? item.durationSince.format?.("YYYY-MM-DD")
                  : null,
                secondary: item.secondaryYesNo || null,
                patient_id: patientIdStr,
              });

              const chipPayload = {
                ...(res?.data || {}),
                id: res?.data?.id || item.id || `custom-${Date.now()}-${Math.random()}`,
                questionId: item.id || item.questionId,
                question_id: item.id || item.question_id,
                customQuestionId: item.id || item.customQuestionId,
                label: displayLabel,
                name: displayLabel,
                category_id: backendCategoryId,
                category: "custom",
                question: qText,
                questionText: qText,
                answer: ansText,
                userAnswer: ans,
                selectedAnswer: ansText,
                answer_type: item.answer_type || item.type,
                options: item.options,
                required: item.required,
              };

              onSelectChip?.(chipPayload);
            }
            message.success(
              allItems.length > 1
                ? `${allItems.length} custom questions added successfully.`
                : "Custom medical history added successfully."
            );
          } else if (
            data.selectedItems &&
            Array.isArray(data.selectedItems)
          ) {
            const categoryPrefix = getCategoryDisplayPrefix(backendCategoryId).toLowerCase();

            // Find existing preview items that belong to this category
            const isOtherCategory = backendCategoryId === "other_medical_history";
            const existingItemsForCategory = (previewItems || []).filter((p: any) => {
              const pCat = typeof p === "object" && p !== null ? (p.category_id || p.category) : null;
              const pRaw = typeof p === "string" ? p : (p.label || p.name || "");
              const pPrefix = (pRaw.match(/^([^:]+):/) || [])[1]?.trim().toLowerCase();
              if (isOtherCategory) {
                return (pCat && (pCat === "other_medical_history" || pCat === "other_history" || pCat === "other")) ||
                  pPrefix === "other medical history" || pPrefix === "other" || pPrefix === "hospitalization";
              }
              return (pCat && mapFrontendToBackendTab(pCat) === backendCategoryId) || (pPrefix && pPrefix === categoryPrefix);
            });

            const existingNamesSet = new Set(
              existingItemsForCategory.map((p: any) => {
                const pRaw = typeof p === "string" ? p : (p.label || p.name || "");
                return cleanMedicalHistoryLabel(pRaw).toLowerCase().trim();
              })
            );

            const submittedNamesSet = new Set(
              (data.selectedItems || []).map((s: string) => cleanMedicalHistoryLabel(s).toLowerCase().trim())
            );

            // 1. Remove items that were deleted by user from above the search box
            for (const existingItem of existingItemsForCategory) {
              const raw = typeof existingItem === "string" ? existingItem : (existingItem.label || existingItem.name || "");
              const clean = cleanMedicalHistoryLabel(raw).toLowerCase().trim();
              if (!submittedNamesSet.has(clean)) {
                onRemoveChip?.(existingItem);
              }
            }

            // 2. Save each newly selected item separately with category prefix
            for (const itemLabel of data.selectedItems) {
              const clean = cleanMedicalHistoryLabel(itemLabel);
              if (!clean) continue;
              if (existingNamesSet.has(clean.toLowerCase().trim())) {
                // Already in preview - do not duplicate
                continue;
              }

              const formattedLabel = formatMedicalHistoryItemLabel(clean, backendCategoryId);
              const res = await medicalHistoryService.createItem(doctorIdStr, {
                name: formattedLabel,
                category_id: backendCategoryId,
                notes: data.notes || "",
                severity: data.severity || null,
                duration: data.durationSince
                  ? data.durationSince.format?.("YYYY-MM-DD")
                  : null,
                secondary: data.secondaryYesNo || null,
                patient_id: patientIdStr,
              });

              if (res?.success && res.data) {
                onSelectChip?.({
                  ...res.data,
                  label: formattedLabel,
                  name: formattedLabel,
                  category_id: backendCategoryId,
                  category: backendCategoryId,
                });
              } else {
                onSelectChip?.({
                  label: formattedLabel,
                  name: formattedLabel,
                  category_id: backendCategoryId,
                  category: backendCategoryId,
                });
              }
            }
          } else {
            const rawDisplayLabel =
              data.displayLabel ||
              data.label ||
              (isYesNoCategory
                ? `${categoryLabelMap[categoryId] || data.label || "Procedure"}${data.surgicalAnswer ? ` (${formatAnswerLabel(data.surgicalAnswer)})` : ""}`
                : categoryLabelMap[categoryId] || "Unknown");

            const displayLabel = formatMedicalHistoryItemLabel(rawDisplayLabel, backendCategoryId);

            // Remove existing item for this single-choice / text category if already present
            const categoryPrefix = getCategoryDisplayPrefix(backendCategoryId).toLowerCase();
            const isOtherCategory = backendCategoryId === "other_medical_history";
            const existingItemsForCategory = (previewItems || []).filter((p: any) => {
              const pCat = typeof p === "object" && p !== null ? (p.category_id || p.category) : null;
              const pRaw = typeof p === "string" ? p : (p.label || p.name || "");
              const pPrefix = (pRaw.match(/^([^:]+):/) || [])[1]?.trim().toLowerCase();
              if (isOtherCategory) {
                return (pCat && (pCat === "other_medical_history" || pCat === "other_history" || pCat === "other")) ||
                  pPrefix === "other medical history" || pPrefix === "other" || pPrefix === "hospitalization";
              }
              if (backendCategoryId === "procedure") {
                return /procedure/i.test(pRaw) || (pCat && (pCat === "procedure" || pCat === "procedures"));
              }
              if (backendCategoryId === "surgical_history") {
                return /surgical\s*history/i.test(pRaw) || (pCat && (pCat === "surgical_history" || pCat === "surgicalhistory"));
              }
              return (pCat && mapFrontendToBackendTab(pCat) === backendCategoryId) || (pPrefix && pPrefix === categoryPrefix);
            });
            existingItemsForCategory.forEach((ex) => onRemoveChip?.(ex));

            const res = await medicalHistoryService.createItem(doctorIdStr, {
              name: displayLabel,
              category_id: backendCategoryId,
              notes: data.notes || "",
              severity: data.severity || null,
              duration: data.durationSince
                ? data.durationSince.format?.("YYYY-MM-DD")
                : null,
              secondary: data.secondaryYesNo || null,
              patient_id: patientIdStr,
            });

            if (res?.success && res.data) {
              onSelectChip?.({
                ...res.data,
                label: displayLabel,
                name: displayLabel,
                category_id: backendCategoryId,
                category: backendCategoryId,
              });
            } else {
              onSelectChip?.({
                label: displayLabel,
                name: displayLabel,
                category_id: backendCategoryId,
                category: backendCategoryId,
              });
            }
          }

          onDataChange?.({
            selected_items: [],
            custom_items: [],
            clinical_notes: "",
          });
        } catch (err) {
          console.error("Failed to save modal item:", err);
        } finally {
          setModalCategory(null);
        }
      },
      [doctorIdStr, onDataChange, onSelectChip, onRemoveChip, patientIdStr, previewItems],
    );

    // ── Keyboard nav ──────────────────────────────────────────────────────────

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (searchResults.length > 0 ? (i + 1) % searchResults.length : -1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => (searchResults.length > 0 ? (i <= 0 ? searchResults.length - 1 : i - 1) : -1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (activeIndex >= 0 && activeIndex < searchResults.length) {
          handleSuggestionClick(searchResults[activeIndex]);
        } else if (searchResults.length > 0) {
          handleSuggestionClick(searchResults[0]);
        } else if (searchValue?.trim()) {
          handleAddAsNew();
        }
      } else if (e.key === "Escape") {
        setShowSuggestions(false);
        setActiveIndex(-1);
      }
    };

    const flattenedPreviewItems = (previewItems || []).flatMap((item: any) => {
      const rawStr = typeof item === "string" ? item.trim() : (item?.label || item?.name || "");
      if (typeof rawStr === "string" && (rawStr.startsWith("{") || rawStr.startsWith("["))) {
        try {
          const parsed = JSON.parse(rawStr);
          if (parsed && typeof parsed === "object") {
            const list: any[] = [];
            const keys = [
              "medical_problem",
              "medical_problems",
              "family_history",
              "risk_factor",
              "risk_factors",
              "lifestyle",
              "allergy",
              "allergies",
              "diseases",
              "past_history",
              "past_medical_history",
              "history",
              "items",
            ];
            keys.forEach((k) => {
              if (Array.isArray(parsed[k])) {
                parsed[k].forEach((val: any) => {
                  if (typeof val === "string" && val.trim() && !val.startsWith("{")) {
                    list.push({ id: `unwrapped_${val}_${Date.now()}`, label: val.trim(), name: val.trim(), category_id: k, category: k });
                  }
                });
              } else if (typeof parsed[k] === "string" && parsed[k].trim() && !parsed[k].startsWith("{")) {
                list.push({ id: `unwrapped_${parsed[k]}_${Date.now()}`, label: parsed[k].trim(), name: parsed[k].trim(), category_id: k, category: k });
              }
            });
            if (list.length > 0) return list;
          }
        } catch (e) {}
      }
      return [item];
    });

    const selectedItems = flattenedPreviewItems.reduce(
      (acc: any[], item: any) => {
        const label =
          typeof item === "string" ? item : item?.label || item?.name || "";

        if (!label) return acc;

        const getItemKey = (it: any) => {
          const l = typeof it === "string" ? it : it?.label || it?.name || "";
          const c = (typeof it === "object" && it !== null ? (it.category_id || it.category || "") : "").toLowerCase();

          if (c === "procedure" || c === "procedures" || /^procedure/i.test(l) || /have you undergone any procedure/i.test(l)) {
            return "__single_q__procedure";
          }
          if (c === "surgical_history" || c === "surgicalhistory" || /^surgical\s+history/i.test(l) || /have you undergone any surger/i.test(l)) {
            return "__single_q__surgical_history";
          }

          const colonMatch = l.match(/^([^:]+):/);
          if (colonMatch) {
            const prefix = colonMatch[1].trim().toLowerCase();
            const isCategoryPrefix = [
              "medical problem", "medical problems",
              "family history",
              "surgical history",
              "lifestyle", "life style",
              "risk factor", "risk factors",
              "allergies", "allergy", "allergic information",
              "procedure", "procedures",
              "other medical history", "other",
              "custom", "custom questions",
              "hospitalization"
            ].includes(prefix);
            if (!isCategoryPrefix) {
              return prefix;
            }
          }

          const parenMatch = l.match(/^([^(]+)\s*\([^)]+\)$/);
          if (parenMatch) return parenMatch[1].trim().toLowerCase();

          const qText = typeof it === "object" && it !== null ? (it.question || it.questionText) : "";
          if (qText) return qText.trim().toLowerCase();

          return l.trim().toLowerCase();
        };

        const getItemCategory = (it: any): string | null => {
          if (!it || typeof it !== "object") return null;
          return (it.category_id || it.category || "").toLowerCase().trim() || null;
        };

        const itemKey = getItemKey(item);
        const itemLabel = label.trim().toLowerCase();
        const itemCategory = getItemCategory(item);

        const idx = acc.findIndex((existing: any) => {
          const existingKey = getItemKey(existing);
          const existingLabel = (typeof existing === "string" ? existing : existing?.label || existing?.name || "").trim().toLowerCase();
          const existingCategory = getItemCategory(existing);

          // Items from DIFFERENT categories must never be collapsed into one
          // e.g. "Medical Problem: Obesity" and "Family History: Obesity" are distinct
          if (itemCategory && existingCategory && itemCategory !== existingCategory) {
            return false;
          }

          // Custom items should only be collapsed if they have the exact same label or id
          if (existingLabel.startsWith("custom:") || itemLabel.startsWith("custom:") || existingCategory === "custom" || itemCategory === "custom") {
            const existingId = typeof existing === "object" ? existing?.id : null;
            const itemId = typeof item === "object" ? item?.id : null;
            if (existingId && itemId) return existingId === itemId;
            return existingLabel === itemLabel;
          }

          if (existingLabel === itemLabel) return true;
          if (itemKey && existingKey && itemKey === existingKey) return true;
          return false;
        });

        if (idx >= 0) {
          acc[idx] = item;
          return acc;
        }

        acc.push(item);
        return acc;
      },
      [],
    );

    const selectedLabels = React.useMemo(() => {
      return new Set(
        selectedItems.map((item: any) =>
          typeof item === "string" ? item : item?.label || item?.name || "",
        ),
      );
    }, [selectedItems]);

    if (!isOpen) return null;

    return (
      <div ref={ref} className="medical-history-open-panel">
        <div className="medical-history-open-panel-main">
          {/* ── Selected chips (user-selected items) ───────────────────────── */}

          {selectedItems.length > 0 && (
            <div className="medical-history-most-used-section">
              <div className="medical-history-section-header">
                <i className="fas fa-check-circle" />

                <span>Selected</span>
              </div>

              <div className="medical-history-chip-list">
                {selectedItems.map((item: any, idx: number) => {
                  const rawLabel =
                    typeof item === "string"
                      ? item
                      : item?.label || item?.name || "Unknown";
                  const cat = typeof item === "object" ? (item?.category_id || item?.category) : undefined;
                  const label = formatMedicalHistoryItemLabel(rawLabel, cat);

                  const colonIdx = label.indexOf(":");
                  const hasCategory = colonIdx !== -1;
                  const categoryPrefix = hasCategory ? label.slice(0, colonIdx).trim() : "";
                  const dataValue = hasCategory ? label.slice(colonIdx + 1).trim() : label;

                  return (
                    <span
                      key={`selected-${label}-${idx}`}
                      className="medical-history-chip selected"
                      style={{ cursor: "default" }}
                    >
                      {hasCategory ? (
                        <span className="chip-label-content">
                          <span className="chip-category-badge">{categoryPrefix}</span>
                          <span className="chip-data-text">{dataValue}</span>
                        </span>
                      ) : (
                        <span className="chip-label-text">{label}</span>
                      )}
                      <i
                        className="fas fa-times chip-delete-icon"
                        style={{ cursor: "pointer", marginLeft: "6px" }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleChipRemove(item);
                        }}
                        title="Delete"
                      />
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── Search ─────────────────────────────────────────────────────── */}

          <div ref={searchRowRef} className="medical-history-search-row">
            <Input
              className="medical-history-search-input"

              value={searchValue}

              onChange={(e) => {
                const val = e.target.value;

                setSearchValue(val);

                setShowSuggestions(true);

                setActiveIndex(-1);
              }}

              onKeyDown={handleKeyDown}

              onClick={() => {
                setShowSuggestions(true);
                if (doctorIdStr) runSearch(searchValue);
              }}
              onFocus={() => {
                // Re-run search on focus if search query exists
                if (searchValue.trim().length > 0) {
                  setShowSuggestions(true);
                  if (doctorIdStr) runSearch(searchValue);
                }
              }}

              placeholder="Type & add medical history"

              prefix={<SearchOutlined style={{ color: "#0B57D0" }} />}
            />

            {showSuggestions && (searchResults.length > 0 || isSearching) && (
              <div ref={suggestionsRef} className="medical-history-search-suggestions">
                {isSearching && (
                  <div className="medical-history-search-loading">
                    <Spin size="small" style={{ marginRight: 8 }} />{" "}
                    Searching...
                  </div>
                )}

                {searchResults.map((s: any, i: number) => (
                  <div
                    key={`${s.id}-${i}`}
                    className={`medical-history-suggestion-item${i === activeIndex ? " selected" : ""}`}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSuggestionClick(s);
                    }}
                    onMouseEnter={() => setActiveIndex(i)}
                  >
                    <span className="suggestion-label">{s.label}</span>

                    <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
                      {s.category_display && (
                        <span className="suggestion-category">
                          {s.category_display}
                        </span>
                      )}

                      {s.confidence != null && (
                        <span className="emr-suggestion-confidence">
                          {`${Math.round(Number(s.confidence) > 1 ? Number(s.confidence) : Number(s.confidence) * 100)}%`}
                        </span>
                      )}
                    </span>
                  </div>
                ))}
                {searchValue?.trim() && (
                  <div
                    className="medical-history-suggestion-item"
                    style={{
                      color: "#0B57D0",
                      cursor: isAdding ? "not-allowed" : "pointer",
                      justifyContent: "center",
                      fontWeight: 500,
                      borderTop: "1px solid #f0f0f0",
                      opacity: isAdding ? 0.6 : 1,
                    }}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      if (!isAdding) handleAddAsNew();
                    }}
                  >
                    <span className="suggestion-label">
                      {isAdding ? "Adding..." : `Add "${searchValue.trim()}" as new`}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Empty state — add new custom data */}

            {showSuggestions &&
              !isSearching &&
              searchResults.length === 0 &&
              searchValue?.length > 0 && (
                <div className="medical-history-search-suggestions">
                  <div
                    className="medical-history-suggestion-item"

                    style={{
                      color: "#0B57D0",

                      cursor: isAdding ? "not-allowed" : "pointer",

                      justifyContent: "center",

                      fontWeight: 500,

                      opacity: isAdding ? 0.6 : 1,
                    }}

                    onMouseDown={(e) => {
                      e.preventDefault();

                      if (!isAdding) handleAddAsNew();
                    }}
                  >
                    <span className="suggestion-label">
                      {isAdding ? "Adding..." : `Add "${searchValue}" as new`}
                    </span>
                  </div>
                </div>
              )}
          </div>

          {/* ── Categories ─────────────────────────────────────────────────── */}

          <div className="medical-history-categories-row">
            {CATEGORIES.map((cat) => (
              <div
                key={cat.id}

                className="medical-history-category-chip"

                onClick={() => {
                  const modalKey = MODAL_KEY_MAP[cat.id] || cat.id;

                  // Instantly open modal without waiting for network request
                  onCategoryClick?.({ id: cat.id, name: cat.label });
                  setModalCategory(cat);

                  // Check if suggestions already cached
                  if (sectionSuggestionsCacheRef.current[cat.id]?.length > 0) {
                    const cached = sectionSuggestionsCacheRef.current[cat.id];
                    setModalCategories((prev) => {
                      const next = [...prev];
                      const idx = next.findIndex((c) => c.key === modalKey);
                      if (idx >= 0) {
                        next[idx] = { ...next[idx], options: cached };
                      } else {
                        next.push({ key: modalKey, label: cat.label, type: "chip_selection", options: cached });
                      }
                      return next;
                    });
                    return;
                  }

                  // Non-blocking fetch in background
                  if (patientIdStr) {
                    const backendTab = mapFrontendToBackendTab(cat.id);
                    fetchCommonSuggestions(doctorIdStr, {
                      tab: backendTab,
                      patient_id: patientIdStr ? Number(patientIdStr) : undefined,
                      patient_context: {
                        complaints: (selectedSymptoms || []).map((c: any) => c.name || c.label || c),
                        diagnosis: (selectedDiagnosis || []).map((d: any) => d.name || d.label || d),
                        selected_items: (previewItems || []).map((p: any) => typeof p === 'string' ? p : (p.label || p.name || '')),
                      },
                      limit: 10,
                    }).then((res) => {
                      if (res?.suggestions?.length > 0) {
                        const mlOptions = res.suggestions
                          .map((s: any) => {
                            const lbl = s.chip_label || s.label;
                            const rawC = s.confidence ?? s.relevance_score ?? s.ml_score ?? null;
                            return {
                              label: lbl,
                              confidence: getConsistentConfidence(lbl, rawC),
                              id: s.chip_id,
                              raw: s,
                            };
                          })
                          .filter((item: any) => {
                            if (!item.label) return false;
                            if (cat.id === "medical_problems" && (isCustomItemOrQuestion(item.raw || item.label) || isSurgicalOrProcedureItem(item.raw || item.label))) {
                              return false;
                            }
                            return true;
                          })
                          .slice(0, 10);
                        sectionSuggestionsCacheRef.current[cat.id] = mlOptions;
                        setModalCategories((prev) => {
                          const next = [...prev];
                          const idx = next.findIndex((c) => c.key === modalKey);
                          if (idx >= 0) {
                            next[idx] = { ...next[idx], options: mlOptions };
                          } else {
                            next.push({ key: modalKey, label: cat.label, type: "chip_selection", options: mlOptions });
                          }
                          return next;
                        });
                      }
                    }).catch((err) => {
                      console.warn("Common suggestions failed, falling back to static catalog", err);
                    });
                  }
                }}
              >
                <span>{cat.label}</span>

                <span>
                  <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
                    <path
                      d="M10 5V15M5 10H15"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Category Modal ─────────────────────────────────────────────────── */}

        <CategoryModal
          key={modalCategory ? "active-category-modal" : "closed-category-modal"}
          category={modalCategory}

          categories={finalModalCategories}

          onSave={handleModalSave}

          onClose={() => setModalCategory(null)}

          doctorId={doctorId}

          patientId={patientId}

          selectedSymptoms={selectedSymptoms}

          selectedDiagnosis={selectedDiagnosis}

          previewItems={previewItems}
          onRemoveChip={onRemoveChip || handleChipRemove}

          onSearch={async (query: string, modalKey?: string) => {
            const actualCatId = modalKey
              ? Object.keys(MODAL_KEY_MAP).find(
                  (k) => MODAL_KEY_MAP[k] === modalKey,
                ) || modalKey
              : undefined;

            const backendTab = actualCatId
              ? mapFrontendToBackendTab(actualCatId)
              : undefined;

            try {
              const res: any = await searchMedicalHistory(doctorIdStr, {
                query,

                tab: backendTab,

                patient_id: patientIdStr ? Number(patientIdStr) : undefined,
              } as any);

              if (res && Array.isArray(res.results)) {
                return res.results
                  .filter((item: any) => {
                    const lbl = item.chip_label || item.label;
                    if (!lbl) return false;
                    if (actualCatId === "medical_problems" && (isCustomItemOrQuestion(item) || isSurgicalOrProcedureItem(item))) {
                      return false;
                    }
                    return true;
                  })
                  .map((item: any) => item.chip_label || item.label)
                  .filter(Boolean);
              }

              return [];
            } catch (err) {
              console.error(
                "Intelligent search failed in modal, falling back to standard search",
                err,
              );

              const fallbackRes = await medicalHistoryService.searchItems(
                doctorIdStr,
                query,
              );

              const flat: string[] = [];

              if (fallbackRes?.data?.results_by_category) {
                Object.values(fallbackRes.data.results_by_category).forEach(
                  (catData: any) => {
                    const rows = Array.isArray(catData)
                      ? catData
                      : catData?.results || [];

                    rows.forEach((item: any) => {
                      const lbl = item.name || item.label || item.text;

                      if (lbl) flat.push(lbl);
                    });
                  },
                );
              }

              return flat;
            }
          }}

          onCategorySelect={(modalKey: string) => {
            const actualCatId =
              Object.keys(MODAL_KEY_MAP).find(
                (k) => MODAL_KEY_MAP[k] === modalKey,
              ) || modalKey;

            // If already cached, apply immediately without network call
            if (sectionSuggestionsCacheRef.current[actualCatId]?.length > 0) {
              const cached = sectionSuggestionsCacheRef.current[actualCatId];
              setModalCategories((prev) => {
                const next = [...prev];
                const idx = next.findIndex((c) => c.key === modalKey);
                if (idx >= 0) {
                  next[idx] = { ...next[idx], options: cached };
                } else {
                  next.push({
                    key: modalKey,
                    label: CATEGORIES.find((c) => c.id === actualCatId || MODAL_KEY_MAP[c.id] === modalKey)?.label || actualCatId,
                    type: "chip_selection",
                    options: cached,
                  });
                }
                return next;
              });
              return;
            }

            // Background fetch
            const backendTab = mapFrontendToBackendTab(actualCatId);
            fetchCommonSuggestions(doctorIdStr, {
              tab: backendTab,
              patient_id: patientIdStr ? Number(patientIdStr) : undefined,
              patient_context: {
                complaints: (selectedSymptoms || []).map((c: any) => c.name || c.label || c),
                diagnosis: (selectedDiagnosis || []).map((d: any) => d.name || d.label || d),
                selected_items: (previewItems || []).map((p: any) => typeof p === 'string' ? p : (p.label || p.name || '')),
              },
              limit: 10,
            }).then((res) => {
              if (res?.suggestions?.length > 0) {
                const mlOptions = res.suggestions
                  .map((s: any) => {
                    const lbl = s.chip_label || s.label;
                    const rawC = s.confidence ?? s.relevance_score ?? s.ml_score ?? null;
                    return {
                      label: lbl,
                      confidence: getConsistentConfidence(lbl, rawC),
                      id: s.chip_id,
                      raw: s,
                    };
                  })
                  .filter((item: any) => {
                    if (!item.label) return false;
                    if (actualCatId === "medical_problems" && (isCustomItemOrQuestion(item.raw || item.label) || isSurgicalOrProcedureItem(item.raw || item.label))) {
                      return false;
                    }
                    return true;
                  })
                  .slice(0, 10);
                sectionSuggestionsCacheRef.current[actualCatId] = mlOptions;
                setModalCategories((prev) => {
                  const next = [...prev];
                  const idx = next.findIndex((c) => c.key === modalKey);
                  if (idx >= 0) {
                    next[idx] = { ...next[idx], options: mlOptions };
                  } else {
                    next.push({
                      key: modalKey,
                      label: CATEGORIES.find((c) => c.id === actualCatId || MODAL_KEY_MAP[c.id] === modalKey)?.label || actualCatId,
                      type: "chip_selection",
                      options: mlOptions,
                    });
                  }
                  return next;
                });
              }
            }).catch((err) => {
              console.warn("Common suggestions failed for sidebar selection, falling back to static catalog", err);
            });
          }}
        />
      </div>
    );
  },
);

MedicalHistorySection.displayName = "MedicalHistorySection";

export default MedicalHistorySection;
