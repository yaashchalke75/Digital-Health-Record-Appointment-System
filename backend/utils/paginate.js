// Parse page/limit/sort from req.query with safe defaults.
function parsePagination(query, {
  defaultLimit = 10,
  maxLimit = 100,
  defaultSort = "-createdAt",
  sortWhitelist = null, // Array of allowed fields (without direction)
} = {}) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(
    Math.max(parseInt(query.limit, 10) || defaultLimit, 1),
    maxLimit
  );
  const skip = (page - 1) * limit;

  let sort = query.sort || defaultSort;
  if (sortWhitelist) {
    const field = sort.replace(/^-/, "");
    if (!sortWhitelist.includes(field)) sort = defaultSort;
  }
  return { page, limit, skip, sort };
}

function shapePage({ items, total, page, limit }) {
  return {
    items,
    total,
    page,
    limit,
    pages: Math.max(Math.ceil(total / limit), 1),
  };
}

module.exports = { parsePagination, shapePage };
