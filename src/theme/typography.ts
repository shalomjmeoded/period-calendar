import { TextStyle } from "react-native";

export const typography = {
  display: { fontSize: 40, fontWeight: "700", lineHeight: 46, letterSpacing: -1 } satisfies TextStyle,
  hero: { fontSize: 48, fontWeight: "700", lineHeight: 52, letterSpacing: -1.5 } satisfies TextStyle,
  title: { fontSize: 28, fontWeight: "600", lineHeight: 34, letterSpacing: -0.3 } satisfies TextStyle,
  sectionTitle: { fontSize: 20, fontWeight: "600", lineHeight: 26 } satisfies TextStyle,
  heading: { fontSize: 22, fontWeight: "600", lineHeight: 28 } satisfies TextStyle,
  stat: { fontSize: 32, fontWeight: "600", lineHeight: 38, letterSpacing: -0.5 } satisfies TextStyle,
  body: { fontSize: 17, fontWeight: "400", lineHeight: 26 } satisfies TextStyle,
  bodyBold: { fontSize: 17, fontWeight: "600", lineHeight: 26 } satisfies TextStyle,
  caption: { fontSize: 15, fontWeight: "400", lineHeight: 22 } satisfies TextStyle,
  label: { fontSize: 13, fontWeight: "600", lineHeight: 18, letterSpacing: 0.8, textTransform: "uppercase" } satisfies TextStyle,
  micro: { fontSize: 12, fontWeight: "500", lineHeight: 16 } satisfies TextStyle,
};
