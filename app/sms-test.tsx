import { Button, PermissionsAndroid, Text, View } from "react-native";
import SmsAndroid from "react-native-get-sms-android";
import { looksLikeBankMessage } from "../services/smsFilter";
import { captureTransaction, CaptureResult } from "@/services/TransactionService";
import { syncBankSms } from "@/services/smsSync";
type Sms = {
    "_id": number,
    "thread_id": number,
    "address": string,
    "person": number,
    "date": number,
    "date_sent": number,
    "protocol": number,
    "read": number,
    "status": number,
    "type": number,
    "body": string,
    "service_center": string,
    "locked": number,
    "error_code": number,
    "sub_id": number,
    "seen": number,
    "deletable": number,
    "sim_slot": number,
    "hidden": number,
    "app_id": number,
    "msg_id": number,
    "reserved": number,
    "pri": number,
    "teleservice_id": number,
    "svc_cmd": number,
    "roam_pending": number,
    "spam_report": number,
    "secret_mode": number,
    "safe_message": number,
    "favorite": number
}


export default function SmsTestScreen() {
    const readSms = async () => {
    //     // 1. Ask for permission with PermissionsAndroid.request(...)
    //     const granted = await PermissionsAndroid.request(
    //         PermissionsAndroid.PERMISSIONS.READ_SMS,
    //         {
    //             title: "SMS Permission",
    //             message: "Expense Tracker needs access to SMS to detect bank transactions.",
    //             buttonPositive: "Allow",
    //             buttonNegative: "Deny",
    //         }
    //     );

    //     // 2. If it wasn't granted, console.log a message and return
    //     if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
    //         console.log("SMS permission denied");
    //         return;
    //     }

    //     console.log("SMS permission granted");
    //     // 3. Make the filter (const), then call SmsAndroid.list(...)
    //     const filter = {
    //         box: 'inbox',
    //         maxCount: 20

    //     };
    //     SmsAndroid.list(
    //         JSON.stringify(filter),
    //         (fail: string) => {
    //             console.log("Failed with the error: ", fail)
    //         },
    //         // 4. In the success callback: JSON.parse the list and console.log each message
    //         async (count: number, smsList: string) => {
    //             console.log('Count: ', count);
    //             // console.log('List: ', smsList);
    //             const arr: Sms[] = JSON.parse(smsList);

    //             const bankMessages = arr.filter((sms) => looksLikeBankMessage(sms.body));
    //             console.log("Total:", arr.length, "| Bank-like:", bankMessages.length);
    //             const results: (CaptureResult | null)[] = [];

    //             for (const sms of bankMessages) {
    //                 try {
    //                     const result = await captureTransaction({ message: sms.body });
    //                     results.push(result);
    //                 } catch (error) {
    //                     console.log("Capture Transaction Error:", error);
    //                     results.push(null);
    //                 }
    //             }

    //             // console.log(results);
    //         }
    //     )
        const results = await syncBankSms();
        console.log(results);

    };

    return (
        <View style={{ flex: 1, justifyContent: "center", padding: 24 }}>
            <Text>SMS reading test</Text>
            <Button title="Read last 5 SMS" onPress={readSms} />
        </View>
    );
}