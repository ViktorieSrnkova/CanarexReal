type ConsentStatus = "granted" | "denied";

interface Window {
  gtag?: (
    command: "consent",
    action: "default" | "update",
    params: {
      analytics_storage?: ConsentStatus;
      functionality_storage?: ConsentStatus;
      personalization_storage?: ConsentStatus;
      ad_storage?: ConsentStatus;
      ad_user_data?: ConsentStatus;
      ad_personalization?: ConsentStatus;
      security_storage?: ConsentStatus;
      wait_for_update?: number;
    },
  ) => void;
}
