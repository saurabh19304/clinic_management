import { useEffect, useCallback, useRef } from 'react';
import axios from 'axios';

const SCHEMA_SCRIPT_ID = 'jsonld-schema-script';
const VALID_TYPES = ['doctor', 'clinic'];

const isBrowser = () => typeof window !== 'undefined' && typeof document !== 'undefined';

export const useSchemaMarkup = (type, slug, options = {}) => {
  const { 
    useDedicatedEndpoint = true, 
    enabled = true,
    timeout = 5000 
  } = options;

  const isMountedRef = useRef(true);
  const abortControllerRef = useRef(null);

  const removeExistingSchema = useCallback(() => {
    if (!isBrowser()) return;
    
    try {
      const existingScript = document.getElementById(SCHEMA_SCRIPT_ID);
      if (existingScript && existingScript.parentNode) {
        existingScript.parentNode.removeChild(existingScript);
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('Error removing schema script:', error);
      }
    }
  }, []);

  const injectSchema = useCallback((schemaData) => {
    if (!isBrowser() || !schemaData) return;

    if (typeof schemaData !== 'object') {
      console.warn('Invalid schema data: expected object, got', typeof schemaData);
      return;
    }

    try {
      removeExistingSchema();

      const script = document.createElement('script');
      script.id = SCHEMA_SCRIPT_ID;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(schemaData);

      if (document.head) {
        document.head.appendChild(script);
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('Error injecting schema:', error);
      }
    }
  }, [removeExistingSchema]);

  useEffect(() => {
    isMountedRef.current = true;

    if (!enabled) {
      removeExistingSchema();
      return;
    }

    if (!type || !VALID_TYPES.includes(type)) {
      if (process.env.NODE_ENV === 'development' && type) {
        console.warn(`Invalid schema type "${type}". Must be one of:`, VALID_TYPES);
      }
      removeExistingSchema();
      return;
    }

    if (!slug || typeof slug !== 'string') {
      removeExistingSchema();
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();

    const fetchSchema = async () => {
      try {
        let url;

        if (useDedicatedEndpoint) {
          url = type === 'doctor'
            ? `/apiV1/doctor-jsonld/?slug=${encodeURIComponent(slug.trim())}`
            : `/apiV1/clinic-jsonld/?slug=${encodeURIComponent(slug.trim())}`;
        } else {
          url = type === 'doctor'
            ? `/apiV1/doctors-profile/?slug=${encodeURIComponent(slug.trim())}&include_jsonld=true`
            : `/apiV1/hospital-profile/?slug=${encodeURIComponent(slug.trim())}&include_jsonld=true`;
        }

        const response = await axios.get(url, {
          signal: abortControllerRef.current?.signal,
          timeout,
          headers: {
            'Accept': 'application/json',
          }
        });

        if (!isMountedRef.current) return;

        const data = response.data;

        let schemaData = null;
        if (useDedicatedEndpoint && data?.schema) {
          schemaData = data.schema;
        } else if (!useDedicatedEndpoint && data?.jsonld) {
          schemaData = data.jsonld;
        }

        if (schemaData) {
          injectSchema(schemaData);
        } else {
          removeExistingSchema();
        }
      } catch (error) {
        if (!isMountedRef.current) return;

        if (axios.isCancel(error)) {
          return;
        }

        if (error.name === 'AbortError') {
          return;
        }

        const status = error.response?.status;
        if (status !== 404 && status !== 400) {
          if (process.env.NODE_ENV === 'development') {
            console.warn('Schema markup fetch failed:', error.message);
          }
        }

        removeExistingSchema();
      }
    };

    fetchSchema();

    return () => {
      isMountedRef.current = false;
      
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      
      removeExistingSchema();
    };
  }, [type, slug, useDedicatedEndpoint, enabled, timeout, injectSchema, removeExistingSchema]);

  return {
    removeSchema: removeExistingSchema,
    isValidType: (t) => VALID_TYPES.includes(t),
  };
};

export default useSchemaMarkup;
