import { createContext, useContext, useState, ReactNode } from "react";

export type Language = "en" | "hi" | "te";

export interface Translations {
  // Common
  appName: string;
  loading: string;
  save: string;
  cancel: string;
  confirm: string;
  close: string;
  back: string;
  next: string;
  submit: string;
  download: string;
  logout: string;
  settings: string;
  profile: string;
  language: string;

  // Auth - Login
  welcomeBack: string;
  signInToAccount: string;
  emailAddress: string;
  password: string;
  forgotPassword: string;
  signIn: string;
  signingIn: string;
  continueWithGoogle: string;
  orSignInWithEmail: string;
  newHospital: string;
  registerHere: string;
  backToHome: string;
  secureConnection: string;

  // Auth - Register
  hospitalRegistration: string;
  createHospitalAccount: string;
  hospitalInformation: string;
  hospitalName: string;
  registrationId: string;
  hospitalAddress: string;
  administratorDetails: string;
  fullName: string;
  phone: string;
  phoneOptional: string;
  yourRole: string;
  hospitalAdmin: string;
  medicalStaff: string;
  setPassword: string;
  confirmPassword: string;
  passwordsDoNotMatch: string;
  passwordsMatch: string;
  minChars: string;
  creatingAccount: string;
  registerWithGoogle: string;
  orRegisterWithEmail: string;
  alreadyHaveAccount: string;
  signInHere: string;
  googleAccountConnected: string;
  completeRegistration: string;
  completingRegistration: string;
  useDifferentAccount: string;
  yourDetails: string;

  // Dashboard
  monitoringDashboard: string;
  liveMonitoringActive: string;
  filters: string;
  refresh: string;
  addReading: string;
  notifications: string;
  history: string;
  resetData: string;
  totalCylinders: string;
  activeStatus: string;
  maintenance: string;
  unreadAlerts: string;
  cylinderStatus: string;
  realtimeMonitoring: string;
  allWards: string;
  pressure: string;
  eta: string;
  status: string;
  location: string;
  active: string;
  inactive: string;
  noAlerts: string;
  welcomeToO2Monitor: string;
  addFirstReading: string;
  exploreFeatures: string;
  // Dashboard extra
  normal: string;
  needsAttention: string;
  allGood: string;
  criticalAlertsExcl: string;
  liveTracking: string;
  smartAlerts: string;
  fullAudit: string;
  liveTrackingDesc: string;
  smartAlertsDesc: string;
  fullAuditDesc: string;
  criticalOxygenAlertPanel: string;
  immediateAttentionRequired: string;
  criticalCylindersLabel: string;
  lowCylindersLabel: string;
  maintenanceLabel: string;
  hospitalMapView: string;
  visualLayoutDesc: string;
  refillRequired: string;
  priorityRecommendations: string;
  highPriority: string;
  mediumPriority: string;
  noRefillsRequired: string;
  currentUsageTrend: string;
  sevenDayAverage: string;
  criticalActionBoard: string;
  criticalCylinderList: string;
  depletionPrediction: string;
  activeAlertsLabel: string;
  noCritical: string;
  noImminentDepletion: string;
  noActiveAlerts: string;
  noCylindersFound: string;
  viewHistory: string;
  notificationHistory: string;
  replacementHistoryAuditLog: string;
  successfulSwap: string;
  replacedAtLabel: string;
  staffLabel: string;
  oldReadingLabel: string;
  noHistoricalData: string;
  allActivitiesAppearHere: string;
  noNotificationsYet: string;
  totalNotificationsLabel: string;
  welcomeDesc: string;
  idLabel: string;
  activeStat: string;

  // Settings
  settingsTitle: string;
  accountSettings: string;
  personalInfo: string;
  hospitalInfo: string;
  registrationDate: string;
  activityHistory: string;
  downloadData: string;
  downloadDataDesc: string;
  downloadAsPDF: string;
  name: string;
  email: string;
  role: string;
  hospitalId: string;
  address: string;
  changePassword: string;
  currentPassword: string;
  newPassword: string;
  cylinderReplacements: string;
  alertsReceived: string;
  readingsLogged: string;
  noHistoryYet: string;
  saveChanges: string;
  changeSaved: string;

