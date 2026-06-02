export const DISCLAIMERS = {
  notMedicalAdvice: "This app does not provide medical advice.",
  predictionsEstimate: "Predictions are estimates and may be inaccurate.",
  notContraception: "Do not use this app as contraception.",
  fertilityEstimate:
    "Ovulation and fertile-window dates are estimates only—not guarantees. Timing varies person to person.",
  privacyOnDevice:
    "Your cycle data stays on this device. We do not upload, read, sell, or share your health data.",
  teenIrregular:
    "In the first years after periods begin, cycles are often irregular. That can be normal—track patterns and talk with a trusted adult or clinician if you are worried.",
  perimenopauseIrregular:
    "Perimenopause can bring irregular, lighter, heavier, shorter, or longer cycles. Hot flashes, night sweats, sleep changes, and mood changes are common. Estimates may be less reliable.",
  seekCare:
    "Talk to a clinician for severe pain, very heavy bleeding, unexpected bleeding, or major cycle changes.",
  bleedingAfter12Months:
    "Bleeding after 12 months without a period should be discussed with a clinician promptly.",
} as const;

export type DisclaimerKey = keyof typeof DISCLAIMERS;

/** Short bundle for prediction surfaces (Today, calendar, insights). */
export const PREDICTION_SAFETY_BRIEF = [
  DISCLAIMERS.predictionsEstimate,
  DISCLAIMERS.notContraception,
  DISCLAIMERS.notMedicalAdvice,
].join(" ");
