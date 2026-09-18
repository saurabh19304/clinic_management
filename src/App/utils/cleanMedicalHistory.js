/**
 * Cleans category and label prefixes from medical history item names.
 * For example:
 *   "Medical Problem: Hiatus Hernia" -> "Hiatus Hernia"
 *   "Medical history : Hiatus Hernia" -> "Hiatus Hernia"
 *   "Family History: Asthma" -> "Asthma"
 *   "Surgical History: Appendectomy" -> "Appendectomy"
 *   "Risk Factors: Smoking" -> "Smoking"
 *   "Allergic Information: Penicillin" -> "Penicillin"
 *
 * @param {string} rawLabel - The raw label to clean
 * @returns {string} The cleaned label without prefix
 */
export const cleanMedicalHistoryLabel = (rawLabel) => {
  if (!rawLabel || typeof rawLabel !== 'string') return '';
  let cleaned = rawLabel.trim();

  // Strip category prefixes like "Medical Problem: ", "Medical History: ", "Family History: ", "Family History - ", etc.
  const categoryPrefixRegex = /^(?:medical\s*(?:problems?|history)?|surgical\s*(?:history)?|surger(?:y|ies)|family\s*(?:history)?|risk\s*(?:factors?)?|life\s*style|lifestyle|allerg(?:y|ies|ic(?:\s*information)?)|procedures?|other\s*(?:history)?|custom|illnesses?|diseases?|past\s*(?:medical\s*)?history)\s*[:\-]\s*/i;

  while (categoryPrefixRegex.test(cleaned)) {
    cleaned = cleaned.replace(categoryPrefixRegex, '').trim();
  }

  // Also strip prefixes like "Family History (Asthma)" -> "Asthma"
  const categoryParenPrefixRegex = /^(?:medical\s*(?:problems?|history)?|family\s*(?:history)?|risk\s*(?:factors?)?|life\s*style|lifestyle|allerg(?:y|ies|ic(?:\s*information)?)|other\s*(?:history)?)\s*\(([^)]+)\)$/i;
  const parenMatch = cleaned.match(categoryParenPrefixRegex);
  if (parenMatch && parenMatch[1]) {
    cleaned = parenMatch[1].trim();
  }

  // Handle any remaining prefix followed by a colon if it matches a known category
  const colonIndex = cleaned.indexOf(':');
  if (colonIndex > 0 && colonIndex < 35) {
    const prefix = cleaned.slice(0, colonIndex).trim().toLowerCase();
    const knownPrefixes = [
      'medical problem', 'medical problems', 'medical history',
      'surgical history', 'surgery', 'surgeries',
      'family history', 'family',
      'risk factor', 'risk factors',
      'life style', 'lifestyle',
      'allergy', 'allergies', 'allergic information',
      'procedure', 'procedures',
      'other', 'other history', 'other medical history',
      'custom', 'custom question', 'custom questions',
      'illness', 'illnesses', 'disease', 'diseases',
      'past history', 'past medical history'
    ];
    if (knownPrefixes.includes(prefix)) {
      cleaned = cleaned.slice(colonIndex + 1).trim();
    }
  }

  return cleaned;
};

/**
 * Checks if an item or label belongs to the custom questions/custom category.
 * Used to ensure custom questions/answers do not pollute standard medical problem suggestions and search.
 *
 * @param {any} itemOrLabel - The item object or string label to check
 * @param {Array} [customQuestionsList=[]] - Optional list of known custom questions
 * @returns {boolean} True if the item is from the custom category
 */
