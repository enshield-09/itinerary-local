import { Platform, Alert } from 'react-native';

/**
 * Returns true when running on web.
 */
export const isWeb = () => Platform.OS === 'web';

/**
 * Cross-platform alert.
 * On web uses window.confirm for simple yes/no, or alert for info.
 * On native uses Alert.alert.
 *
 * @param {string} title
 * @param {string} message
 * @param {Array} buttons  - array of { text, onPress, style } – same as Alert.alert
 */
export const webAlert = (title, message, buttons = []) => {
  if (isWeb()) {
    const destructiveBtn = buttons.find(b => b.style === 'destructive');
    const cancelBtn = buttons.find(b => b.style === 'cancel');

    if (destructiveBtn && cancelBtn) {
      const confirmed = window.confirm(`${title}\n\n${message}`);
      if (confirmed && destructiveBtn.onPress) destructiveBtn.onPress();
    } else {
      window.alert(`${title}\n\n${message}`);
      const confirmBtn = buttons.find(b => b.style !== 'cancel');
      if (confirmBtn?.onPress) confirmBtn.onPress();
    }
  } else {
    Alert.alert(title, message, buttons);
  }
};

/**
 * Returns safe top padding (skips status-bar area on native, minimal on web).
 */
export const getTopPadding = () => (isWeb() ? 20 : 55);

/**
 * Returns max content width for web layouts (centered, capped at 1200px).
 */
export const WEB_MAX_WIDTH = 1200;
