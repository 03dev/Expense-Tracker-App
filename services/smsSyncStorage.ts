import AsyncStorage from "@react-native-async-storage/async-storage";

function getPermissionKey(userId: string): string {
  return `smsPermissionAsked:${userId}`;
}

export async function hasAskedPermission(
  userId: string,
): Promise<boolean> {
  const value = await AsyncStorage.getItem(getPermissionKey(userId));
  return value === "true";
}

export async function markSmsPermissionAsked(userId: string): Promise<void> {
    await AsyncStorage.setItem(getPermissionKey(userId), "true");
}

function getSyncKey(userId: string): string {
  return `lastSmsSync:${userId}`;
}

export async function getLastSmsSync(userId: string): Promise<number | null> {
  const value = await AsyncStorage.getItem(getSyncKey(userId));

  if (value === null) return null;

  const timestamp = Number(value);
  return Number.isFinite(timestamp) ? timestamp : null;
}

export async function saveLastSmsSync(
  userId: string,
  timestamp: number,
): Promise<void> {
  await AsyncStorage.setItem(getSyncKey(userId), String(timestamp));
}
