import { useState, useEffect } from 'react';
import axios from 'axios';

const abhaCache = {};

export const useDynamicAbha = (patientId, initialAbha) => {
  const [abha, setAbha] = useState(initialAbha);

  useEffect(() => {
    // If we receive a truthy initialAbha from the props, cache and use it
    if (initialAbha && initialAbha !== "Not Available" && initialAbha !== "not linked") {
      setAbha(initialAbha);
      abhaCache[patientId] = initialAbha;
      return;
    }

    // Check cache first
    if (abhaCache[patientId] && abhaCache[patientId] !== "Not Available" && abhaCache[patientId] !== "not linked") {
      setAbha(abhaCache[patientId]);
      return;
    }
    
    // Otherwise fetch dynamically
    if (patientId) {
      axios.get('/apiV1/abdm/consent/patient-context/', { params: { patient_id: patientId } })
        .then(res => {
          const fetchedAbha = res.data?.abha_address || res.data?.mapping_details?.abha_address;
          if (fetchedAbha) {
            setAbha(fetchedAbha);
            abhaCache[patientId] = fetchedAbha;
          }
        })
        .catch(err => {
          console.error("Failed to fetch dynamic abha context", err);
        });
    }
  }, [patientId, initialAbha]);

  return abha;
};
