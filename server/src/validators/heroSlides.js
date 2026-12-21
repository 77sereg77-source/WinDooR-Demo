'use strict';

const { z } = require('zod');

// A photo from the media library, or a link. The page may only load images over https.
const imageUrl = z.string().max(2000).refine(
  (s) => /^\/api\/v1\/uploads\/[\w.-]+$/.test(s) || (/^https:\/\/[^\s"'()\\]+$/.test(s) && URL.canParse(s)),
  { message: 'Choose an uploaded photo or enter a link that starts with https://' }
);

const createHeroSlideBody = z.object({
  imageUrl,
  active: z.boolean().optional(),
});

const updateHeroSlideBody = z.object({
  imageUrl: imageUrl.optional(),
  active: z.boolean().optional(),
}).refine((data) => Object.keys(data).length > 0, { message: 'At least one field required' });

const orderHeroSlidesBody = z.object({
  ids: z.array(z.string().max(64)).min(1).max(100),
});

module.exports = { createHeroSlideBody, updateHeroSlideBody, orderHeroSlidesBody };
