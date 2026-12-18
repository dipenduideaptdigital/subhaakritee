import { useEffect, useState } from 'react';
import apiClient from '../api/client';
import { defaultHeaderSettings, headerSettingsEndpoint, mergeHeaderSettings } from '../config/headerSettings';

export default function useHeaderSettings() {
  const [settings, setSettings] = useState(defaultHeaderSettings);

  useEffect(() => {
    const controller = new AbortController();
    apiClient.get(headerSettingsEndpoint, { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setSettings(mergeHeaderSettings(data.data?.content));
      })
      .catch(error => {
        if (!controller.signal.aborted) console.error('Failed to load header settings:', error);
      });

    return () => controller.abort();
  }, []);

  return settings;
}
