import { Text, View } from "react-native";
import { Colors } from "../../constants/Colors";

export default function SettingsScreen() {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: Colors.background,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text style={{ color: "white", fontSize: 24 }}>User Settings</Text>
    </View>
  );
}
