const defaultCard = {
  title: 'Functional Design Trends That Blend Style And Comfort',
  description: '<p>Modern interior design is all about creating a sleek, functional, and aesthetically pleasing space that reflects contemporary living.</p>',
  image: '',
  videoUrl: 'https://www.youtube.com/embed/62bIsvRcPv0',
};

export const homepageHappySpacesEndpoint = '/cms/section/homepage_happy_spaces';

export const hasHappySpacesCardContent = item =>
  Boolean(item?.title?.trim() || item?.image || item?.videoUrl ||
    item?.description?.replace(/<[^>]*>|&nbsp;/gi, '').trim());

export const happySpacesDefaults = {
  badgeText: 'STRAIGHT FROM THE NEWSROOM',
  titleLine1: 'Happy Spaces by',
  titleLine2: 'subhAAkritee',
  items: Array.from({ length: 3 }, () => ({ ...defaultCard })),
};
