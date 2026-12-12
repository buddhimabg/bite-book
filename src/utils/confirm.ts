import { Alert } from 'react-native';

interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}

/** Native confirmation dialog with Cancel and a destructive confirm button. */
export const confirmAction = ({
  title,
  message,
  confirmLabel,
  onConfirm,
}: ConfirmOptions) =>
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
