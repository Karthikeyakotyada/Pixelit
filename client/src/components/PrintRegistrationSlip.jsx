import React from 'react';
import OfficialRegistrationSlip from './OfficialRegistrationSlip';

/**
 * PrintRegistrationSlip - Compatibility wrapper for OfficialRegistrationSlip.
 * Ensures any existing references to PrintRegistrationSlip automatically render
 * the official unified registration slip component.
 */
export default function PrintRegistrationSlip({ registration }) {
  if (!registration) return null;

  return (
    <div className="official-slip-printable hidden print:block print:w-full print:m-0 print:p-0 print:bg-white text-slate-900 font-sans">
      <OfficialRegistrationSlip registration={registration} />
    </div>
  );
}
