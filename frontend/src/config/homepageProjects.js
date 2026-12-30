export const DEFAULT_PROJECT_COUNT = 6;
export const MAX_PROJECT_COUNT = 12;

export const PROJECT_SORT_OPTIONS = [
  { value: 'latest', label: 'Latest first', sortBy: 'createdAt', sortOrder: 'desc' },
  { value: 'oldest', label: 'Oldest first', sortBy: 'createdAt', sortOrder: 'asc' },
  { value: 'titleAsc', label: 'Title (A–Z)', sortBy: 'title', sortOrder: 'asc' },
  { value: 'titleDesc', label: 'Title (Z–A)', sortBy: 'title', sortOrder: 'desc' },
];

export const normalizeHomepageProjectSettings = (content) => {
  const count = Number(content?.projectCount);
  const sort = PROJECT_SORT_OPTIONS.find(option => option.value === content?.projectSort);
  return {
    projectCount: Number.isInteger(count) && count >= 1 && count <= MAX_PROJECT_COUNT
      ? count
      : DEFAULT_PROJECT_COUNT,
    projectSort: sort?.value || 'latest',
  };
};

export const getHomepageProjectQuery = (content) => {
  const { projectCount, projectSort } = normalizeHomepageProjectSettings(content);
  const { sortBy, sortOrder } = PROJECT_SORT_OPTIONS.find(option => option.value === projectSort);
  return { limit: projectCount, sortBy, sortOrder };
};