module.exports = (query) => {
  const objectSearch = {
    keyword: "",
  };
  if (query.search) {
    objectSearch.keyword = query.search;
    const regex = new RegExp(objectSearch.keyword, "i");
    objectSearch.regex = regex;
  }
  return objectSearch;
};
