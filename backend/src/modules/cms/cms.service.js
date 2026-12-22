import { findSettingByKey, upsertSetting } from "./cms.repository.js";

export const getHomepageSection = async (key) => {
  const setting = await findSettingByKey(key);
  if (setting) return setting.value;

  if (key === "landing_footer") {
    const normalFooter = await findSettingByKey("homepage_footer");
    if (normalFooter) return normalFooter.value;
  }

  return { content: {} }; 
};

export const updateHomepageSection = async (key, value, actorUserId) => {
  const updatedSetting = await upsertSetting(key, value, actorUserId);
  return updatedSetting.value;
};