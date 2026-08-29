import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import useSchemaMarkup from '../../../shared/hooks/useSchemaMarkup';
import useDocumentMeta from '../../../shared/hooks/useDocumentMeta';

// Constants
const REQUEST_TIMEOUT = 10000; // 10 seconds

const LoadingSpinner = () => (
  <div className="public-profile-loading">
    <div className="loading-spinner-container">
      <div className="spinner" />
      <p>Loading clinic profile...</p>
    </div>
  </div>
);

const ErrorDisplay = ({ title, message, onRetry }) => (
  <div className="public-profile-error">
    <div className="error-icon">⚠️</div>
    <h2>{title || 'Error'}</h2>
    <p>{message}</p>
    {onRetry && (
      <button className="btn-retry" onClick={onRetry}>
        Try Again
      </button>
    )}
  </div>
);

const ClinicPublicProfile = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [clinicData, setClinicData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const isMountedRef = useRef(true);
  const abortControllerRef = useRef(null);

  useSchemaMarkup('clinic', slug, { 
    useDedicatedEndpoint: true,
    enabled: !loading && !error && !!clinicData 
  });

  // Per-page title/description so this page can rank for searches
  // specific to this clinic (e.g. "<clinic name> <city>") instead of
  // every clinic profile sharing the app's generic title.
  const clinicDisplayName = clinicData?.clinic_name || clinicData?.name;
  const clinicLocationPart = [clinicData?.city, clinicData?.state].filter(Boolean).join(', ');
  const clinicMetaTitle = clinicDisplayName
    ? `${clinicDisplayName}${clinicLocationPart ? ` - ${clinicLocationPart}` : ''} | Welldone Health`
    : undefined;
  const clinicMetaDescription = clinicDisplayName
    ? `${clinicDisplayName}${clinicLocationPart ? ` in ${clinicLocationPart}` : ''}${
        clinicData?.type ? ` — ${clinicData.type}` : ''
      }. Book an appointment on Welldone Health.`
    : undefined;

  useDocumentMeta({
    title: clinicMetaTitle,
    description: clinicMetaDescription,
    index: true,
    canonicalUrl: typeof window !== 'undefined' && slug ? `${window.location.origin}/clinic/${slug}` : undefined,
    enabled: !loading && !error && !!clinicData,
  });

  const cleanup = useCallback(() => {
    isMountedRef.current = false;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  const fetchClinicData = useCallback(async () => {
    setLoading(true);
    setError(null);
    setClinicData(null);

    if (!slug || typeof slug !== 'string') {
      setError({ title: 'Invalid Request', message: 'Clinic slug is required' });
      setLoading(false);
      return;
    }

    const trimmedSlug = slug.trim();
    if (!trimmedSlug) {
      setError({ title: 'Invalid Request', message: 'Clinic slug cannot be empty' });
      setLoading(false);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();

    try {
      const response = await axios.get(
        `/apiV1/hospital-profile/?slug=${encodeURIComponent(trimmedSlug)}`,
        {
          signal: abortControllerRef.current.signal,
          timeout: REQUEST_TIMEOUT,
          headers: {
            'Accept': 'application/json',
          }
        }
      );

      if (!isMountedRef.current) return;

      const data = response.data;

      if (data && typeof data === 'object') {
        setClinicData(data);
      } else {
        setError({ title: 'Not Found', message: 'Clinic profile data is unavailable.' });
      }
    } catch (err) {
      if (!isMountedRef.current) return;

      if (axios.isCancel(err) || err.name === 'AbortError') {
        return;
      }

      const status = err.response?.status;
      let errorInfo;

      switch (status) {
        case 404:
          errorInfo = { 
            title: 'Clinic Not Found', 
            message: 'The requested clinic profile could not be found. Please check the URL and try again.' 
          };
          break;
        case 400:
          errorInfo = { 
            title: 'Invalid Request', 
            message: 'Invalid clinic slug provided.' 
          };
          break;
        case 500:
          errorInfo = { 
            title: 'Server Error', 
            message: 'Something went wrong on our end. Please try again later.' 
          };
          break;
        case 503:
          errorInfo = { 
            title: 'Service Unavailable', 
            message: 'The service is temporarily unavailable. Please try again later.' 
          };
          break;
        default:
          if (err.code === 'ECONNABORTED') {
            errorInfo = { 
              title: 'Request Timeout', 
              message: 'The request took too long to complete. Please check your connection and try again.' 
            };
          } else if (!navigator.onLine) {
            errorInfo = { 
              title: 'No Internet Connection', 
              message: 'Please check your internet connection and try again.' 
            };
          } else {
            errorInfo = { 
              title: 'Error', 
              message: 'Failed to load clinic profile. Please try again later.' 
            };
          }
      }

      setError(errorInfo);
      
      if (process.env.NODE_ENV === 'development') {
        console.error('Error fetching clinic profile:', err);
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [slug]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchClinicData();
    return cleanup;
  }, [fetchClinicData, cleanup]);

  const handleBookAppointment = useCallback(() => {
    if (!slug) return;
    navigate(`/clinic/${slug}/book`);
  }, [navigate, slug]);

  const handleRetry = useCallback(() => {
    fetchClinicData();
  }, [fetchClinicData]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <ErrorDisplay 
        title={error.title} 
        message={error.message} 
        onRetry={handleRetry}
      />
    );
  }

  if (!clinicData) {
    return (
      <ErrorDisplay 
        title="Clinic Not Found" 
        message="The requested clinic profile could not be found."
        onRetry={handleRetry}
      />
    );
  }

  const {
    logo,
    image,
    name,
    clinic_name,
    type,
    average_rating = 0,
    total_reviews = 0,
    review_count = 0,
    description,
    address,
    full_address,
    city,
    state,
    phone,
    email,
    timings,
    services = [],
    active_doctors = [],
    doctors = [],
    has_active_doctors
  } = clinicData;

  const displayName = name || clinic_name || 'Unknown Clinic';
  const hasRating = average_rating > 0;
  const roundedRating = Math.round(average_rating);
  const reviewCount = total_reviews || review_count || 0;
  
  const hasActiveDoctors = active_doctors.length > 0 ||
    doctors.some(d => d.is_active) ||
    has_active_doctors === true;

  return (
    <div className="clinic-public-profile">
      <div className="profile-header">
        {logo || image ? (
          <img
            src={logo || image}
            alt={displayName}
            className="profile-image"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
        ) : null}
        <div 
          className="profile-image-placeholder" 
          style={{ display: logo || image ? 'none' : 'flex' }}
        >
          {displayName.charAt(0).toUpperCase()}
        </div>

        <div className="profile-info">
          <h1>{displayName}</h1>

          {type && (
            <p className="clinic-type">{type}</p>
          )}

          {hasRating && (
            <div className="rating-section">
              <div className="stars" aria-label={`Rating: ${average_rating} out of 5 stars`}>
                {'★'.repeat(roundedRating)}
                {'☆'.repeat(5 - roundedRating)}
              </div>
              <span className="rating-value">
                {average_rating.toFixed(1)}
              </span>
              <span className="review-count">
                ({reviewCount} review{reviewCount !== 1 ? 's' : ''})
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="profile-body">
        {description && (
          <section className="description">
            <h2>About</h2>
            <p>{description}</p>
          </section>
        )}

        {(address || full_address) && (
          <section className="address">
            <h2>Address</h2>
            <p>{full_address || address}</p>
            {city && <p>{city}</p>}
            {state && <p>{state}</p>}
          </section>
        )}

        {(phone || email) && (
          <section className="contact">
            <h2>Contact</h2>
            {phone && <p>Phone: {phone}</p>}
            {email && <p>Email: {email}</p>}
          </section>
        )}

        {timings && (
          <section className="timings">
            <h2>Working Hours</h2>
            <p>{timings}</p>
          </section>
        )}

        {services.length > 0 && (
          <section className="services">
            <h2>Services</h2>
            <ul>
              {services.map((service, index) => (
                <li key={`service-${index}`}>{service}</li>
              ))}
            </ul>
          </section>
        )}

        {hasActiveDoctors && (
          <section className="booking-section">
            <button
              className="btn-book-appointment"
              onClick={handleBookAppointment}
              type="button"
            >
              Book Appointment
            </button>
          </section>
        )}
      </div>
    </div>
  );
};

export default ClinicPublicProfile;
