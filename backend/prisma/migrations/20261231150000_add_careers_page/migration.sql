-- Move the existing public Careers content into the CMS when an administrator is available.
INSERT INTO `pages` (
  `id`, `title`, `slug`, `fullPath`, `template`, `status`, `showInMenu`,
  `metaDescription`, `content`, `authorId`, `publishedAt`, `updatedAt`
)
SELECT
  'cfrontcareerspage00000001', 'Careers', 'careers', '/careers', 'site-page', 'PUBLISHED', FALSE,
  'Explore open positions at Subhaakritee, learn how our Kolkata interior design team works, and find out how to apply.',
  JSON_OBJECT('blocks', JSON_ARRAY(
    JSON_OBJECT('type', 'careersHero', 'data', JSON_OBJECT(
      'label', 'Careers at Subhaakritee',
      'title', 'Design spaces with us',
      'description', 'Join our Kolkata studio in shaping interiors from the first sketch to the finishing details.',
      'backgroundImage', '',
      'buttonText', 'View open positions',
      'buttonLink', '#open-positions'
    )),
    JSON_OBJECT('type', 'careersValues', 'data', JSON_OBJECT(
      'title', 'How we work together',
      'description', 'Our team brings creative thinking and practical skills together to design and build interiors for homes, workplaces, and hospitality spaces.',
      'buttonText', 'Explore our projects',
      'buttonLink', '/projects',
      'values', JSON_ARRAY(
        JSON_OBJECT('title', 'Take pride in the details', 'description', 'Give every space we shape the thought and care it deserves, from the first layout to the final finish.'),
        JSON_OBJECT('title', 'Keep learning every day', 'description', 'Stay curious about materials, craftsmanship, and how people use the spaces we design.'),
        JSON_OBJECT('title', 'Work as one team', 'description', 'Share ideas and practical skills across design, sales, and site work to bring each project together.')
      )
    )),
    JSON_OBJECT('type', 'careersPositions', 'data', JSON_OBJECT(
      'title', 'Open positions',
      'description', 'Explore the roles at our Kolkata studio and see where your skills fit.',
      'anchor', 'open-positions',
      'company', 'Subhaakritee',
      'location', 'Kolkata',
      'email', 'subhaakritee@hotmail.com',
      'emptyMessage', 'No open positions at the moment.',
      'positions', JSON_ARRAY(
        JSON_OBJECT('title', 'Sales Executive', 'description', 'Speak with prospective clients, understand what they need from their space, and coordinate enquiries and follow-ups with the design team.'),
        JSON_OBJECT('title', 'Maintenance Executive', 'description', 'Help coordinate maintenance and service visits for completed interiors, track client requests, and follow up with site teams and vendors.')
      )
    )),
    JSON_OBJECT('type', 'careersApplication', 'data', JSON_OBJECT(
      'title', 'Introduce yourself',
      'description', 'For future opportunities, email us your CV, a portfolio or work samples, and a short note about the kind of work you would like to do.',
      'anchor', 'apply',
      'email', 'subhaakritee@hotmail.com',
      'subject', 'Career enquiry',
      'buttonText', ''
    ))
  )),
  `users`.`id`, CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)
FROM `users`
JOIN `system_roles` ON `system_roles`.`id` = `users`.`systemRoleId`
WHERE `users`.`status` = 'ACTIVE'
  AND `system_roles`.`slug` IN ('SUPER_ADMIN', 'ADMIN')
  AND NOT EXISTS (SELECT 1 FROM `pages` WHERE `fullPath` = '/careers' OR `id` = 'cfrontcareerspage00000001')
ORDER BY `system_roles`.`slug` = 'SUPER_ADMIN' DESC, `users`.`createdAt`, `users`.`id`
LIMIT 1;
