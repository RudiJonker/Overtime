import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import { dateKey } from './time';

export async function shareBackup(data) {
  const file = new File(Paths.cache, `OvertimeLog_backup_${dateKey()}.json`);
  if (file.exists) file.delete();
  file.create();
  await file.write(JSON.stringify(data, null, 1));
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Save your Overtime Log backup' });
}

/** Lets her pick a backup file. Returns the parsed data, or null if cancelled. */
export async function pickBackup() {
  const res = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true });
  if (res.canceled || !res.assets?.length) return null;
  const text = await new File(res.assets[0].uri).text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('That file could not be read as a backup.');
  }
}
