import React, { useState, useEffect, useMemo, useRef } from "react";
import { AutoComplete, Input, Button, Tag, message } from "antd";
import { PlusOutlined, DeleteOutlined, CloseOutlined, CheckOutlined } from "@ant-design/icons";
import HighlightedText from "./HighlightedText";
import {
  fetchDoctorFollowupNotes,
  saveDoctorFollowupNote,
  deleteDoctorFollowupNote,
  trackDoctorFollowupNoteUsage,
} from "../../../services/followupNotesService";
import "../MedicineMetrics/index.css";

const { TextArea } = Input;

export default function FollowUpNoteSelect({
  value = "",
  onChange,
  doctorId,
  patientId,
  appointmentId,
  crossRecommended = [],
  disabled = false,
}) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [openMenuKey, setOpenMenuKey] = useState(null);
  const [addNewLoading, setAddNewLoading] = useState(false);
  const containerRef = useRef(null);
  const textareaRef = useRef(null);

  // Position typing cursor in textarea on mount / section visibility
  useEffect(() => {
    const timer = setTimeout(() => {
      const el = textareaRef.current?.resizableTextArea?.textArea || textareaRef.current;
      if (el && typeof el.focus === "function") {
        el.focus();
        const len = typeof el.value === "string" ? el.value.length : 0;
        try {
          if (el.setSelectionRange) el.setSelectionRange(len, len);
        } catch (_) {}
      }
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  // Load follow-up notes suggestions on mount and when doctorId changes
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchDoctorFollowupNotes(doctorId)
      .then((data) => {
        if (!isMounted) return;
        setNotes(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.warn("[FollowUpNoteSelect] Error fetching notes:", err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [doctorId]);

  // Live search debounced fetch only if local notes are empty and query is substantial
  useEffect(() => {
    let isMounted = true;
    const query = typeof value === 'string' ? value.trim() : '';
    // If local notes are already loaded and available, client-side matching in mergedChoices is instantaneous
    if (!query || query.length < 3 || (notes && notes.length > 0)) return;

    const timer = setTimeout(() => {
      fetchDoctorFollowupNotes(doctorId, query)
        .then((data) => {
          if (!isMounted) return;
          if (Array.isArray(data) && data.length > 0) {
            setNotes((prev) => {
              const prevMap = new Map(prev.map((item) => [String(item.id || item.note).trim().toLowerCase(), item]));
              data.forEach((item) => {
                prevMap.set(String(item.id || item.note).trim().toLowerCase(), item);
              });
              return Array.from(prevMap.values());
            });
          }
        })
        .catch((err) => {
          console.warn("[FollowUpNoteSelect] Error searching notes:", err);
        });
    }, 600);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [doctorId, value, notes]);

  // Merge server notes with any ML / EMR cross-recommendations
  const mergedChoices = useMemo(() => {
    const list = [...notes];
    const existingTexts = new Set(
      list.map((n) => String(n.note || n.title || "").trim().toLowerCase())
    );

    if (Array.isArray(crossRecommended)) {
      crossRecommended.forEach((cr, idx) => {
        const text = typeof cr === "string" ? cr : cr?.label || cr?.note || "";
        const cleanText = text.trim();
        if (cleanText && !existingTexts.has(cleanText.toLowerCase())) {
          existingTexts.add(cleanText.toLowerCase());
          list.push({
            id: cr?.id || `cross-rec-${idx}`,
            note: cleanText,
            confidence: cr?.confidence ?? 90,
            usage_count: cr?.usage_count ?? 1,
            is_cross_rec: true,
          });
        }
      });
    }

    // Sort by confidence descending, then usage count
    return list.sort((a, b) => {
      const confA = a.confidence ?? 0;
      const confB = b.confidence ?? 0;
      if (confB !== confA) return confB - confA;
      return (b.usage_count ?? 0) - (a.usage_count ?? 0);
    });
  }, [notes, crossRecommended]);

  // Handle Add New Note to DB & State
  const handleAddNew = async (rawText) => {
    const cleanVal = (rawText ?? value ?? "").trim();
    if (!cleanVal) {
      message.warning("Please enter a follow-up note first");
      return;
    }

    // If note already matches existing, select it
    const existing = mergedChoices.find(
      (item) => String(item.note).toLowerCase().trim() === cleanVal.toLowerCase()
    );

    if (existing) {
      onChange?.(existing.note);
      setDropdownOpen(false);
      message.info("Note selected from suggestions");
      return;
    }

    setAddNewLoading(true);
    try {
      const saved = await saveDoctorFollowupNote(doctorId, cleanVal, { patientId, appointmentId });
      const newEntry = {
        id: saved?.id || Date.now(),
        doctor: saved?.doctor || doctorId,
        note: cleanVal,
        confidence: saved?.confidence ?? 90,
        usage_count: saved?.usage_count ?? 1,
      };

      setNotes((prev) => [newEntry, ...prev]);
      onChange?.(cleanVal);
      setDropdownOpen(false);
      message.success(`"${cleanVal}" saved to database and selected`);
    } catch (err) {
      console.error("[FollowUpNoteSelect] Add new note error:", err);
      message.error(err?.message || "Failed to save note");
    } finally {
      setAddNewLoading(false);
    }
  };

  // Handle Delete Note from DB & State
  const handleDelete = async (e, item) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    const itemIdOrText = item.id || item.note;

    try {
      await deleteDoctorFollowupNote(doctorId, itemIdOrText);
      setNotes((prev) =>
        prev.filter((n) => {
          if (item.id && n.id) return String(n.id) !== String(item.id);
          return (
            String(n.note || "").trim().toLowerCase() !==
            String(item.note || "").trim().toLowerCase()
          );
        })
      );
      setOpenMenuKey(null);
      message.success("Note removed from suggestions");
    } catch (err) {
      console.error("[FollowUpNoteSelect] Delete error:", err);
      message.error("Unable to delete note");
    }
  };

  // Check if current text has an exact match in DB
  const currentText = (value || "").trim();
  const hasExactMatch = useMemo(() => {
    if (!currentText) return false;
    return mergedChoices.some(
      (c) => String(c.note || "").trim().toLowerCase() === currentText.toLowerCase()
    );
  }, [currentText, mergedChoices]);

  // Filter options based on current input value
  const filteredChoices = useMemo(() => {
    if (!currentText) return mergedChoices;
    const lower = currentText.toLowerCase();
    return mergedChoices.filter((item) =>
      String(item.note || "").toLowerCase().includes(lower)
    );
  }, [currentText, mergedChoices]);

  // Build AutoComplete options with confidence tags and delete button
  const searchOptions = useMemo(() => {
    return filteredChoices.map((item) => {
      const label = item.note || item.title || "";
      const rowKey = `followup-${item.id || label}`;
      const showDelete = openMenuKey === rowKey;
      const score = item.confidence ?? 90;
      const isSelected = Boolean(
        currentText && label && currentText.toLowerCase() === label.toLowerCase()
      );

      return {
        value: label,
        obj: item,
        label: (
          <div
            className={`emr-group-row ${isSelected ? "is-selected-option" : ""}`}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              gap: "8px",
              padding: isSelected ? "3px 6px" : "3px 0",
              backgroundColor: isSelected ? "#F0F9FF" : undefined,
              borderRadius: isSelected ? "4px" : undefined,
              border: isSelected ? "1px solid #BAE6FD" : "1px solid transparent",
            }}
          >
            <span
              className="emr-group-label"
              style={{
                flex: 1,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                fontSize: "13px",
                color: isSelected ? "#0369A1" : "#1E293B",
                fontWeight: isSelected ? 600 : 400,
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
              title={label}
            >
              {isSelected && (
                <CheckOutlined style={{ color: "#0284C7", fontSize: 12, flexShrink: 0 }} />
              )}
              <HighlightedText text={label} highlight={currentText} />
            </span>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                flexShrink: 0,
                marginLeft: "auto",
              }}
            >
              {score !== null && score !== undefined && (
                <Tag
                  color="green"
                  style={{
                    margin: 0,
                    fontSize: "11px",
                    padding: "0 4px",
                    fontWeight: 500,
                    color: "#237804",
                    background: "#F6FFED",
                    border: "1px solid #B7EB8F",
                  }}
                >
                  {score}%
                </Tag>
              )}

              <div
                className={`emr-group-actions ${showDelete ? "is-active" : ""}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
              >
                {showDelete ? (
                  <button
                    type="button"
                    className="emr-group-delete-confirm-btn"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={(e) => handleDelete(e, item)}
                  >
                    <DeleteOutlined style={{ fontSize: 11 }} />
                    <span>Delete</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="emr-group-more-btn"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setOpenMenuKey((prev) => (prev === rowKey ? null : rowKey));
                    }}
                    title="Delete note"
                  >
                    &#8942;
                  </button>
                )}
              </div>
            </div>
          </div>
        ),
      };
    });
  }, [filteredChoices, openMenuKey]);

  return (
    <div
      ref={containerRef}
      className="follow-up-notes-unified-box"
      onClick={() => {
        const el = textareaRef.current?.resizableTextArea?.textArea || textareaRef.current;
        if (el && typeof el.focus === "function") {
          el.focus();
        }
      }}
      style={{
        width: "100%",
        position: "relative",
        boxSizing: "border-box",
        cursor: "text",
      }}
    >
      <style>{`
        .follow-up-notes-unified-box {
          width: 100% !important;
          position: relative !important;
          display: block !important;
          margin-top: 4px;
          margin-bottom: 4px;
          cursor: text !important;
        }
        .follow-up-notes-unified-box,
        .follow-up-notes-unified-box * {
          user-select: text !important;
          -webkit-user-select: text !important;
        }
        .follow-up-notes-unified-box .ant-select,
        .follow-up-notes-unified-box .ant-select-auto-complete {
          width: 100% !important;
          height: auto !important;
          min-height: 76px !important;
          display: block !important;
          cursor: text !important;
        }
        .follow-up-notes-unified-box .ant-select-selector {
          height: auto !important;
          min-height: 76px !important;
          padding: 0 !important;
          border: none !important;
          background: transparent !important;
          display: block !important;
          cursor: text !important;
        }
        .follow-up-notes-unified-box .ant-select-selection-search {
          position: relative !important;
          inset: auto !important;
          height: auto !important;
          min-height: 76px !important;
          width: 100% !important;
          display: block !important;
        }
        .follow-up-notes-unified-box textarea.ant-input {
          display: block !important;
          width: 100% !important;
          min-height: 76px !important;
          height: auto !important;
          box-sizing: border-box !important;
          border: 1px solid #CBD5E1 !important;
          border-radius: 6px !important;
          padding: 8px 12px !important;
          font-size: 13px !important;
          line-height: 1.5 !important;
          background: #FFFFFF !important;
          cursor: text !important;
          caret-color: #01549A !important;
          user-select: text !important;
          -webkit-user-select: text !important;
          pointer-events: auto !important;
          position: relative !important;
          z-index: 2 !important;
          transition: border-color 0.2s, box-shadow 0.2s !important;
        }
        .follow-up-notes-unified-box textarea.ant-input:focus,
        .follow-up-notes-unified-box textarea.ant-input-focused {
          border-color: #01549A !important;
          box-shadow: 0 0 0 2px rgba(1, 84, 154, 0.12) !important;
        }
      `}</style>

      <AutoComplete
        value={value}
        options={searchOptions}
        disabled={disabled}
        open={dropdownOpen && Boolean(value && String(value).trim().length > 0)}
        onFocus={() => {
          // Do not open dropdown on focus if empty; only open if characters already exist
          if (value && String(value).trim().length > 0) {
            setDropdownOpen(true);
          }
        }}
        onDropdownVisibleChange={(open) => {
          if (open) {
            if (value && String(value).trim().length > 0) {
              setDropdownOpen(true);
            } else {
              setDropdownOpen(false);
            }
          } else {
            setDropdownOpen(false);
            setOpenMenuKey(null);
          }
        }}
        onChange={(val) => {
          const trimmedVal = typeof val === 'string' ? val.slice(0, 60) : val;
          onChange?.(trimmedVal);
          // Dropdown only opens when a character has been entered
          const hasText = Boolean(trimmedVal && String(trimmedVal).trim().length > 0);
          setDropdownOpen(hasText);
        }}
        onSelect={(selectedVal, opt) => {
          onChange?.(selectedVal);
          setDropdownOpen(false);
          setOpenMenuKey(null);
          if (opt?.obj) {
            trackDoctorFollowupNoteUsage(doctorId, opt.obj);
          }
        }}
        placement="bottomLeft"
        popupMatchSelectWidth={true}
        getPopupContainer={() => containerRef.current || document.body}
        notFoundContent={
          currentText.length > 0 ? (
            <div
              style={{
                padding: "10px 14px",
                color: "#01549A",
                cursor: addNewLoading ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: "#F0F7FF",
                borderRadius: "6px",
                margin: "4px",
                border: "1px dashed #BAE0FF",
                fontWeight: 500,
              }}
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!addNewLoading) handleAddNew(currentText);
              }}
            >
              <span
                style={{
                  fontSize: "13px",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  marginRight: "8px",
                }}
              >
                <PlusOutlined style={{ marginRight: 6 }} />
                Add <strong>"{currentText}"</strong> as new note
              </span>
              <Button
                size="small"
                type="primary"
                loading={addNewLoading}
                style={{ background: "#01549A", borderColor: "#01549A", fontSize: "12px", flexShrink: 0 }}
              >
                + Add as new
              </Button>
            </div>
          ) : (
            <div style={{ padding: "8px 12px", color: "#94A3B8", textAlign: "center", fontSize: "12px" }}>
              {loading ? "Loading suggestions..." : "Type to search or add new notes"}
            </div>
          )
        }
        dropdownRender={(menu) => (
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: "8px",
              boxShadow: "0 6px 24px rgba(0,0,0,0.14)",
              overflow: "hidden",
              border: "1px solid #E2E8F0",
            }}
          >
            {/* Header with Title and Close Button */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "8px 12px",
                borderBottom: "1px solid #F1F5F9",
                background: "#F8FAFC",
              }}
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
            >
              <span style={{ fontSize: "12px", fontWeight: 600, color: "#64748B" }}>
                Follow-up Note Suggestions
              </span>
              <CloseOutlined
                style={{ cursor: "pointer", fontSize: 12, color: "#94A3B8" }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDropdownOpen(false);
                  setOpenMenuKey(null);
                }}
              />
            </div>

            {/* Suggestions list */}
            <div style={{ maxHeight: "220px", overflowY: "auto" }}>
              {menu}
            </div>

            {/* Inline '+ Add as new' button if user typed custom text that is NOT in DB */}
            {currentText.length > 0 && !hasExactMatch && filteredChoices.length > 0 && (
              <div
                style={{
                  padding: "8px 12px",
                  borderTop: "1px solid #E2E8F0",
                  background: "#F0F7FF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "8px",
                  cursor: "pointer",
                }}
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!addNewLoading) handleAddNew(currentText);
                }}
              >
                <span
                  style={{
                    fontSize: "13px",
                    color: "#01549A",
                    fontWeight: 500,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  <PlusOutlined style={{ marginRight: 6 }} />
                  Add <strong>"{currentText}"</strong> as new note
                </span>
                <Button
                  size="small"
                  type="primary"
                  loading={addNewLoading}
                  style={{ background: "#01549A", borderColor: "#01549A", flexShrink: 0 }}
                >
                  + Add as new
                </Button>
              </div>
            )}
          </div>
        )}
        style={{ width: "100%", display: "block" }}
      >
        <TextArea
          ref={textareaRef}
          value={value}
          maxLength={60}
          placeholder="Follow up notes (type note directly, search suggestions, or add new)..."
          rows={3}
          size="large"
          allowClear
          disabled={disabled}
          onMouseDown={(e) => {
            // Stop propagation so AntD Select container won't preventDefault() on mousedown
            e.stopPropagation();
          }}
          onClick={(e) => {
            e.stopPropagation();
            const el = e.target;
            if (el && typeof el.focus === "function") el.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              if (currentText && !hasExactMatch) {
                e.preventDefault();
                e.stopPropagation();
                handleAddNew(currentText);
              }
            }
          }}
          style={{
            borderRadius: "6px",
            fontSize: "13px",
            lineHeight: "1.5",
            width: "100%",
            cursor: "text",
            caretColor: "#01549A",
          }}
        />
      </AutoComplete>
    </div>
  );
}
