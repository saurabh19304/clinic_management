import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import { Button, Input } from "antd";
import { CaretDownOutlined, DeleteOutlined, CloseOutlined, SearchOutlined } from "@ant-design/icons";
import "./EMRGroupDropdown.css";

const EMRGroupDropdown = ({
  options=[],
  selectedGroups = [],
  onGroupChange,
  onDeleteGroup,
  placeholder = "Select Group",
  className = "",
  id,
  onOpen,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0, width: 0 });
  const [activeDeleteId, setActiveDeleteId] = useState(null); // which item shows inline delete btn
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      const outsideDropdown = dropdownRef.current && !dropdownRef.current.contains(event.target);
      const outsideMenu = !menuRef.current || !menuRef.current.contains(event.target);
      if (outsideDropdown && outsideMenu) {
        setIsOpen(false);
        setActiveDeleteId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useLayoutEffect(() => {
    if (isOpen && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const actualMenuWidth = Math.max(rect.width, 190);
      let left = rect.left;
      if (left + actualMenuWidth > window.innerWidth - 10) {
        left = rect.right - actualMenuWidth;
      }
      setMenuPosition({ top: rect.bottom + 6, left, width: actualMenuWidth });
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleScroll = (e) => {
      if (menuRef.current?.contains(e.target)) return;
      setIsOpen(false);
      setActiveDeleteId(null);
    };
    const handleResize = () => { setIsOpen(false); setActiveDeleteId(null); };
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleResize);
    };
  }, [isOpen]);

  const toggleDropdown = useCallback((e) => {
    e.stopPropagation();
    setIsOpen((prev) => {
      if (!prev && onOpen) onOpen();
      if (prev) {
        setActiveDeleteId(null);
        setSearchQuery("");
      }
      return !prev;
    });
  }, [onOpen]);

  const handleSelect = useCallback((e, value) => {
    if (e && e.stopPropagation) e.stopPropagation();
    const currentValues = (selectedGroups || []).map((g) =>
      typeof g === "string" ? g : (g?.value || g?.name || g?.label || "")
    );
    const isSelected = currentValues.includes(value);
    const nextValues = isSelected
      ? currentValues.filter((v) => v !== value)
      : [...currentValues, value];
    onGroupChange?.(nextValues);
    setActiveDeleteId(null);
  }, [selectedGroups, onGroupChange]);

  const handleMoreClick = useCallback((e, value) => {
    e.stopPropagation();
    setActiveDeleteId(prev => prev === value ? null : value);
  }, []);

  const handleDelete = useCallback((e, value) => {
    e.stopPropagation();
    setActiveDeleteId(null);
    onDeleteGroup?.(value);
  }, [onDeleteGroup]);

  return (
    <div
      ref={dropdownRef}
      className={`emr-group-dropdown ${className} ${isOpen ? "is-open" : ""}`}
      id={id}
    >
      <Button
        type="default"
        ref={triggerRef}
        className={`emr-group-dropdown-trigger ${isOpen ? "is-active" : ""} ${selectedGroups.length > 0 ? "has-selection" : ""}`}
        onClick={toggleDropdown}
        aria-haspopup="listbox"
        title={
          selectedGroups.length === 0
            ? placeholder
            : selectedGroups.length === 1
            ? `Selected Group: ${typeof selectedGroups[0] === 'string' ? selectedGroups[0] : (selectedGroups[0]?.name || selectedGroups[0]?.label || selectedGroups[0]?.value || '')}`
            : `Selected Groups: ${selectedGroups.map(g => typeof g === 'string' ? g : (g?.name || g?.label || g?.value || '')).join(', ')}`
        }
      >
        <span className="emr-group-trigger-inner">
          <span className="emr-group-trigger-icon" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </span>
          {selectedGroups.length === 0 ? (
            <span className="emr-group-dropdown-placeholder-text">{placeholder}</span>
          ) : selectedGroups.length === 1 ? (
            <span className="emr-group-dropdown-selected-text">
              {typeof selectedGroups[0] === 'string' ? selectedGroups[0] : (selectedGroups[0]?.name || selectedGroups[0]?.label || selectedGroups[0]?.value || '')}
            </span>
          ) : (
            <span className="emr-group-dropdown-selected-text">
              {`${selectedGroups.length} Groups Selected`}
            </span>
          )}
        </span>
        <div className="emr-group-trigger-actions">
          {selectedGroups.length > 0 && (
            <CloseOutlined
              className="emr-group-dropdown-clear-icon"
              onClick={(e) => {
                e.stopPropagation();
                onGroupChange?.([]);
              }}
              title="Clear group selection"
            />
          )}
          <CaretDownOutlined className={`emr-group-dropdown-arrow ${isOpen ? "is-open" : ""}`} />
        </div>
      </Button>

      {isOpen && createPortal(
        <div
          ref={menuRef}
          className="emr-group-dropdown-menu"
          role="listbox"
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          style={{ top: menuPosition.top, left: menuPosition.left, width: menuPosition.width }}
        >
          <div className="emr-group-dropdown-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className="emr-group-dropdown-header-title">Groups</span>
              <span className="emr-group-dropdown-header-badge">{options.length}</span>
            </div>
            <button
              type="button"
              className="emr-group-dropdown-close-btn"
              onClick={(e) => {
                e.stopPropagation();
                setIsOpen(false);
                setActiveDeleteId(null);
                setSearchQuery("");
              }}
              title="Close dropdown"
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: '#64748B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '4px',
                borderRadius: '4px',
              }}
            >
              <CloseOutlined style={{ fontSize: 12 }} />
            </button>
          </div>

          {options.length > 0 && (
            <div
              className="emr-group-dropdown-search-wrap"
              style={{
                padding: '6px 8px',
                borderBottom: '1px solid #E2E8F0',
                background: '#F8FAFC',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <Input
                size="small"
                prefix={<SearchOutlined style={{ color: '#94A3B8', fontSize: 12 }} />}
                placeholder="Search group..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onPressEnter={(e) => {
                  const query = searchQuery.trim().toLowerCase();
                  if (!query) return;
                  const filtered = options.filter((option) => {
                    const labelStr = typeof option?.label === 'object'
                      ? (option?.label?.name || option?.label?.label || option?.label?.value || '')
                      : String(option?.label || option?.value || '');
                    return labelStr.toLowerCase().includes(query);
                  });
                  if (filtered.length > 0) {
                    const exact = filtered.find(opt => {
                      const labelStr = typeof opt?.label === 'object'
                        ? (opt?.label?.name || opt?.label?.label || opt?.label?.value || '')
                        : String(opt?.label || opt?.value || '');
                      return labelStr.toLowerCase().trim() === query;
                    }) || filtered[0];
                    handleSelect(e, exact.value);
                    setSearchQuery("");
                  }
                }}
                onPaste={(e) => {
                  const pasted = e.clipboardData?.getData?.('text')?.trim();
                  if (pasted) {
                    const query = pasted.toLowerCase();
                    const match = options.find((opt) => {
                      const labelStr = typeof opt?.label === 'object'
                        ? (opt?.label?.name || opt?.label?.label || opt?.label?.value || '')
                        : String(opt?.label || opt?.value || '');
                      return labelStr.toLowerCase().trim() === query;
                    });
                    if (match) {
                      e.preventDefault();
                      handleSelect(e, match.value);
                      setSearchQuery("");
                    }
                  }
                }}
                allowClear
                style={{ borderRadius: 6, fontSize: 12 }}
                autoFocus
              />
            </div>
          )}

          <div className="emr-group-dropdown-list">
            {(() => {
              const filteredOptions = options.filter((option) => {
                if (!searchQuery.trim()) return true;
                const labelStr = typeof option?.label === 'object'
                  ? (option?.label?.name || option?.label?.label || option?.label?.value || '')
                  : String(option?.label || option?.value || '');
                return labelStr.toLowerCase().includes(searchQuery.trim().toLowerCase());
              });

              if (filteredOptions.length === 0) {
                return (
                  <div className="emr-group-dropdown-empty">
                    <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="#94A3B8" strokeWidth="1.5">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <line x1="17" y1="8" x2="23" y2="14" />
                      <line x1="23" y1="8" x2="17" y2="14" />
                    </svg>
                    <p className="emr-group-dropdown-empty-text">
                      {searchQuery.trim() ? `No group matching "${searchQuery}"` : "No groups found"}
                    </p>
                  </div>
                );
              }

              return filteredOptions.map((option) => {
                const isSelected = selectedGroups.some((g) => {
                  const v = typeof g === "string" ? g : (g?.value || g?.name || g?.label || "");
                  return v === option.value;
                });
                const showDelete = activeDeleteId === option.value;

                return (
                  <div
                    key={option.value}
                    className={`emr-group-row ${isSelected ? "is-selected" : ""}`}
                  >
                    <button
                      type="button"
                      className="emr-group-row-btn"
                      onClick={(e) => handleSelect(e, option.value)}
                    >
                      <span className={`emr-group-checkbox ${isSelected ? "is-checked" : ""}`}>
                        {isSelected && (
                          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                            <path d="M1 4.2L3.5 6.7L9 1" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </span>
                      <span className="emr-group-label" title={typeof option?.label === 'object' ? (option?.label?.name || option?.label?.label || option?.label?.value || '') : String(option?.label || option?.value || '')}>
                        {typeof option?.label === 'object' ? (option?.label?.name || option?.label?.label || option?.label?.value || '') : String(option?.label || option?.value || '')}
                      </span>
                    </button>

                    {onDeleteGroup && (
                      <div className={`emr-group-actions ${showDelete ? "is-active" : ""}`} onClick={(e) => e.stopPropagation()}>
                        {showDelete ? (
                          <div className="emr-group-delete-confirm-wrap">
                            <button
                              type="button"
                              className="emr-group-delete-confirm-btn"
                              onClick={(e) => handleDelete(e, option.value)}
                              title="Confirm delete"
                            >
                              <DeleteOutlined style={{ fontSize: 11 }} />
                              <span>Delete</span>
                            </button>
                            <button
                              type="button"
                              className="emr-group-delete-cancel-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveDeleteId(null);
                              }}
                              title="Cancel"
                            >
                              <CloseOutlined style={{ fontSize: 10 }} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="emr-group-delete-icon-btn"
                            onClick={(e) => handleMoreClick(e, option.value)}
                            title="Delete group"
                            aria-label={`Delete ${option.label}`}
                          >
                            <DeleteOutlined style={{ fontSize: 13 }} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              });
            })()}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

EMRGroupDropdown.propTypes = {
  options: PropTypes.arrayOf(PropTypes.shape({
    value: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
  })),
  selectedGroups: PropTypes.arrayOf(PropTypes.string),
  onGroupChange: PropTypes.func.isRequired,
  onDeleteGroup: PropTypes.func,
  placeholder: PropTypes.string,
  className: PropTypes.string,
  id: PropTypes.string,
};

export default EMRGroupDropdown;
