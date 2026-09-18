import { useState, useEffect } from 'react';
import axios from 'axios';

const abhaCache = {};
const pendingRequests = {};

export const useDynamicAbha = (patientId, initialAbha) => {
  const [abha, setAbha] = useState(() => {
    if (initialAbha && initialAbha !== "Not Available" && initialAbha !== "not linked") {
      if (patientId) abhaCache[patientId] = initialAbha;
      return initialAbha;
    }
    if (patientId && abhaCache[patientId] !== undefined) {
      return abhaCache[patientId] || null;
    }
    return null;
  });

  useEffect(() => {
    if (!patientId) return;

    // If we receive a truthy initialAbha from the props, cache and use it
    if (initialAbha && initialAbha !== "Not Available" && initialAbha !== "not linked") {
      setAbha(initialAbha);
      abhaCache[patientId] = initialAbha;
      return;
    }

    // Check cache first (includes null so non-abha patients aren't spammed!)
    if (abhaCache[patientId] !== undefined) {
      setAbha(abhaCache[patientId]);
      return;
    }

    // In-flight deduplication: if request for patientId is already running, wait for it
    if (pendingRequests[patientId]) {
      pendingRequests[patientId].then(val => {
        if (val) setAbha(val);
      });
      return;
    }

    // Otherwise fetch dynamically and deduplicate
    const req = axios.get('/apiV1/abdm/consent/patient-context/', { params: { patient_id: patientId } })
      .then(res => {
        const fetchedAbha = res.data?.abha_address || res.data?.mapping_details?.abha_address || null;
        abhaCache[patientId] = fetchedAbha;
        if (fetchedAbha) {
          setAbha(fetchedAbha);
        }
        return fetchedAbha;
      })
      .catch(() => {
        // Cache negative result (null) so failed/empty endpoints don't keep firing endlessly on re-renders
        abhaCache[patientId] = null;
        return null;
      })
      .finally(() => {
        delete pendingRequests[patientId];
      });

    pendingRequests[patientId] = req;
  }, [patientId, initialAbha]);

  return abha;
};
