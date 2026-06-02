import { Platform, ViewStyle } from "react-native";

export function cardShadow(shadowColor: string, elevated = false): ViewStyle {
  const opacity = elevated ? 0.14 : 0.1;
  const radius = elevated ? 28 : 20;
  const height = elevated ? 10 : 6;

  if (Platform.OS === "web") {
    return {
      boxShadow: `0 ${height}px ${radius}px rgba(0, 0, 0, ${opacity})`,
    } as ViewStyle;
  }

  return {
    shadowColor,
    shadowOffset: { width: 0, height },
    shadowOpacity: opacity,
    shadowRadius: radius,
    elevation: elevated ? 6 : 3,
  };
}
