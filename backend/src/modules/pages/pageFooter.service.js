import { findSettingByKey } from '../cms/cms.repository.js';
import { footerSchema } from '../cms/cms.validation.js';
import { initialPageFooter } from './pageFooter.js';

export const readNormalFooter = async () => {
  const setting = await findSettingByKey('homepage_footer');
  return initialPageFooter(footerSchema.parse({ content: setting?.value?.content || {} }).content);
};