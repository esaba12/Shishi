export const AnalyticsEvent = {
  // Auth
  WelcomeViewed: "welcome_viewed",
  SignupEmailSubmitted: "signup_email_submitted",
  LoginEmailSubmitted: "login_email_submitted",
  OtpVerified: "otp_verified",
  DemoPersonaSelected: "demo_persona_selected",
  // Onboarding
  OnboardingRoleSelected: "onboarding_role_selected",
  OnboardingProfileCompleted: "onboarding_profile_completed",
  OnboardingHostDetailsCompleted: "onboarding_host_details_completed",
  OnboardingSponsorDetailsCompleted: "onboarding_sponsor_details_completed",
  OnboardingCompleted: "onboarding_completed",
  OnboardingFailed: "onboarding_failed",
  // Discovery -> RSVP
  DiscoverViewed: "discover_viewed",
  DinnerViewed: "dinner_viewed",
  RsvpAttempted: "rsvp_attempted",
  RsvpCompleted: "rsvp_completed",
  CheckoutViewed: "checkout_viewed",
  CheckoutPaymentAttempted: "checkout_payment_attempted",
  CheckoutPaymentCompleted: "checkout_payment_completed",
  CheckoutPaymentFailed: "checkout_payment_failed",
  // Sponsor donor-feed -> donate
  DonorFeedViewed: "donor_feed_viewed",
  DonorFeedUpsellViewed: "donor_feed_upsell_viewed",
  DonateViewed: "donate_viewed",
  DonateAttempted: "donate_attempted",
  DonateCompleted: "donate_completed",
  DonateFailed: "donate_failed",
  // Messaging
  ConversationOpened: "conversation_opened",
  MessageSent: "message_sent",
} as const;
