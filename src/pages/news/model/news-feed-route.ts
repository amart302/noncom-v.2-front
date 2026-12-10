export const getNewsFeedHref = (categoryId?: number) =>
  categoryId && Number.isSafeInteger(categoryId) && categoryId > 0
    ? `/#news?category=${categoryId}`
    : '/#news';
