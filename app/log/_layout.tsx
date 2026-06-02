import { Stack } from "expo-router";
import { useThemeColors } from "@/components/useThemeColors";

export default function LogLayout() {
  const colors = useThemeColors();
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="day/[date]" options={{ title: "Daily log" }} />
      <Stack.Screen name="period-editor" options={{ title: "Period" }} />
    </Stack>
  );
}