  // Navbar
  confirmLogout: string;
  confirmLogoutDesc: string;
  stayLoggedIn: string;
  yesLogout: string;
  loggingOut: string;
}

const en: Translations = {
  appName: "O2Monitor",
  loading: "Loading...",
  save: "Save",
  cancel: "Cancel",
  confirm: "Confirm",
  close: "Close",
  back: "Back",
  next: "Next",
  submit: "Submit",
  download: "Download",
  logout: "Logout",
  settings: "Settings",
  profile: "Profile",
  language: "Language",

  welcomeBack: "Welcome Back",
  signInToAccount: "Sign in to your hospital account",
  emailAddress: "Email Address",
  password: "Password",
  forgotPassword: "Forgot Password?",
  signIn: "Sign In",
  signingIn: "Signing in...",
  continueWithGoogle: "Continue with Google",
  orSignInWithEmail: "Or sign in with email",
  newHospital: "New Hospital?",
  registerHere: "Register here",
  backToHome: "← Back to Home",
  secureConnection: "Secure, encrypted connection",

  hospitalRegistration: "Hospital Registration",
  createHospitalAccount: "Create your hospital account to get started",
  hospitalInformation: "Hospital Information",
  hospitalName: "Hospital Name",
  registrationId: "Registration ID",
  hospitalAddress: "Hospital Address",
  administratorDetails: "Administrator Details",
  fullName: "Full Name",
  phone: "Phone",
  phoneOptional: "Phone (Optional)",
  yourRole: "Your Role",
  hospitalAdmin: "Hospital Administrator",
  medicalStaff: "Medical Staff",
  setPassword: "Set Password",
  confirmPassword: "Confirm Password",
  passwordsDoNotMatch: "Passwords do not match",
  passwordsMatch: "Passwords match",
  minChars: "Min. 8 characters",
  creatingAccount: "Creating Account...",
  registerWithGoogle: "Register with Google",
  orRegisterWithEmail: "Or register with email",
  alreadyHaveAccount: "Already have an account?",
  signInHere: "Sign in",
  googleAccountConnected: "Google account connected",
  completeRegistration: "Complete Registration",
  completingRegistration: "Completing Registration...",
  useDifferentAccount: "← Use a different account",
  yourDetails: "Your Details",

  monitoringDashboard: "Monitoring Dashboard",
  liveMonitoringActive: "Live monitoring active * Last updated: Just now",
  filters: "Filters",
  refresh: "Refresh",
  addReading: "Add Reading",
  notifications: "Notifications",
  history: "History",
  resetData: "Reset Data",
  totalCylinders: "Total Cylinders",
  activeStatus: "Active Status",
  maintenance: "Maintenance",
  unreadAlerts: "Unread Alerts",
  cylinderStatus: "Cylinder Status",
  realtimeMonitoring: "Real-time monitoring of all cylinders",
  allWards: "All Wards",
  pressure: "Pressure",
  eta: "ETA",
  status: "Status",
  location: "Location",
  active: "Active",
  inactive: "Inactive",
  noAlerts: "No alerts at the moment",
  welcomeToO2Monitor: "Welcome to O2 Monitor",
  addFirstReading: "Add First Reading",
  exploreFeatures: "Explore Features",
  normal: "Normal",
  needsAttention: "Needs attention",
  allGood: "All good",
  criticalAlertsExcl: "Critical alerts!",
  liveTracking: "Live Tracking",
  smartAlerts: "Smart Alerts",
  fullAudit: "Full Audit",
  liveTrackingDesc: "Monitor PSI and O2 levels in real-time.",
  smartAlertsDesc: "Get notified before cylinders run out.",
  fullAuditDesc: "Complete history of refills and usage.",
  criticalOxygenAlertPanel: "Critical Oxygen Alert Panel",
  immediateAttentionRequired: "Immediate attention required for flagged cylinders",
  criticalCylindersLabel: "CRITICAL CYLINDERS",
  lowCylindersLabel: "LOW CYLINDERS",
  maintenanceLabel: "MAINTENANCE",
  hospitalMapView: "Hospital Map View",
  visualLayoutDesc: "Visual layout of active cylinders by department",
  refillRequired: "Refill Required",
  priorityRecommendations: "Priority recommendations",
  highPriority: "High Priority",
  mediumPriority: "Medium Priority",
  noRefillsRequired: "No refills required",
  currentUsageTrend: "Current Usage Trend",
  sevenDayAverage: "7-day oxygen level average",
  criticalActionBoard: "Critical Action Board",
  criticalCylinderList: "Critical Cylinder List",
  depletionPrediction: "Depletion Prediction",
  activeAlertsLabel: "Active Alerts",
  noCritical: "None critical",
  noImminentDepletion: "No imminent depletion",
  noActiveAlerts: "No active alerts",
  noCylindersFound: "No cylinders found",
  viewHistory: "View History",
  notificationHistory: "Notification History",
  replacementHistoryAuditLog: "Replacement History Audit Log",
  successfulSwap: "Successful Swap",
  replacedAtLabel: "Replaced At",
  staffLabel: "Staff",
  oldReadingLabel: "Old Reading",
  noHistoricalData: "No historical data available",
  allActivitiesAppearHere: "All cylinder activities and alerts will appear here in chronological order.",
  noNotificationsYet: "No notifications yet",
  totalNotificationsLabel: "total notifications",
  welcomeDesc: "Your hospital dashboard is ready. Add your first cylinder reading to start live monitoring and analytics.",
  idLabel: "ID",
  activeStat: "active",

  settingsTitle: "Account Settings",
  accountSettings: "Manage your profile, hospital info and data",
  personalInfo: "Personal Information",
  hospitalInfo: "Hospital Information",
  registrationDate: "Date of Registration",
  activityHistory: "Activity History",
  downloadData: "Download Your Data",
  downloadDataDesc: "Export all your hospital data, cylinder readings and alert history as a PDF report.",
  downloadAsPDF: "Download as PDF",
  name: "Name",
  email: "Email",
  role: "Role",
  hospitalId: "Hospital ID",
  address: "Address",
  changePassword: "Change Password",
  currentPassword: "Current Password",
  newPassword: "New Password",
  cylinderReplacements: "Cylinder Replacements",
  alertsReceived: "Alerts Received",
  readingsLogged: "Readings Logged",
  noHistoryYet: "No activity recorded yet",
  saveChanges: "Save Changes",
  changeSaved: "Changes saved successfully",

  confirmLogout: "Confirm Logout",
  confirmLogoutDesc: "Are you sure you want to log out of your account?",
  stayLoggedIn: "No, stay logged in",
  yesLogout: "Yes, logout",
  loggingOut: "Logging out...",
};

