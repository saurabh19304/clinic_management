import ConsentList from './ConsentList';
import './ConsentManagementV2.css';

/**
 * Main Consent Management page.
 * Renders the Consent List which has buttons for registration modal + files modal.
 */
export default function ConsentManagement() {
  // In production, get facilityId from context/auth
  const facilityId = '';

  return (
    <div>
      <ConsentList facilityId={facilityId} />
    </div>
  );
}