// nativeSync.js — native SharedPreferences bridge & platform inspection
import { platformVal } from "../core.js";

/**
 * Synchronizes a single Drift setting to Android SharedPreferences for background & share activities
 */
export function syncSettingToNative(key, val) {
  if (window.DriftMainBridge?.saveSetting) {
    try {
      window.DriftMainBridge.saveSetting(key, String(val));
    } catch (e) {
      console.error("syncSettingToNative error", e);
    }
  }
}

/**
 * Iterates through all core setting keys and syncs them to native SharedPreferences
 */
export function syncAllSettingsToNative() {
  const keys = [
    "drift_lang",
    "drift_theme",
    "drift_font",
    "drift_prefer_server",
    "drift_download_path",
    "drift_music_path",
    "drift_auto_folder",
    "drift_filename",
    "drift_filename_custom",
    "drift_incognito",
    "drift_auto_download",
    "drift_wifi_only",
  ];
  keys.forEach((key) => {
    const val = localStorage.getItem(key);
    if (val !== null) {
      syncSettingToNative(key, val);
    }
  });
}

/**
 * Inspects device environment and updates the platform display label in settings
 */
export function initPlatformDisplay() {
  if (!platformVal) return;

  const capPlatform = window.Capacitor?.getPlatform?.();
  if (capPlatform === "ios") {
    platformVal.textContent = "iOS";
  } else if (capPlatform === "android") {
    platformVal.textContent = "Android";
  } else {
    platformVal.textContent = "Web Browser";
  }
}
