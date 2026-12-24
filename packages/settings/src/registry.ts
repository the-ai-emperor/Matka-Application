import { createEmptyLiveUsersSchedule } from "./live-users";
import { DEFAULT_WITHDRAWAL_TIME_WINDOW } from "./withdrawal-time";
import type {
  AnnouncementBannerData,
  SettingCategory,
  SettingValueType,
} from "./types";

export interface PreconfiguredSettingDefinition<T = string | number | boolean> {
  slug: string;
  label: string;
  description: string;
  useCase: string;
  defaultValue: T;
  valueType: SettingValueType;
  category: SettingCategory;
  isPublic: boolean;
}

export const PRECONFIGURED_SETTINGS: readonly PreconfiguredSettingDefinition[] =
  [
    // Finance
    {
      slug: "min_deposit_rupees",
      label: "Minimum Deposit Amount",
      description:
        "Minimum amount in rupees a user can deposit per transaction.",
      useCase:
        "Sets the lowest amount a player can add to their wallet in one deposit.",
      defaultValue: 500,
      valueType: "number",
      category: "finance",
      isPublic: true,
    },
    {
      slug: "max_deposit_rupees",
      label: "Maximum Deposit Amount",
      description: "Maximum amount in rupees allowed per single deposit.",
      useCase:
        "Sets the highest amount a player can add to their wallet in a single deposit.",
      defaultValue: 100000,
      valueType: "number",
      category: "finance",
      isPublic: true,
    },
    {
      slug: "min_withdrawal_rupees",
      label: "Minimum Withdrawal Amount",
      description:
        "Minimum balance in rupees required to request a withdrawal.",
      useCase:
        "Prevents players from requesting a payout smaller than this amount.",
      defaultValue: 1000,
      valueType: "number",
      category: "finance",
      isPublic: true,
    },
    {
      slug: "withdrawal_enabled",
      label: "Withdrawal Enabled",
      description:
        "Controls whether players can submit withdrawal requests across the website.",
      useCase:
        "Turn this OFF to pause all player withdrawals site-wide while keeping deposits and betting active.",
      defaultValue: true,
      valueType: "boolean",
      category: "finance",
      isPublic: true,
    },
    {
      slug: "withdrawal_time_window",
      label: "Withdrawal Time Window",
      description: "Daily time period when players can request withdrawals.",
      useCase:
        "Set the start and end time during which players can raise withdrawal requests.",
      defaultValue: JSON.stringify(DEFAULT_WITHDRAWAL_TIME_WINDOW),
      valueType: "json",
      category: "finance",
      isPublic: true,
    },
    {
      slug: "automatic_deposit_enabled",
      label: "Automatic Deposit Enabled",
      description:
        "Controls whether players can initiate instant UPI deposits through the MXPay gateway.",
      useCase:
        "Turn this OFF to disable Instant UPI gateway deposits while keeping manual deposits active.",
      defaultValue: true,
      valueType: "boolean",
      category: "finance",
      isPublic: true,
    },
    {
      slug: "manual_deposit_enabled",
      label: "Manual Deposit Enabled",
      description:
        "Controls whether players can submit manual UPI QR deposit requests across the website.",
      useCase:
        "Turn this OFF to disable Manual UPI QR deposits while keeping automatic gateway deposits active.",
      defaultValue: true,
      valueType: "boolean",
      category: "finance",
      isPublic: true,
    },
    {
      slug: "max_daily_withdrawal_rupees",
      label: "Maximum Daily Withdrawal",
      description:
        "Maximum total rupees a user can withdraw within a 24-hour period.",
      useCase: "Caps the total money a player can withdraw in a single day.",
      defaultValue: 50000,
      valueType: "number",
      category: "finance",
      isPublic: true,
    },
    {
      slug: "low_balance_threshold_rupees",
      label: "Low Balance Threshold",
      description:
        "Balance threshold in rupees below which the user wallet indicator shows a red low-balance alert.",
      useCase:
        "Highlights the balance pill and deposit button in red when the player's balance drops below this amount.",
      defaultValue: 100,
      valueType: "number",
      category: "finance",
      isPublic: true,
    },
    {
      slug: "deposit_upi_id",
      label: "Manual Deposit UPI ID",
      description:
        "Primary UPI VPA ID (e.g. name@upi) used for receiving manual player deposits and generating payment QR codes.",
      useCase:
        "The UPI ID where players send deposit payments and that appears on the payment QR code.",
      defaultValue: "",
      valueType: "string",
      category: "finance",
      isPublic: true,
    },
    {
      slug: "deposit_upi_name",
      label: "Manual Deposit Payee Name",
      description:
        "Business or merchant name encoded into the manual deposit UPI QR code and payment links.",
      useCase:
        "The receiver name players see in their UPI app when paying a deposit.",
      defaultValue: "",
      valueType: "string",
      category: "finance",
      isPublic: true,
    },
    // Support
    {
      slug: "whatsapp_number",
      label: "WhatsApp Support Number",
      description: "Official customer helpline number on WhatsApp.",
      useCase:
        "Shown as your official WhatsApp helpline number on the app's support page.",
      defaultValue: "",
      valueType: "string",
      category: "support",
      isPublic: true,
    },
    {
      slug: "whatsapp_link",
      label: "WhatsApp Direct Chat Link",
      description: "Direct wa.me URL for one-click chat initiation.",
      useCase:
        "Opens a direct WhatsApp support chat when a player taps the WhatsApp button.",
      defaultValue: "",
      valueType: "string",
      category: "support",
      isPublic: true,
    },
    {
      slug: "whatsapp_community",
      label: "WhatsApp Community",
      description:
        "Official WhatsApp Community invite link (e.g. https://chat.whatsapp.com/...) for players to join.",
      useCase:
        "Lets players join your official WhatsApp group or community from the app.",
      defaultValue: "",
      valueType: "string",
      category: "support",
      isPublic: true,
    },
    {
      slug: "telegram_link",
      label: "Telegram Support Channel",
      description: "Official Telegram channel or group link.",
      useCase:
        "Sends players to your official Telegram channel when they tap Telegram support.",
      defaultValue: "",
      valueType: "string",
      category: "support",
      isPublic: true,
    },
    {
      slug: "instagram_link",
      label: "Instagram Profile Link",
      description: "Official Instagram page or profile URL.",
      useCase:
        "Opens your official Instagram page from the app's support and social links.",
      defaultValue: "",
      valueType: "string",
      category: "support",
      isPublic: true,
    },
    {
      slug: "youtube_link",
      label: "YouTube Channel Link",
      description: "Official YouTube channel or video link.",
      useCase:
        "Opens your official YouTube channel from the app's support and social links.",
      defaultValue: "",
      valueType: "string",
      category: "support",
      isPublic: true,
    },
    {
      slug: "support_phone",
      label: "Direct Helpline Phone",
      description: "Direct telephone number for customer voice calls.",
      useCase:
        "Lets players call your support team directly from the app's contact section.",
      defaultValue: "",
      valueType: "string",
      category: "support",
      isPublic: true,
    },
    {
      slug: "support_email",
      label: "Official Support Email",
      description: "Primary customer inquiries and verification email address.",
      useCase:
        "Shown on the support page for players who want to email your team.",
      defaultValue: "",
      valueType: "string",
      category: "support",
      isPublic: true,
    },
    {
      slug: "support_working_hours",
      label: "Support Operating Hours",
      description: "Display hours for live customer assistance.",
      useCase:
        "Tells players what hours your customer support team is available to reply.",
      defaultValue: "24/7 Live Support",
      valueType: "string",
      category: "support",
      isPublic: true,
    },
    // Betting
    {
      slug: "min_bid_rupees",
      label: "Minimum Bid Amount",
      description: "Minimum bet amount in rupees required on any single slip.",
      useCase:
        "Stops players from placing a bet smaller than this amount on any game.",
      defaultValue: 10,
      valueType: "number",
      category: "betting",
      isPublic: true,
    },
    {
      slug: "default_bid_rupees",
      label: "Default Prefilled Stake",
      description:
        "Initial stake amount in rupees preselected on bidding chips.",
      useCase:
        "Automatically fills in this starting bet amount so players can bet faster.",
      defaultValue: 10,
      valueType: "number",
      category: "betting",
      isPublic: true,
    },
    // General
    {
      slug: "admin_user_data_scope",
      label: "Admin Analytics & Data Scope",
      description:
        "Controls whether admin dashboard stats, profit/loss, transactions, bids, referrals, and bonus reports show Real Users, Demo Users, or Both.",
      useCase:
        "Keep this set to Real Users so dummy/test demo accounts do not skew real profit, loss, turnover, or activity reports.",
      defaultValue: "user",
      valueType: "string",
      category: "general",
      isPublic: false,
    },
    {
      slug: "maintenance_mode",
      label: "App Maintenance Mode",
      description:
        "When enabled, temporarily restricts betting actions with an alert.",
      useCase:
        "Turn this ON to pause all betting while you update or fix the app.",
      defaultValue: false,
      valueType: "boolean",
      category: "general",
      isPublic: true,
    },
    {
      slug: "announcement_banner",
      label: "Global Announcement Banner",
      description:
        "Configurable promotion banner with title, description, and action link.",
      useCase:
        "Shows a highlight banner on the player home screen for offers, alerts, or news.",
      defaultValue: JSON.stringify({
        title: "",
        description: "",
        action_link: "",
        action_label: "Explore Now",
        is_active: true,
      }),
      valueType: "json",
      category: "general",
      isPublic: true,
    },
    // Live Users
    {
      slug: "live_online_players_count",
      label: "Default Live Players Count",
      description:
        "Fallback base number of live online players when no active day/time schedule slot matches.",
      useCase:
        "Used as the default live player baseline outside scheduled time intervals.",
      defaultValue: 1000,
      valueType: "number",
      category: "live_users",
      isPublic: true,
    },
    {
      slug: "live_online_players_variance",
      label: "Live Players Fluctuation Range (±)",
      description:
        "Default allowed deviation above and below the active count (e.g. 50 oscillates ±50 around the active target).",
      useCase:
        "Makes the online player counter fluctuate organically around the target baseline.",
      defaultValue: 50,
      valueType: "number",
      category: "live_users",
      isPublic: true,
    },
    {
      slug: "live_users_schedule",
      label: "Day-Wise Time Interval Schedule",
      description:
        "Day-wise 30-minute to full-day traffic slots with smooth 2-minute transitions between target counts.",
      useCase:
        "Configure expected live player counts for different hours and days of the week.",
      defaultValue: JSON.stringify(createEmptyLiveUsersSchedule()),
      valueType: "json",
      category: "live_users",
      isPublic: false,
    },
    // Notifications
    {
      slug: "notify_send_market_results",
      label: "Send Market Result Notifications",
      description:
        "Send market result push notifications when open or full results are declared.",
      useCase:
        "Turn this OFF to stop broadcasting declared market results.",
      defaultValue: true,
      valueType: "boolean",
      category: "notifications",
      isPublic: true,
    },
    {
      slug: "notify_send_bet_wins",
      label: "Bet Win Notifications",
      description:
        "Send combined winning notifications to users when their bets win.",
      useCase:
        "Turn this OFF to stop sending individual bet win alerts.",
      defaultValue: true,
      valueType: "boolean",
      category: "notifications",
      isPublic: true,
    },
    {
      slug: "notify_send_custom",
      label: "Custom Notification",
      description:
        "Allow sending manual custom broadcast notifications from admin settings.",
      useCase:
        "When enabled, shows the Send Custom Notification button.",
      defaultValue: true,
      valueType: "boolean",
      category: "notifications",
      isPublic: true,
    },
  ] as const;

export const DEFAULT_ANNOUNCEMENT_BANNER: AnnouncementBannerData = {
  title: "",
  description: "",
  action_link: "",
  action_label: "Explore Now",
  is_active: true,
};

export type PreconfiguredSlug = (typeof PRECONFIGURED_SETTINGS)[number]["slug"];

export const PRECONFIGURED_SETTINGS_MAP = new Map<
  string,
  PreconfiguredSettingDefinition
>(PRECONFIGURED_SETTINGS.map((item) => [item.slug, item]));

export function getPreconfiguredSetting(
  slug: string,
): PreconfiguredSettingDefinition | undefined {
  return PRECONFIGURED_SETTINGS_MAP.get(slug);
}
