import { useEffect } from "react";
import { AppState, Platform } from "react-native";
import { useAuth } from "@/hooks/AuthContext";
import { requestSmsPermission, syncBankSms } from "@/services/smsSync";
import {
  hasAskedPermission,
  markSmsPermissionAsked,
} from "@/services/smsSyncStorage";

export function useSmsSync() {
  const { isAuthenticated, user } = useAuth();
  const userId = user?.id;

  useEffect(() => {
    if (Platform.OS !== "android" || !isAuthenticated || !userId) return;

    const run = async () => {
        console.log("SMS sync run");
      try {
        // Ask for the permission only the very first time
        if (!(await hasAskedPermission(userId))) {
          // Set the flag BEFORE asking: the dialog makes the app go
          // inactive -> active, which would trigger run() again.
          await markSmsPermissionAsked(userId);
          await requestSmsPermission();
        }
        await syncBankSms(userId);
      } catch (error) {
        console.log(
          "SMS sync failed:",
          error instanceof Error ? error.message : "unknown error",
        );
      }
    };

    run(); // on login and on app start

    const subscription = AppState.addEventListener("change", (next) => {
      if (next === "active") run(); // when the app returns to the foreground
    });

    return () => subscription.remove();
  }, [isAuthenticated, userId]);
}