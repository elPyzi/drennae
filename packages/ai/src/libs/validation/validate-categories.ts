export const validateCategories = (categories: readonly string[]): void => {
  if (categories.length === 0) {
    throw new TypeError('Pass at least one category');
  }

  const hasEmptyCategory = categories.some(
    (category) => category.trim() === '',
  );

  if (hasEmptyCategory) {
    throw new TypeError('Category must not be empty');
  }
};