const hi: Translations = {
  appName: "O2Monitor",
  loading: "लोड हो रहा है...",
  save: "सहेजें",
  cancel: "रद्द करें",
  confirm: "पुष्टि करें",
  close: "बंद करें",
  back: "वापस",
  next: "अगला",
  submit: "सबमिट करें",
  download: "डाउनलोड",
  logout: "लॉग आउट",
  settings: "सेटिंग्स",
  profile: "प्रोफ़ाइल",
  language: "भाषा",

  welcomeBack: "वापस स्वागत है",
  signInToAccount: "अपने अस्पताल खाते में साइन इन करें",
  emailAddress: "ईमेल पता",
  password: "पासवर्ड",
  forgotPassword: "पासवर्ड भूल गए?",
  signIn: "साइन इन करें",
  signingIn: "साइन इन हो रहा है...",
  continueWithGoogle: "Google से जारी रखें",
  orSignInWithEmail: "या ईमेल से साइन इन करें",
  newHospital: "नया अस्पताल?",
  registerHere: "यहाँ रजिस्टर करें",
  backToHome: "← होम पर वापस जाएं",
  secureConnection: "सुरक्षित, एन्क्रिप्टेड कनेक्शन",

  hospitalRegistration: "अस्पताल पंजीकरण",
  createHospitalAccount: "शुरू करने के लिए अपना अस्पताल खाता बनाएं",
  hospitalInformation: "अस्पताल की जानकारी",
  hospitalName: "अस्पताल का नाम",
  registrationId: "पंजीकरण आईडी",
  hospitalAddress: "अस्पताल का पता",
  administratorDetails: "प्रशासक विवरण",
  fullName: "पूरा नाम",
  phone: "फ़ोन",
  phoneOptional: "फ़ोन (वैकल्पिक)",
  yourRole: "आपकी भूमिका",
  hospitalAdmin: "अस्पताल प्रशासक",
  medicalStaff: "चिकित्सा कर्मचारी",
  setPassword: "पासवर्ड सेट करें",
  confirmPassword: "पासवर्ड की पुष्टि करें",
  passwordsDoNotMatch: "पासवर्ड मेल नहीं खाते",
  passwordsMatch: "पासवर्ड मेल खाते हैं",
  minChars: "न्यूनतम 8 अक्षर",
  creatingAccount: "खाता बनाया जा रहा है...",
  registerWithGoogle: "Google से रजिस्टर करें",
  orRegisterWithEmail: "या ईमेल से रजिस्टर करें",
  alreadyHaveAccount: "पहले से खाता है?",
  signInHere: "साइन इन करें",
  googleAccountConnected: "Google खाता जुड़ा हुआ है",
  completeRegistration: "पंजीकरण पूरा करें",
  completingRegistration: "पंजीकरण पूरा हो रहा है...",
  useDifferentAccount: "← दूसरा खाता उपयोग करें",
  yourDetails: "आपका विवरण",

  monitoringDashboard: "निगरानी डैशबोर्ड",
  liveMonitoringActive: "लाइव निगरानी सक्रिय * अंतिम अपडेट: अभी",
  filters: "फ़िल्टर",
  refresh: "रीफ्रेश",
  addReading: "रीडिंग जोड़ें",
  notifications: "सूचनाएं",
  history: "इतिहास",
  resetData: "डेटा रीसेट करें",
  totalCylinders: "कुल सिलेंडर",
  activeStatus: "सक्रिय स्थिति",
  maintenance: "रखरखाव",
  unreadAlerts: "अपठित अलर्ट",
  cylinderStatus: "सिलेंडर स्थिति",
  realtimeMonitoring: "सभी सिलेंडरों की रियल-टाइम निगरानी",
  allWards: "सभी वार्ड",
  pressure: "दबाव",
  eta: "समय शेष",
  status: "स्थिति",
  location: "स्थान",
  active: "सक्रिय",
  inactive: "निष्क्रिय",
  noAlerts: "अभी कोई अलर्ट नहीं",
  welcomeToO2Monitor: "O2 Monitor में आपका स्वागत है",
  addFirstReading: "पहली रीडिंग जोड़ें",
  exploreFeatures: "सुविधाएं देखें",
  normal: "सामान्य",
  needsAttention: "ध्यान देने की जरूरत",
  allGood: "सब ठीक है",
  criticalAlertsExcl: "गंभीर अलर्ट!",
  liveTracking: "लाइव ट्रैकिंग",
  smartAlerts: "स्मार्ट अलर्ट",
  fullAudit: "पूर्ण ऑडिट",
  liveTrackingDesc: "रियल-टाइम में PSI और O2 स्तर की निगरानी करें।",
  smartAlertsDesc: "सिलेंडर खत्म होने से पहले सूचना पाएं।",
  fullAuditDesc: "रिफिल और उपयोग का पूरा इतिहास।",
  criticalOxygenAlertPanel: "गंभीर ऑक्सीजन अलर्ट पैनल",
  immediateAttentionRequired: "चिह्नित सिलेंडरों पर तत्काल ध्यान देना आवश्यक",
  criticalCylindersLabel: "गंभीर सिलेंडर",
  lowCylindersLabel: "कम सिलेंडर",
  maintenanceLabel: "रखरखाव",
  hospitalMapView: "अस्पताल मानचित्र दृश्य",
  visualLayoutDesc: "विभाग के अनुसार सक्रिय सिलेंडरों का दृश्य लेआउट",
  refillRequired: "रिफिल आवश्यक",
  priorityRecommendations: "प्राथमिकता सिफारिशें",
  highPriority: "उच्च प्राथमिकता",
  mediumPriority: "मध्यम प्राथमिकता",
  noRefillsRequired: "कोई रिफिल आवश्यक नहीं",
  currentUsageTrend: "वर्तमान उपयोग ट्रेंड",
  sevenDayAverage: "7-दिन का ऑक्सीजन स्तर औसत",
  criticalActionBoard: "गंभीर कार्य बोर्ड",
  criticalCylinderList: "गंभीर सिलेंडर सूची",
  depletionPrediction: "कमी पूर्वानुमान",
  activeAlertsLabel: "सक्रिय अलर्ट",
  noCritical: "कोई गंभीर नहीं",
  noImminentDepletion: "कोई आसन्न कमी नहीं",
  noActiveAlerts: "कोई सक्रिय अलर्ट नहीं",
  noCylindersFound: "कोई सिलेंडर नहीं मिला",
  viewHistory: "इतिहास देखें",
  notificationHistory: "सूचना इतिहास",
  replacementHistoryAuditLog: "प्रतिस्थापन इतिहास ऑडिट लॉग",
  successfulSwap: "सफल स्वैप",
  replacedAtLabel: "प्रतिस्थापित",
  staffLabel: "कर्मचारी",
  oldReadingLabel: "पुरानी रीडिंग",
  noHistoricalData: "कोई ऐतिहासिक डेटा उपलब्ध नहीं",
  allActivitiesAppearHere: "सभी सिलेंडर गतिविधियां और अलर्ट यहां कालानुक्रमिक क्रम में दिखाई देंगे।",
  noNotificationsYet: "अभी कोई सूचना नहीं",
  totalNotificationsLabel: "कुल सूचनाएं",
  welcomeDesc: "आपका अस्पताल डैशबोर्ड तैयार है। लाइव मॉनिटरिंग शुरू करने के लिए पहली सिलेंडर रीडिंग जोड़ें।",
  idLabel: "आईडी",
  activeStat: "सक्रिय",

  settingsTitle: "खाता सेटिंग्स",
  accountSettings: "अपनी प्रोफ़ाइल, अस्पताल जानकारी और डेटा प्रबंधित करें",
  personalInfo: "व्यक्तिगत जानकारी",
  hospitalInfo: "अस्पताल की जानकारी",
  registrationDate: "पंजीकरण की तारीख",
  activityHistory: "गतिविधि इतिहास",
  downloadData: "अपना डेटा डाउनलोड करें",
  downloadDataDesc: "अपने सभी अस्पताल डेटा, सिलेंडर रीडिंग और अलर्ट इतिहास को PDF रिपोर्ट के रूप में निर्यात करें।",
  downloadAsPDF: "PDF के रूप में डाउनलोड करें",
  name: "नाम",
  email: "ईमेल",
  role: "भूमिका",
  hospitalId: "अस्पताल आईडी",
  address: "पता",
  changePassword: "पासवर्ड बदलें",
  currentPassword: "वर्तमान पासवर्ड",
  newPassword: "नया पासवर्ड",
  cylinderReplacements: "सिलेंडर प्रतिस्थापन",
  alertsReceived: "प्राप्त अलर्ट",
  readingsLogged: "दर्ज रीडिंग",
  noHistoryYet: "अभी कोई गतिविधि दर्ज नहीं",
  saveChanges: "परिवर्तन सहेजें",
  changeSaved: "परिवर्तन सफलतापूर्वक सहेजे गए",

  confirmLogout: "लॉगआउट की पुष्टि करें",
  confirmLogoutDesc: "क्या आप अपने खाते से लॉग आउट करना चाहते हैं?",
  stayLoggedIn: "नहीं, लॉग इन रहें",
  yesLogout: "हाँ, लॉगआउट करें",
  loggingOut: "लॉग आउट हो रहा है...",
};

