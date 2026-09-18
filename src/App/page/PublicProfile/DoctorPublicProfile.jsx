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
      <p>Loading doctor profile...</p>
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

const DoctorPublicProfile = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [doctorData, setDoctorData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const isMountedRef = useRef(true);
  const abortControllerRef = useRef(null);

  useSchemaMarkup('doctor', slug, { 
    useDedicatedEndpoint: true,
    enabled: !loading && !error && !!doctorData 
  });

  // Per-page title/description so this page can rank for searches
  // specific to this doctor (e.g. "Dr. <name> <specialization>")
  // instead of every doctor profile sharing the app's generic title.
  const doctorDisplayName = doctorData?.name || doctorData?.full_name;
  const doctorMetaTitle = doctorDisplayName
    ? `Dr. ${doctorDisplayName}${doctorData?.specialization ? ` - ${doctorData.specialization}` : ''} | Welldone Health`
    : undefined;
  const doctorMetaDescription = doctorDisplayName
    ? `Book an appointment with Dr. ${doctorDisplayName}${
        doctorData?.specialization ? `, ${doctorData.specialization}` : ''
      }${doctorData?.qualification ? ` (${doctorData.qualification})` : ''} on Welldone Health.`
    : undefined;

  useDocumentMeta({
    title: doctorMetaTitle,
    description: doctorMetaDescription,
    index: true,
    canonicalUrl: typeof window !== 'undefined' && slug ? `${window.location.origin}/doctor/${slug}` : undefined,
    enabled: !loading && !error && !!doctorData,
  });

  const cleanup = useCallback(() => {
    isMountedRef.current = false;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  const fetchDoctorData = useCallback(async () => {
    setLoading(true);
    setError(null);
    setDoctorData(null);

    if (!slug || typeof slug !== 'string') {
      setError({ title: 'Invalid Request', message: 'Doctor slug is required' });
      setLoading(false);
      return;
    }

    const trimmedSlug = slug.trim();
    if (!trimmedSlug) {
      setError({ title: 'Invalid Request', message: 'Doctor slug cannot be empty' });
      setLoading(false);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();

    try {
      const response = await axios.get(
        `/apiV1/doctors-profile/?slug=${encodeURIComponent(trimmedSlug)}`,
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
        setDoctorData(data);
      } else {
        setError({ title: 'Not Found', message: 'Doctor profile data is unavailable.' });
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
            title: 'Doctor Not Found', 
            message: 'The requested doctor profile could not be found. Please check the URL and try again.' 
          };
          break;
        case 400:
          errorInfo = { 
            title: 'Invalid Request', 
            message: 'Invalid doctor slug provided.' 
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
              message: 'Failed to load doctor profile. Please try again later.' 
            };
          }
      }

      setError(errorInfo);
      
      if (process.env.NODE_ENV === 'development') {
        console.error('Error fetching doctor profile:', err);
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [slug]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchDoctorData();
    return cleanup;
  }, [fetchDoctorData, cleanup]);

  const handleBookAppointment = useCallback(() => {
    if (!slug) return;
    navigate(`/doctor/${slug}/book`);
  }, [navigate, slug]);

  const handleRetry = useCallback(() => {
    fetchDoctorData();
  }, [fetchDoctorData]);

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

  if (!doctorData) {
    return (
      <ErrorDisplay 
        title="Doctor Not Found" 
        message="The requested doctor profile could not be found."
        onRetry={handleRetry}
      />
    );
  }

  const {
    image,
    name,
    full_name,
    specialization,
    qualification,
    average_rating = 0,
    total_reviews = 0,
    biography,
    experience_years,
    languages = [],
    on_vacation = false
  } = doctorData;

  const displayName = name || full_name || 'Unknown';
  const hasRating = average_rating > 0;
  const roundedRating = Math.round(average_rating);

  return (
    <div className="doctor-public-profile">
      <div className="profile-header">
        {image ? (
          <img
            src={image}
            alt={`Dr. ${displayName}`}
            className="profile-image"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
        ) : null}
        <div 
          className="profile-image-placeholder" 
          style={{ display: image ? 'none' : 'flex' }}
        >
          {displayName.charAt(0).toUpperCase()}
        </div>

        <div className="profile-info">
          <h1>Dr. {displayName}</h1>

          {specialization && (
            <p className="specialization">{specialization}</p>
          )}

          {qualification && (
            <p className="qualification">{qualification}</p>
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
                ({total_reviews} review{total_reviews !== 1 ? 's' : ''})
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="profile-body">
        {biography && (
          <section className="biography">
            <h2>About</h2>
            <p>{biography}</p>
          </section>
        )}

        {experience_years > 0 && (
          <section className="experience">
            <h2>Experience</h2>
            <p>{experience_years} year{experience_years !== 1 ? 's' : ''} of experience</p>
          </section>
        )}

        {languages.length > 0 && (
          <section className="languages">
            <h2>Languages</h2>
            <p>{languages.join(', ')}</p>
          </section>
        )}

        {!on_vacation && (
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

        {on_vacation && (
          <section className="vacation-notice">
            <p className="vacation-message">
              This doctor is currently on vacation and not accepting appointments.
            </p>
          </section>
        )}
      </div>
    </div>
  );
};

export default DoctorPublicProfile;
