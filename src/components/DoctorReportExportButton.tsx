import React, { useState } from "react";
import { Alert } from "react-native";
import { PrimaryButton } from "./PrimaryButton";
import { DoctorReportExportSheet } from "./DoctorReportExportSheet";
import { isProFeatureUnlocked, useProStore } from "@/stores/pro-store";

type Props = {
  label?: string;
};

export function DoctorReportExportButton({ label = "Export PDF for clinician" }: Props) {
  const isPro = useProStore((s) => s.isProPreviewEnabled);
  const [sheetOpen, setSheetOpen] = useState(false);

  const onPress = () => {
    if (!isProFeatureUnlocked(isPro)) {
      Alert.alert(
        "Pro preview required",
        "Enable Pro preview on the Pro screen to export a PDF clinician summary.",
      );
      return;
    }
    setSheetOpen(true);
  };

  return (
    <>
      <PrimaryButton
        label={label}
        onPress={onPress}
        accessibilityLabel={label}
      />
      <DoctorReportExportSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} />
    </>
  );
}
