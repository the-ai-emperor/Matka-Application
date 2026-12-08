import { siteConfig } from "@repo/config";
import logo from "@repo/config/logo.png";

const appName = siteConfig.shortName || siteConfig.name;
const productionUrl = siteConfig.apps.landingUrl;
const mainAppUrl = siteConfig.apps.mainUrl;
const apkDownloadUrl = siteConfig.links.apk;

export const landingSettings = {
  appName,
  shortCode: siteConfig.name,
  logoSrc: logo.src,
  description:
    `${appName} — India's #1 Most Trusted Satta Matka Platform. Check live Kalyan Matka & market results, historical Jodi & Panel charts, and download the official APK free.`,
  tagline: "India's Most Trusted Satta Matka Platform",
  longDescription:
    `${appName} is India's largest and most trusted online Satta Matka platform, trusted by over 10 million players across India. Explore live open and close results across top markets including Kalyan Matka, Mumbai Matka, Single Ank, Jodi, Single Pana, Double Pana, Triple Pana, Half Sangam, and Full Sangam with top market rates. Featuring instant live results, historical Jodi & Panel charts, dedicated customer support, and a 100% secure experience on web and Android.`,
  trustTagline: `India's #1 Most Trusted Online Satta Matka & ${appName} App`,

  productionUrl,
  privacyPolicyUrl: `${productionUrl}/privacy`,
  appUrl: mainAppUrl,
  apkDownloadUrl,
  apkFilename: `${appName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.apk`,

  seoKeywords: [
    ...siteConfig.keywords,
    `${appName} App`,
    `${appName} APK`,
    `${appName} Download`,
    `${appName} Matka`,
    "Matka Gaming",
    "Kalyan Matka",
    "Mumbai Matka",
    "Online Matka",
    "Matka Play Online",
    "Satta Matka Online",
    "Live Matka Results",
    "Matka Result Today",
    "Kalyan Result",
    "Matka Chart",
    "Kalyan Chart",
    "Single Ank",
    "Jodi",
    "Single Pana",
    "Double Pana",
    "Triple Pana",
    "Half Sangam",
    "Full Sangam",
    "Best Matka App India",
    "Trusted Matka App",
    "Matka App Download",
    "Matka Panel Chart",
  ],

  features: [
    {
      title: "100% Secure & Verified Platform",
      description:
        "256-bit SSL encryption protects all wallets, transactions, and account data with fully transparent live Satta Matka results.",
    },
    {
      title: "Live Instant Results",
      description:
        "Real-time Kalyan & Mumbai Matka market updates, live open/close result declarations, and verified historical panel charts.",
    },
    {
      title: "24/7 Dedicated Support",
      description:
        "Round-the-clock customer support available on verified support channels to assist players anytime.",
    },
    {
      title: "Mobile-First Android & Web App",
      description:
        `Ultra-fast web app across any browser plus the free official ${appName} Android APK for smooth access on mobile.`,
    },
    {
      title: "Superfast Payouts to Bank",
      description:
        "Fast UPI, IMPS, and NEFT withdrawals processed smoothly with zero hidden charges.",
    },
    {
      title: "Industry-Best Game Rates",
      description:
        "Transparent market rates across Single Digit, Jodi, Single Pana, Double Pana, Triple Pana, Half Sangam, and Full Sangam.",
    },
  ],

  howToPlay: [
    {
      number: "1",
      title: "Download APK or Open Web App",
      description:
        `Download the official ${appName} Android APK for free or open the web portal directly in your browser.`,
    },
    {
      number: "2",
      title: "Register & Explore Markets",
      description:
        "Create your account in seconds with your mobile number to view live market schedules and historical charts.",
    },
    {
      number: "3",
      title: "Track Results & Charts Live",
      description:
        `Follow Kalyan, Mumbai, Milan, and Rajdhani markets in real time and tap any chart icon on ${appName} to view Jodi & Panel charts.`,
    },
  ],

  faqs: [
    {
      question: `What is ${appName}?`,
      answer:
        `${appName} is India's trusted online Satta Matka platform for Kalyan Matka, Mumbai Matka, Single Ank, Jodi, Panna, Sangam live results, charts, and web play.`,
    },
    {
      question: `How do I download the ${appName} APK?`,
      answer:
        `You can download the official ${appName} Android APK directly using the Download APK button on this page for fast mobile access.`,
    },
    {
      question: `How do I view Jodi & Panel charts on ${appName}?`,
      answer:
        `Tap the chart icon on any live market card to open the interactive historical Jodi and Panel chart on ${appName}.`,
    },
    {
      question: `What Satta Matka markets are available on ${appName}?`,
      answer:
        `${appName} covers major Matka markets including Kalyan Matka, Mumbai Matka, Milan Day, Milan Night, Rajdhani Day, Rajdhani Night, and more with live open & close timings.`,
    },
    {
      question: `Can I access ${appName} online without installing an app?`,
      answer:
        `Yes. Click Play Online in the navigation bar to open the ${appName} web portal directly in any mobile or desktop browser.`,
    },
  ],

  trustStats: [
    { value: "10M+", label: "Registered Players" },
    { value: "500Cr+", label: "Total Payouts" },
    { value: "99.9%", label: "Uptime Reliability" },
    { value: "4.8", label: "Player Rating" },
  ],

  showApkDownload: true,

  schema: {
    ratingValue: "4.8",
    reviewCount: "124500",
    bestRating: "5",
    operatingSystem: "Android",
    applicationCategory: "GameApplication",
    price: "0",
    priceCurrency: "INR",
  },
} as const;
