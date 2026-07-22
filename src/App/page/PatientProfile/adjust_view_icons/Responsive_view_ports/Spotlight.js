const Spotlight_view = (width = window.innerWidth) => {
  if (width >= 1024) {
    return {
       display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "16px",
      width: "100%",
    };
  }

  if (width >= 768) {
    return {
      display: "grid",
      gridTemplateColumns: "1fr",
      gap: "16px",
      width: "100%",
    };
  }

  return {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    width: "100%",
  };
};

export default Spotlight_view;