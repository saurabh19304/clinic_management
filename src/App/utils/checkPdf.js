function isPdfLink(link) {
  const lowerCaseLink = link.toLowerCase();
  return /\.(pdf)$/.test(lowerCaseLink);
}

export default isPdfLink;
