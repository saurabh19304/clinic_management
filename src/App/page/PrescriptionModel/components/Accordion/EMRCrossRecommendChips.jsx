import React from "react";
import PropTypes from "prop-types";
import EMRSuggestionChips from "./EMRSuggestionChips";

const EMRCrossRecommendChips = ({
  recommended = [],
  others = [],
  onSelect,
  selectedItems = [],
}) => {
  if (!recommended?.length && !others?.length) return null;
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
      {others?.length > 0 && (
        <EMRSuggestionChips
          suggestions={others}
          onSelect={onSelect}
          selectedItems={selectedItems}
          sectionLabel="All Options"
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
