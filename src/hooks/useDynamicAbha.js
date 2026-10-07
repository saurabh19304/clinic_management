import { useState, useEffect } from 'react';
import axios from 'axios';

const abhaCache = new Map();
const negativeCache = new Set();
const pendingRequests = new Map();

export const useDynamicAbha = (patientId, initialAbha) => {
  const normKey = patientId ? String(patientId) : null;
  const isInitialValid = Boolean(
    initialAbha &&
    initialAbha !== "Not Available" &&
    initialAbha !== "not linked" &&
    String(initialAbha).trim() !== ""
  );

  const [abha, setAbha] = useState(() => {
    if (isInitialValid) {
      if (normKey) abhaCache.set(normKey, initialAbha);
      return initialAbha;
    }
    if (normKey && abhaCache.has(normKey)) {
      return abhaCache.get(normKey);
    }
    return null;
  });

  useEffect(() => {
    if (!normKey) return;

    // 1. If initialAbha is already provided, cache and return
    if (isInitialValid) {
      abhaCache.set(normKey, initialAbha);
      setAbha(initialAbha);
      return;
    }

    // 2. If already in positive cache
    if (abhaCache.has(normKey)) {
      setAbha(abhaCache.get(normKey));
      return;
    }

    // 3. If in negative cache (tried before and has no ABHA), do NOT query again
    if (negativeCache.has(normKey)) {
      setAbha(null);
      return;
    }

    // 4. In-flight deduplication
    if (pendingRequests.has(normKey)) {
      pendingRequests.get(normKey).then(val => {
        if (val) setAbha(val);
      });
      return;
    }

    // 5. Fetch dynamically once and cache result
    const req = axios
      .get('/apiV1/abdm/consent/patient-context/', { params: { patient_id: normKey } })
      .then(res => {
        const fetchedAbha = res.data?.abha_address || res.data?.mapping_details?.abha_address || null;
        if (fetchedAbha) {
          abhaCache.set(normKey, fetchedAbha);
          setAbha(fetchedAbha);
        } else {
          negativeCache.add(normKey);
          setAbha(null);
        }
        return fetchedAbha;
      })
      .catch(() => {
        negativeCache.add(normKey);
        setAbha(null);
        return null;
      })
      .finally(() => {
        pendingRequests.delete(normKey);
      });

    pendingRequests.set(normKey, req);
  }, [normKey, initialAbha, isInitialValid]);

  return abha;
};
