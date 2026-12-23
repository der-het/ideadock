import React from "react";

import JobForm from "../jobs/JobForm";

export default function CompanyJobForm({ company, onSaved, onCancel }) {
  if (!company?._id) {
    return (
      <div className="ic-alert ic-alert-error">
        Company profile is unavailable.
      </div>
    );
  }

  return <JobForm company={company} onSaved={onSaved} onCancel={onCancel} />;
}
