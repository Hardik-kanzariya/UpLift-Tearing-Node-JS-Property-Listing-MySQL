const isInvalidIds = (ids) => {
  const isInvalid = ids.filter(id => !Number.isInteger(id) || id <= 0);
  return isInvalid.length >= 1 ? true : false;
}

module.exports = { isInvalidIds };
