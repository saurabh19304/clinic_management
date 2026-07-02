import React from "react";
import PropTypes from "prop-types";
import EMRSuggestionChips from "./EMRSuggestionChips";

const EMRCrossRecommendChips = ({
  recommended = [],
  others = [],
  onSelect,
  selectedItems = [],
}) => {
  if (!recommended?.length) return null;
  return (
    <>
      {recommended?.length > 0 && (
        <EMRSuggestionChips
          suggestions={recommended}
          onSelect={onSelect}
          selectedItems={selectedItems}
          sectionLabel="Suggested for you ★"
        />
      )}
    </>
  );
};

EMRCrossRecommendChips.propTypes = {
  recommended: PropTypes.array,
  others: PropTypes.array,
  onSelect: PropTypes.func.isRequired,
  selectedItems: PropTypes.array,
};

export default EMRCrossRecommendChips;
