export const cmsConfig = {
  id: 'pace-mates',
  name: 'JORIP RUN · JoripCMS',
  adminTitle: 'JORIP RUN · JoripCMS',
  adminDescription: '홈페이지 운영 및 콘텐츠 관리',
  adminBaseUrl: 'https://pace-mates.joripspace.run/admin',
  emailDomain: 'pace-mates.joripspace.run',
  lmsVideoProviders: ['youtube', 'vimeo', 'cloudflare-stream'],
  modules: [
    'dashboard',
    'users',
    'inquiries',
    'cases',
    'faqs',
    'posts',
    'forms',
    'shop',
    'lms',
    'media',
    'audit',
    'operations',
    'modules',
    'settings',
  ],
} as const;

export type CmsModuleId = (typeof cmsConfig.modules)[number];

