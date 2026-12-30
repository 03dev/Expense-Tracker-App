import { PermissionsAndroid, Platform } from "react-native";
import SmsAndroid from "react-native-get-sms-android";
import { looksLikeBankMessage } from "./smsFilter";
import { captureTransaction, CaptureResult } from "./TransactionService";
import { getLastSmsSync, saveLastSmsSync } from "./smsSyncStorage";
import { isAxiosError } from "axios";

type Sms = {
    _id: number;
    address: string;
    body: string;
    date: number;
};

const FIRST_RUN_LOOKBACK_MS = 2 * 24 * 60 * 60 * 1000;
let isSyncing = false;

async function hasSmsPermission(): Promise<boolean> {
    if( Platform.OS !== "android" ){
        return false
    }

    return PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_SMS);
}

export async function requestSmsPermission() {
    const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_SMS,
        {
            title: "Sms Permission",
            message: "Expense Tracker needs access to SMS to detect Bank Transactions",
            buttonPositive: "Allow",
            buttonNegative: "Deny"
        }
    );
    return granted;
}

function readInbox(minDate: number, maxCount: number): Promise<Sms[]> {
  return new Promise((resolve, reject) => {
    const filter = {
        box: 'inbox',
        minDate,
        maxCount
    };
    SmsAndroid.list(
        JSON.stringify(filter),
        (fail: string) => {
            reject(new Error(fail));
        },
        (_count: number, smsList: string) => {
            try {
                resolve(JSON.parse(smsList));
            } catch (e) {
                reject(e);
            }
        },
    );
  });
};
// still need improvement as what if the error is 404, 408, etc
export async function syncBankSms(userId: string): Promise<CaptureResult[]> {
  // Another sync is already running, so don't start a second one
  if (isSyncing) return [];
  isSyncing = true;

  try {
    // Only check the permission here. Asking for it happens elsewhere, once.
    if (!(await hasSmsPermission())) return [];

    const lastSync = await getLastSmsSync(userId);
    const since = lastSync ?? Date.now() - FIRST_RUN_LOOKBACK_MS;
    const inbox = await readInbox(since + 1, 500);
    const bankMessages = inbox.filter((sms) => looksLikeBankMessage(sms.body));

    const results: CaptureResult[] = [];
    let allSuccessful = true;

    for (const sms of bankMessages) {
      try {
        results.push(await captureTransaction({ message: sms.body }));
      } catch (error) {
        const status = isAxiosError(error) ? error.response?.status : undefined;

        // Permanent client errors: skip this message.
        const isPermanentError = status !== undefined && status >= 400 && status < 500 && status !== 401 && status !== 429;

        if (isPermanentError) {
          console.log(`Skipping permanently rejected SMS. HTTP ${status}`);
          continue;
        }

        // Network errors, timeouts, 401, 429 and 5xx:
        // Keep the checkpoint unmoved so these can retried
        allSuccessful = false;

        console.log("SMS capture failed: ", error instanceof Error ? error.message : "unknown error",);
      }
    }

    if (allSuccessful && inbox.length > 0) {
      const latestSmsDate = Math.max(...inbox.map((sms) => sms.date));
      await saveLastSmsSync(userId, latestSmsDate);
    }

    return results;
  } finally {
    isSyncing = false; // runs on success, on early return, and on a thrown error
  }
}