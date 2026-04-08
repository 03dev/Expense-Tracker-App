import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { Colors } from "../../constants/Colors";

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const Card = ({ children, style }: CardProps) => (
  <View style={[styles.card, style]}>{children}</View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.whiteCard,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.muted,
  },
});
