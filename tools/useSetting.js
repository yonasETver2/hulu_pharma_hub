import { useEffect } from "react";

const defaultSetting = {
  theme: "light",
  lang: "en",
  user: null,
  role: null,
};

const checkRetrivedSettings = (retrievedSettings) => {
  if (
    retrievedSettings.theme !== "light" &&
    retrievedSettings.theme !== "dark"
  ) {
    retrievedSettings.theme = defaultSetting.theme;
  }

  if (retrievedSettings.lang !== "en" && retrievedSettings.lang !== "am") {
    retrievedSettings.lang = defaultSetting.lang;
  }

  if (retrievedSettings.user === undefined) {
    retrievedSettings.user = defaultSetting.user;
  }

  if (retrievedSettings.role === undefined) {
    retrievedSettings.role = defaultSetting.role;
  }

  return retrievedSettings;
};

export function useSetting(status, setStatus) {
  useEffect(() => {
    if (!status.setting || status.setting.lang == null) {
      const storedData = localStorage.getItem("settings");
      let retrievedSettings;

      try {
        retrievedSettings = JSON.parse(storedData);
        if (retrievedSettings === null) {
          retrievedSettings = defaultSetting;
        }
      } catch (error) {
        retrievedSettings = defaultSetting;
      }

      retrievedSettings = checkRetrivedSettings(retrievedSettings);

      setStatus((prevStatus) => ({
        ...prevStatus,
        setting: retrievedSettings,
      }));
    }
  }, []); // run once on mount

  useEffect(() => {
    if (status.setting) {
      const settingsString = JSON.stringify(status.setting);
      localStorage.setItem("settings", settingsString);
    }
  }, [status.setting]);
}