export const isCustomItemOrQuestion = (itemOrLabel, customQuestionsList = []) => {
  if (!itemOrLabel) return false;

  if (typeof itemOrLabel === 'object' && itemOrLabel !== null) {
    const cat = String(itemOrLabel.category || itemOrLabel.category_id || itemOrLabel.section || itemOrLabel.tab || '').toLowerCase().trim();
    if (cat === 'custom' || cat === 'custom_questions' || cat === 'customquestion') return true;
    if (itemOrLabel.type === 'custom' || itemOrLabel.is_custom) return true;
    if (itemOrLabel.raw && typeof itemOrLabel.raw === 'object') {
      const rawCat = String(itemOrLabel.raw.category || itemOrLabel.raw.category_id || itemOrLabel.raw.section || itemOrLabel.raw.tab || '').toLowerCase().trim();
      if (rawCat === 'custom' || rawCat === 'custom_questions' || rawCat === 'customquestion') return true;
    }
  }

  const raw = typeof itemOrLabel === 'string' ? itemOrLabel.trim() : String(itemOrLabel?.label || itemOrLabel?.name || itemOrLabel?.chip_label || itemOrLabel?.question || '').trim();
  if (!raw) return false;

  const clean = cleanMedicalHistoryLabel(raw).trim();
  const lowerClean = clean.toLowerCase();
  const lowerRaw = raw.toLowerCase();

  const allCustomQuestions = [...(customQuestionsList || [])];
  try {
    if (typeof localStorage !== 'undefined') {
      const cached = localStorage.getItem('emr_custom_questions');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          allCustomQuestions.push(...parsed);
        }
      }
    }
  } catch (e) {}

  for (const q of allCustomQuestions) {
    if (!q) continue;
    const qText = String(q.question || q.questionText || q.label || '').trim().toLowerCase();
    if (!qText) continue;
    if (lowerClean === qText || lowerRaw === qText) return true;
    if (lowerClean.startsWith(qText + ':') || lowerRaw.startsWith(qText + ':')) return true;
    if (lowerClean.startsWith(qText + ' ') || lowerRaw.startsWith(qText + ' ')) return true;
  }

  // Any item with a colon whose prefix is not a known medical category is a custom question response
  // (e.g. "Hello: Yes", "Hello: Patient has pain", "Brief History: Patient has fever")
  if (raw.includes(':')) {
    const colonPrefix = raw.split(':')[0].trim().toLowerCase();
    const standardCategories = [
      'medical problem', 'medical problems', 'medical history',
      'surgical history', 'surgery', 'surgeries',
      'family history', 'family',
      'risk factor', 'risk factors',
      'life style', 'lifestyle',
      'allergy', 'allergies', 'allergic information',
      'procedure', 'procedures',
      'other', 'other history', 'other medical history',
      'hospitalization'
    ];
    if (!standardCategories.includes(colonPrefix) && colonPrefix.length > 0) {
      return true;
    }
  }

  if (clean.endsWith('?') || raw.endsWith('?')) return true;
  if (/:\s*(yes|no|don'?t\s*know|na)\b/i.test(clean) || /:\s*(yes|no|don'?t\s*know|na)\b/i.test(raw)) return true;
  if (/^(do\s+you|have\s+you|did\s+you|are\s+you|can\s+you|is\s+there|were\s+you|any\s+history\s+of)\b/i.test(clean)) return true;
  if (/^(do\s+you|have\s+you|did\s+you|are\s+you|can\s+you|is\s+there|were\s+you|any\s+history\s+of)\b/i.test(raw)) return true;

  return false;
};

/**
 * Checks if an item or label belongs to Surgical History or Procedure categories.
 * Used to ensure Surgical History and Procedure questions/responses/items do not appear
 * in Medical Problems (or other standard medical illness tabs).
 *
 * @param {any} itemOrLabel - The item object or string label to check
 * @returns {boolean} True if the item is surgical history or procedure
 */
export const isSurgicalOrProcedureItem = (itemOrLabel) => {
  if (!itemOrLabel) return false;

  if (typeof itemOrLabel === 'object' && itemOrLabel !== null) {
    const cat = String(itemOrLabel.category || itemOrLabel.category_id || itemOrLabel.section || itemOrLabel.tab || itemOrLabel.type || '').toLowerCase().trim();
    if (cat === 'surgical_history' || cat === 'surgicalhistory' || cat === 'procedure' || cat === 'procedures' || cat === 'surgery' || cat === 'surgeries') return true;
    if (itemOrLabel.raw && typeof itemOrLabel.raw === 'object') {
      const rawCat = String(itemOrLabel.raw.category || itemOrLabel.raw.category_id || itemOrLabel.raw.section || itemOrLabel.raw.tab || itemOrLabel.raw.type || '').toLowerCase().trim();
      if (rawCat === 'surgical_history' || rawCat === 'surgicalhistory' || rawCat === 'procedure' || rawCat === 'procedures' || rawCat === 'surgery' || rawCat === 'surgeries') return true;
    }
  }

  const raw = typeof itemOrLabel === 'string'
    ? itemOrLabel.trim()
    : String(itemOrLabel?.label || itemOrLabel?.name || itemOrLabel?.chip_label || itemOrLabel?.text || itemOrLabel?.value || itemOrLabel?.question || '').trim();
  if (!raw) return false;

  const lower = raw.toLowerCase().trim();
  if (/^(?:surgical\s*(?:history)?|surger(?:y|ies)|procedures?)(?:\s*\(|\s*:|\s*$)/i.test(lower)) return true;
  if (/^have\s+you\s+undergone\s+any\s+(?:surger|procedure)/i.test(lower)) return true;
  if (/(?:surgical\s*history|procedure|surger(?:y|ies))\s*\((?:yes|no|don't\s*know)\)/i.test(lower)) return true;

  return false;
};

export default cleanMedicalHistoryLabel;

