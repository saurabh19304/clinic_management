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

  // Strip category prefixes like "Medical Problem: ", "Medical History: ", "Family History: ", etc.
  const categoryPrefixRegex = /^(?:medical\s*(?:problems?|history)?|surgical\s*(?:history)?|surger(?:y|ies)|family\s*(?:history)?|risk\s*(?:factors?)?|life\s*style|lifestyle|allerg(?:y|ies|ic(?:\s*information)?)|procedures?|other\s*(?:history)?|custom|illnesses?|diseases?|past\s*(?:medical\s*)?history)\s*:\s*/i;

  while (categoryPrefixRegex.test(cleaned)) {
    cleaned = cleaned.replace(categoryPrefixRegex, '').trim();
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

export default cleanMedicalHistoryLabel;
