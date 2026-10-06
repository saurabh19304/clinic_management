import { levenshteinDistance } from './stringFunctions';

/**
 * Calculates fuzzy similarity between two strings (0 to 1).
 */
export const getFuzzySim = (s1, s2) => {
  if (!s1 || !s2) return 0;
  const str1 = String(s1).trim().toLowerCase();
  const str2 = String(s2).trim().toLowerCase();
  const maxLen = Math.max(str1.length, str2.length);
  if (maxLen === 0) return 1;
  const dist = levenshteinDistance(str1, str2);
  return Math.max(0, 1 - dist / maxLen);
};

/**
 * Calculates a match score for a patient against a search query.
 * Supports typos, reversed order, token matching, contact, and UHID/token.
 */
export const scorePatientMatch = (patient, rawQuery) => {
  if (!patient || !rawQuery) return 0;
  const q = String(rawQuery).trim().toLowerCase();
  const tokens = q.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return 0;

  const firstName = (patient.first_name || patient.patient__first_name || patient.patient_first_name || '').toLowerCase().trim();
  const middleName = (patient.middle_name || patient.patient__middle_name || patient.patient_middle_name || '').toLowerCase().trim();
  const lastName = (patient.last_name || patient.patient__last_name || patient.patient_last_name || '').toLowerCase().trim();
  const directName = (patient.name || patient.patient_name || '').toLowerCase().trim();
  const fullName = directName || `${firstName} ${middleName} ${lastName}`.replace(/\s+/g, ' ').trim();
  const reversedFullName = `${lastName} ${firstName}`.trim();
  const contact = (patient.contact || patient.patient__contact || patient.phone || patient.patient__phone || patient.mobile || patient.patient__mobile || '').toLowerCase();
  const uhid = (patient.uhid || patient.patient__uhid || '').toLowerCase().replace(/\D/g, '');
  const abha = (patient.abha_number || patient.patient__abha_number || patient.abha || '').toString().toLowerCase();
  const token = (patient.equeue_no || patient.waiting_no || patient.token_no || '').toString().toLowerCase();
  const apptNum = (patient.appointment_number || '').toString().toLowerCase();
  const qDigits = q.replace(/\D/g, '');

  let score = 0;

  // Exact full name match (standard or reversed order)
  if (fullName === q || reversedFullName === q) {
    score += 1500;
  } else if (fullName.startsWith(q) || reversedFullName.startsWith(q)) {
    score += 700;
  } else if (fullName.includes(q) || reversedFullName.includes(q)) {
    score += 400;
  } else {
    // Fuzzy full-name match (e.g. slight typo across full phrase)
    const fullSim = Math.max(getFuzzySim(fullName, q), getFuzzySim(reversedFullName, q));
    if (fullSim >= 0.70) {
      score += Math.round(500 * fullSim);
    }
  }

  // Exact UHID, contact, token, or appointment number match
  if (qDigits && (uhid.includes(qDigits) || contact.includes(qDigits))) {
    score += 500;
  }
  if (q && (token === q || apptNum === q)) {
    score += 600;
  } else if (q && (token.includes(q) || apptNum.includes(q))) {
    score += 300;
  }
  if (q && abha.includes(q)) {
    score += 300;
  }

  // Multi-token evaluation with fuzzy typo tolerance and swapped-order matching
  const patientTokens = [firstName, middleName, lastName].filter(Boolean);
  if (patientTokens.length === 0 && directName) {
    patientTokens.push(...directName.split(/\s+/).filter(Boolean));
  }
  let matchedTokensCount = 0;

  tokens.forEach((tok) => {
    let bestTokScore = 0;

    patientTokens.forEach((pTok) => {
      if (pTok === tok) {
        bestTokScore = Math.max(bestTokScore, 200);
      } else if (pTok.startsWith(tok) || tok.startsWith(pTok)) {
        bestTokScore = Math.max(bestTokScore, 130);
      } else if (pTok.includes(tok)) {
        bestTokScore = Math.max(bestTokScore, 80);
      } else {
        // Fuzzy token comparison for typos like "Rakash" vs "Rakesh", "Nadre" vs "Nandre"
        const sim = getFuzzySim(tok, pTok);
        if (sim >= 0.70) {
          bestTokScore = Math.max(bestTokScore, Math.round(160 * sim));
        } else if (sim >= 0.55) {
          bestTokScore = Math.max(bestTokScore, Math.round(90 * sim));
        }
      }
    });

    if (bestTokScore >= 50) {
      matchedTokensCount++;
      score += bestTokScore;
    }
  });

  // Relevance bonus if all query tokens matched
  if (tokens.length > 1 && matchedTokensCount === tokens.length) {
    score += 700;
  } else if (matchedTokensCount > 0) {
    score += matchedTokensCount * 60;
  }

  // Character-level overlap bonus
  let charMatches = 0;
  const qChars = q.replace(/\s+/g, '');
  for (let i = 0; i < qChars.length; i++) {
    if (fullName.includes(qChars[i])) {
      charMatches++;
    }
  }
  score += (charMatches / Math.max(qChars.length, 1)) * 40;

  return score;
};

/**
 * Filters and ranks in-memory patient list using elastic/fuzzy match scoring.
 */
export const filterAndRankPatients = (list, query, minScore = 15) => {
  if (!Array.isArray(list) || list.length === 0) return [];
  if (!query || !String(query).trim()) return list;

  const q = String(query).trim().toLowerCase();
  const scored = list.map((patient) => ({
    patient,
    score: scorePatientMatch(patient, q),
  }));

  const filtered = scored.filter((item) => item.score > minScore);
  filtered.sort((a, b) => b.score - a.score);

  return filtered.map((item) => item.patient);
};