const te: Translations = {
  appName: "O2Monitor",
  loading: "లోడ్ అవుతోంది...",
  save: "సేవ్ చేయండి",
  cancel: "రద్దు చేయండి",
  confirm: "నిర్ధారించండి",
  close: "మూసివేయండి",
  back: "వెనుకకు",
  next: "తదుపరి",
  submit: "సమర్పించండి",
  download: "డౌన్‌లోడ్",
  logout: "లాగ్ అవుట్",
  settings: "సెట్టింగ్‌లు",
  profile: "ప్రొఫైల్",
  language: "భాష",

  welcomeBack: "తిరిగి స్వాగతం",
  signInToAccount: "మీ ఆస్పత్రి ఖాతాలోకి సైన్ ఇన్ చేయండి",
  emailAddress: "ఇమెయిల్ చిరునామా",
  password: "పాస్‌వర్డ్",
  forgotPassword: "పాస్‌వర్డ్ మర్చిపోయారా?",
  signIn: "సైన్ ఇన్",
  signingIn: "సైన్ ఇన్ అవుతోంది...",
  continueWithGoogle: "Google తో కొనసాగించండి",
  orSignInWithEmail: "లేదా ఇమెయిల్‌తో సైన్ ఇన్ చేయండి",
  newHospital: "కొత్త ఆస్పత్రి?",
  registerHere: "ఇక్కడ నమోదు చేయండి",
  backToHome: "← హోమ్‌కు తిరిగి వెళ్ళండి",
  secureConnection: "సురక్షిత, ఎన్‌క్రిప్టెడ్ కనెక్షన్",

  hospitalRegistration: "ఆస్పత్రి నమోదు",
  createHospitalAccount: "ప్రారంభించడానికి మీ ఆస్పత్రి ఖాతాను సృష్టించండి",
  hospitalInformation: "ఆస్పత్రి సమాచారం",
  hospitalName: "ఆస్పత్రి పేరు",
  registrationId: "నమోదు ID",
  hospitalAddress: "ఆస్పత్రి చిరునామా",
  administratorDetails: "నిర్వాహకుడి వివరాలు",
  fullName: "పూర్తి పేరు",
  phone: "ఫోన్",
  phoneOptional: "ఫోన్ (ఐచ్ఛికం)",
  yourRole: "మీ పాత్ర",
  hospitalAdmin: "ఆస్పత్రి నిర్వాహకుడు",
  medicalStaff: "వైద్య సిబ్బంది",
  setPassword: "పాస్‌వర్డ్ సెట్ చేయండి",
  confirmPassword: "పాస్‌వర్డ్‌ని నిర్ధారించండి",
  passwordsDoNotMatch: "పాస్‌వర్డ్‌లు సరిపోలలేదు",
  passwordsMatch: "పాస్‌వర్డ్‌లు సరిపోలాయి",
  minChars: "కనీసం 8 అక్షరాలు",
  creatingAccount: "ఖాతా సృష్టిస్తోంది...",
  registerWithGoogle: "Google తో నమోదు చేయండి",
  orRegisterWithEmail: "లేదా ఇమెయిల్‌తో నమోదు చేయండి",
  alreadyHaveAccount: "ఇప్పటికే ఖాతా ఉందా?",
  signInHere: "సైన్ ఇన్ చేయండి",
  googleAccountConnected: "Google ఖాతా కనెక్ట్ అయింది",
  completeRegistration: "నమోదు పూర్తి చేయండి",
  completingRegistration: "నమోదు పూర్తి చేస్తోంది...",
  useDifferentAccount: "← వేరే ఖాతాను ఉపయోగించండి",
  yourDetails: "మీ వివరాలు",

  monitoringDashboard: "పర్యవేక్షణ డాష్‌బోర్డ్",
  liveMonitoringActive: "లైవ్ పర్యవేక్షణ సక్రియం * చివరి నవీకరణ: ఇప్పుడే",
  filters: "ఫిల్టర్లు",
  refresh: "రీఫ్రెష్",
  addReading: "రీడింగ్ జోడించండి",
  notifications: "నోటిఫికేషన్లు",
  history: "చరిత్ర",
  resetData: "డేటా రీసెట్",
  totalCylinders: "మొత్తం సిలిండర్లు",
  activeStatus: "సక్రియ స్థితి",
  maintenance: "నిర్వహణ",
  unreadAlerts: "చదవని హెచ్చరికలు",
  cylinderStatus: "సిలిండర్ స్థితి",
  realtimeMonitoring: "అన్ని సిలిండర్ల రియల్-టైమ్ పర్యవేక్షణ",
  allWards: "అన్ని వార్డులు",
  pressure: "పీడనం",
  eta: "మిగిలిన సమయం",
  status: "స్థితి",
  location: "స్థానం",
  active: "సక్రియం",
  inactive: "నిష్క్రియం",
  noAlerts: "ప్రస్తుతం హెచ్చరికలు లేవు",
  welcomeToO2Monitor: "O2 Monitor కి స్వాగతం",
  addFirstReading: "మొదటి రీడింగ్ జోడించండి",
  exploreFeatures: "లక్షణాలు అన్వేషించండి",
  normal: "సాధారణం",
  needsAttention: "శ్రద్ధ అవసరం",
  allGood: "అన్నీ బాగున్నాయి",
  criticalAlertsExcl: "క్రిటికల్ హెచ్చరికలు!",
  liveTracking: "లైవ్ ట్రాకింగ్",
  smartAlerts: "స్మార్ట్ హెచ్చరికలు",
  fullAudit: "పూర్తి ఆడిట్",
  liveTrackingDesc: "రియల్-టైమ్‌లో PSI మరియు O2 స్థాయిలను పర్యవేక్షించండి.",
  smartAlertsDesc: "సిలిండర్లు అయిపోయే ముందు నోటిఫికేషన్ పొందండి.",
  fullAuditDesc: "రీఫిల్‌లు మరియు వినియోగ పూర్తి చరిత్ర.",
  criticalOxygenAlertPanel: "క్రిటికల్ ఆక్సిజన్ హెచ్చరిక పానెల్",
  immediateAttentionRequired: "గుర్తించిన సిలిండర్లకు తక్షణ శ్రద్ధ అవసరం",
  criticalCylindersLabel: "క్రిటికల్ సిలిండర్లు",
  lowCylindersLabel: "తక్కువ సిలిండర్లు",
  maintenanceLabel: "నిర్వహణ",
  hospitalMapView: "ఆస్పత్రి మ్యాప్ వ్యూ",
  visualLayoutDesc: "విభాగం వారీగా సక్రియ సిలిండర్ల దృశ్య లేఔట్",
  refillRequired: "రీఫిల్ అవసరం",
  priorityRecommendations: "ప్రాధాన్యత సిఫారసులు",
  highPriority: "అధిక ప్రాధాన్యత",
  mediumPriority: "మధ్యస్థ ప్రాధాన్యత",
  noRefillsRequired: "రీఫిల్‌లు అవసరం లేదు",
  currentUsageTrend: "ప్రస్తుత వినియోగ ట్రెండ్",
  sevenDayAverage: "7-రోజుల ఆక్సిజన్ స్థాయి సగటు",
  criticalActionBoard: "క్రిటికల్ యాక్షన్ బోర్డ్",
  criticalCylinderList: "క్రిటికల్ సిలిండర్ జాబితా",
  depletionPrediction: "తగ్గుదల అంచనా",
  activeAlertsLabel: "సక్రియ హెచ్చరికలు",
  noCritical: "క్రిటికల్ ఏదీ లేదు",
  noImminentDepletion: "తక్షణ తగ్గుదల లేదు",
  noActiveAlerts: "సక్రియ హెచ్చరికలు లేవు",
  noCylindersFound: "సిలిండర్లు కనుగొనబడలేదు",
  viewHistory: "చరిత్ర చూడండి",
  notificationHistory: "నోటిఫికేషన్ చరిత్ర",
  replacementHistoryAuditLog: "భర్తీ చరిత్ర ఆడిట్ లాగ్",
  successfulSwap: "విజయవంతమైన మార్పు",
  replacedAtLabel: "భర్తీ చేయబడింది",
  staffLabel: "సిబ్బంది",
  oldReadingLabel: "పాత రీడింగ్",
  noHistoricalData: "చారిత్రక డేటా అందుబాటులో లేదు",
  allActivitiesAppearHere: "అన్ని సిలిండర్ కార్యకలాపాలు మరియు హెచ్చరికలు ఇక్కడ కాలక్రమ వరుసలో కనిపిస్తాయి.",
  noNotificationsYet: "ఇంకా నోటిఫికేషన్లు లేవు",
  totalNotificationsLabel: "మొత్తం నోటిఫికేషన్లు",
  welcomeDesc: "మీ ఆస్పత్రి డాష్‌బోర్డ్ సిద్ధంగా ఉంది. లైవ్ మానిటరింగ్ ప్రారంభించడానికి మొదటి సిలిండర్ రీడింగ్ జోడించండి.",
  idLabel: "ID",
  activeStat: "సక్రియం",

  settingsTitle: "ఖాతా సెట్టింగ్‌లు",
  accountSettings: "మీ ప్రొఫైల్, ఆస్పత్రి సమాచారం మరియు డేటాను నిర్వహించండి",
  personalInfo: "వ్యక్తిగత సమాచారం",
  hospitalInfo: "ఆస్పత్రి సమాచారం",
  registrationDate: "నమోదు తేదీ",
  activityHistory: "కార్యాచరణ చరిత్ర",
  downloadData: "మీ డేటా డౌన్‌లోడ్ చేయండి",
  downloadDataDesc: "మీ ఆస్పత్రి డేటా, సిలిండర్ రీడింగ్‌లు మరియు హెచ్చరిక చరిత్రను PDF నివేదికగా ఎగుమతి చేయండి.",
  downloadAsPDF: "PDF గా డౌన్‌లోడ్ చేయండి",
  name: "పేరు",
  email: "ఇమెయిల్",
  role: "పాత్ర",
  hospitalId: "ఆస్పత్రి ID",
  address: "చిరునామా",
  changePassword: "పాస్‌వర్డ్ మార్చండి",
  currentPassword: "ప్రస్తుత పాస్‌వర్డ్",
  newPassword: "కొత్త పాస్‌వర్డ్",
  cylinderReplacements: "సిలిండర్ భర్తీలు",
  alertsReceived: "అందుకున్న హెచ్చరికలు",
  readingsLogged: "నమోదు చేసిన రీడింగ్‌లు",
  noHistoryYet: "ఇంకా ఏ కార్యాచరణ నమోదు కాలేదు",
  saveChanges: "మార్పులు సేవ్ చేయండి",
  changeSaved: "మార్పులు విజయవంతంగా సేవ్ అయ్యాయి",

  confirmLogout: "లాగ్అవుట్ నిర్ధారించండి",
  confirmLogoutDesc: "మీరు మీ ఖాతా నుండి లాగ్ అవుట్ చేయాలనుకుంటున్నారా?",
  stayLoggedIn: "లేదు, లాగిన్‌లో ఉండండి",
  yesLogout: "అవును, లాగ్అవుట్",
  loggingOut: "లాగ్ అవుట్ అవుతోంది...",
};

const translations: Record<Language, Translations> = { en, hi, te };

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem("o2monitor.language") as Language) || "en";
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("o2monitor.language", lang);
  };

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, t: translations[language] }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
};
