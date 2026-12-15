"use client";

import * as React from "react";
import type { PreferredLanguage } from "@/types";

const LANGUAGE_STORAGE_KEY = "manasraksha_ui_language_v1";
const LANGUAGE_CHANGE_EVENT = "manasraksha:language-changed";

export const UI_LANGUAGES: PreferredLanguage[] = [
  "English",
  "Hindi",
  "Marathi",
  "Tamil",
  "Bengali",
  "Telugu",
];

const LANGUAGE_TAGS: Record<PreferredLanguage, string> = {
  English: "en",
  Hindi: "hi",
  Marathi: "mr",
  Tamil: "ta",
  Bengali: "bn",
  Telugu: "te",
};

const LANGUAGE_LABELS: Record<PreferredLanguage, string> = {
  English: "English",
  Hindi: "हिन्दी",
  Marathi: "मराठी",
  Tamil: "தமிழ்",
  Bengali: "বাংলা",
  Telugu: "తెలుగు",
};

const TRANSLATIONS: Partial<
  Record<PreferredLanguage, Record<string, string>>
> = {
  Hindi: {
    "Victim Support Portal": "लाभार्थी सहायता पोर्टल",
    "Private, gentle daily well-being check-ins & support access":
      "निजी, सहज दैनिक कल्याण-जांच और सहायता",
    "Synthetic Demo Data": "डेमो के लिए कृत्रिम डेटा",
    "New Fictional Profile": "नई काल्पनिक प्रोफ़ाइल",
    "Anonymous Profile Active": "गुमनाम प्रोफ़ाइल सक्रिय",
    "Anonymous Code": "गुमनाम कोड",
    "Region Tag": "क्षेत्र",
    "Assigned Team": "निर्धारित टीम",
    "Preferred Language": "पसंदीदा भाषा",
    "Recorded Check-ins": "दर्ज की गई कल्याण-जांच",
    "Daily & Text-Based Well-being Check-in": "दैनिक और लिखित कल्याण-जांच",
    "Select how you feel today or submit a text-based reflection in":
      "आज आप कैसा महसूस कर रहे हैं चुनें या इस भाषा में लिखित अनुभव साझा करें:",
    "Gentle & Optional": "सहज और वैकल्पिक",
    "Personal Well-being Trend": "व्यक्तिगत कल्याण रुझान",
    "Previous Check-in History": "पिछली कल्याण-जांच का इतिहास",
    "Search reflections...": "अनुभव खोजें...",
    "All Moods": "सभी मनोदशाएँ",
    "Text Check-in": "लिखित कल्याण-जांच",
    "Support Flagged": "सहायता के लिए चिह्नित",
    "Request Human Support": "मानवीय सहायता का अनुरोध करें",
    "Your Support Requests": "आपके सहायता अनुरोध",
    "Preferred Language, Privacy & Demo Controls":
      "पसंदीदा भाषा, गोपनीयता और डेमो नियंत्रण",
    "Portal Language Preference": "पोर्टल की भाषा",
    "Choose the language you are most comfortable reading and writing in.":
      "वह भाषा चुनें जिसमें पढ़ना और लिखना आपको सबसे सहज लगता है।",
    "Register New Fictional Profile": "नई काल्पनिक प्रोफ़ाइल पंजीकृत करें",
    "Trauma-Informed Privacy Guarantees": "संवेदनशीलता-केंद्रित गोपनीयता आश्वासन",
    "Your profile uses an anonymous token, never your legal name in analytics.":
      "आपकी प्रोफ़ाइल में गुमनाम टोकन का उपयोग होता है; विश्लेषण में आपका कानूनी नाम कभी नहीं दिखता।",
    "District officer dashboards only view aggregated counts across zones.":
      "ज़िला अधिकारी के डैशबोर्ड में केवल क्षेत्रों के समेकित आँकड़े दिखते हैं।",
    "You are never required to recount traumatic events to receive support.":
      "सहायता पाने के लिए आपको किसी दर्दनाक घटना का वर्णन करने की आवश्यकता नहीं है।",
    "Retry": "फिर प्रयास करें",
    "Dismiss": "हटाएँ",
    "Loading your anonymous well-being workspace...":
      "आपका गुमनाम कल्याण कार्यक्षेत्र लोड हो रहा है...",
    "Welcome & Overview": "स्वागत और अवलोकन",
    "Daily Check-in": "दैनिक कल्याण-जांच",
    "Well-being Trends": "कल्याण के रुझान",
    "Check-in History": "कल्याण-जांच का इतिहास",
    "Human Support": "मानवीय सहायता",
    "Language & Profile": "भाषा और प्रोफ़ाइल",
    "Switch Demo Portal": "डेमो पोर्टल बदलें",
    "Public Overview": "सार्वजनिक परिचय",
    "Switch Role / Exit Demo": "भूमिका बदलें / डेमो से बाहर जाएँ",
    "Select website language": "वेबसाइट की भाषा चुनें",
    "Victim Portal": "लाभार्थी पोर्टल",
    "Counsellor": "परामर्शदाता",
    "District Officer": "ज़िला अधिकारी",
    "Demo Session": "डेमो सत्र",
    "Workspace": "कार्यक्षेत्र",
    "Counsellor Workspace": "परामर्शदाता कार्यक्षेत्र",
    "District Officer Portal": "ज़िला अधिकारी पोर्टल",
    "Counsellor Overview": "परामर्शदाता अवलोकन",
    "District Overview": "ज़िला अवलोकन",
    "Geographical Zones": "भौगोलिक क्षेत्र",
    "Service Coordination": "सेवा समन्वय",
    "Aggregate Reports": "समेकित रिपोर्ट",
    "Alerts to Acknowledge": "स्वीकृति के लिए अलर्ट",
    "Alert Review Queue": "अलर्ट समीक्षा कतार",
    "Cases & Follow-ups": "मामले और अनुवर्ती कार्रवाई",
    "Case Detail View": "मामले का विवरण",
    "Alert Review & Acknowledgement": "अलर्ट समीक्षा और स्वीकृति",
    "Synthetic Case Directory": "काल्पनिक मामलों की सूची",
    "Active Synthetic Cases": "सक्रिय काल्पनिक मामले",
    "Follow-up Status": "अनुवर्ती स्थिति",
    "Pending Follow-up": "अनुवर्ती कार्रवाई लंबित",
    "All Zones": "सभी क्षेत्र",
    "No active alerts": "कोई सक्रिय अलर्ट नहीं",
    "No matching synthetic cases": "कोई मेल खाते काल्पनिक मामले नहीं",
    "No check-ins submitted yet": "अभी तक कोई कल्याण-जांच जमा नहीं हुई",
    "Human Follow-up Notes": "मानवीय अनुवर्ती टिप्पणियाँ",
    "Intervention Tracking": "सहायता गतिविधि की निगरानी",
    "Registered Beneficiaries": "पंजीकृत लाभार्थी",
    "Aggregated District-Level Trends": "ज़िला-स्तरीय समेकित रुझान",
    "Geographical Distribution": "भौगोलिक वितरण",
    "Zone-Level Aggregate Summary": "क्षेत्र-स्तरीय समेकित सारांश",
    "Service Coordination Tracking": "सेवा समन्वय की निगरानी",
    "District Reports Interface": "ज़िला रिपोर्ट इंटरफ़ेस",
    "Selected Report Preview": "चयनित रिपोर्ट का पूर्वावलोकन",
    "Demo Access Portal": "डेमो प्रवेश पोर्टल",
    "Role Selection & Demo Sign-In": "भूमिका चुनें और डेमो में साइन इन करें",
    "Account Username": "खाते का उपयोगकर्ता नाम",
    "Account Password": "खाते का पासवर्ड",
    "Enter Demo Workspace": "डेमो कार्यक्षेत्र खोलें",
    "No check-ins recorded yet": "अभी तक कोई कल्याण-जांच दर्ज नहीं हुई",
    "No matching check-in entries": "कोई मेल खाती कल्याण-जांच नहीं मिली",
    "No support requests queued": "कोई सहायता अनुरोध कतार में नहीं है",
    "Average Comfort Index": "औसत सहजता सूचकांक",
    "Human Support Requests": "मानवीय सहायता अनुरोध",
    "Preferred way to connect": "संपर्क का पसंदीदा तरीका",
    "Comfortable time window": "सुविधाजनक समय",
    "Confidential Chat": "गोपनीय चैट",
    "Voice Callback": "फ़ोन पर वापस संपर्क",
    "Support Centre Visit": "सहायता केंद्र पर जाएँ",
    "Save Daily Check-in": "दैनिक कल्याण-जांच सहेजें",
    "Submit Text Check-in": "लिखित कल्याण-जांच जमा करें",
    "Preferred language updated.": "पसंदीदा भाषा अपडेट की गई।",
    "Could not update language preference.": "भाषा की पसंद अपडेट नहीं हो सकी।",
    "Authentication is required.": "साइन इन करना आवश्यक है।",
    "Compassionate Support. Safer Futures.": "करुणामय सहायता। सुरक्षित भविष्य।",
    "How It Works": "यह कैसे काम करता है",
    "Capabilities": "क्षमताएँ",
    "Well-being Model": "कल्याण मॉडल",
    "Human Care": "मानवीय देखभाल",
    "Privacy": "गोपनीयता",
    "Demo Login": "डेमो साइन-इन",
    "Open Demo Login": "डेमो साइन-इन खोलें",
    "Three Role Portals": "तीन भूमिका पोर्टल",
    "Role-Based Care Architecture": "भूमिका-आधारित देखभाल व्यवस्था",
    "Core Capabilities": "मुख्य क्षमताएँ",
    "Built for calm accessibility and institutional trust":
      "सहज पहुँच और संस्थागत भरोसे के लिए बनाया गया",
    "Well-being Monitoring Model": "कल्याण निगरानी मॉडल",
    "Decision support, never automated diagnosis": "निर्णय में सहायता, कभी स्वचालित निदान नहीं",
    "Every signal connects to real human care teams":
      "हर संकेत वास्तविक मानवीय देखभाल टीम से जुड़ता है",
    "Protected anonymity at every layer": "हर स्तर पर सुरक्षित गुमनामी",
    "No Forced Incident Recall": "घटना याद करने का कोई दबाव नहीं",
    "All Categories": "सभी श्रेणियाँ",
    "All Capacities": "सभी क्षमता स्तर",
    "Available": "उपलब्ध",
    "Moderate Load": "मध्यम भार",
    "High Load": "अधिक भार",
    "Active": "सक्रिय",
    "Completed": "पूर्ण",
    "Generate Snapshot": "सारांश बनाएँ",
    "Preview Brief": "सारांश देखें",
    "Current Filtered Aggregate Figures": "वर्तमान फ़िल्टर किए गए समेकित आँकड़े",
    "Interventions Completed": "पूरे किए गए सहायता कार्य",
    "Follow-ups Pending": "लंबित अनुवर्ती कार्रवाई",
    "Avg Well-being (0-10)": "औसत कल्याण (0–10)",
    "Well-being Index": "कल्याण सूचकांक",
    "Registered Beneficiaries (Anon)": "पंजीकृत लाभार्थी (गुमनाम)",
    "Checking your sign-in...": "आपका साइन-इन जाँचा जा रहा है...",
    "Never required to describe incidents": "घटनाओं का वर्णन करना आवश्यक नहीं",
    "How rested did you feel?": "आपको कितना आराम महसूस हुआ?",
    "Sense of calm & safety today": "आज शांति और सुरक्षा का अनुभव",
    "Flag for a gentle human check-in": "सहज मानवीय संपर्क के लिए चिह्नित करें",
    "Search service unit...": "सेवा केंद्र खोजें...",
    "All Signal Tiers": "सभी संकेत स्तर",
    "All Follow-up States": "सभी अनुवर्ती स्थितियाँ",
    "All District Zones": "ज़िले के सभी क्षेत्र",
    "Filter dashboard by timeframe": "समयावधि के अनुसार डैशबोर्ड छाँटें",
    "Filter dashboard by geographical zone": "भौगोलिक क्षेत्र के अनुसार डैशबोर्ड छाँटें",
    "Last 6 Months": "पिछले 6 महीने",
    "Last 3 Months": "पिछले 3 महीने",
    "Current Month": "वर्तमान महीना",
    "Strict Aggregate Privacy Boundary:": "समेकित जानकारी की सख्त गोपनीयता सीमा:",
    "No zones selected": "कोई क्षेत्र नहीं चुना गया",
    "Zone": "क्षेत्र",
    "Enrolled": "पंजीकृत",
    "Adherence": "नियमितता",
    "Pending": "लंबित",
    "Avg Index": "औसत सूचकांक",
    "Generating...": "बनाया जा रहा है...",
    "Export JSON (Anon)": "गुमनाम JSON निर्यात करें",
    "Preferred Support Mode": "पसंदीदा सहायता तरीका",
    "Fictional Alias / Pseudonym": "काल्पनिक नाम / छद्मनाम",
    "Age Group": "आयु वर्ग",
    "District Zone (Demo)": "ज़िला क्षेत्र (डेमो)",
    "Register & Open Portal": "पंजीकरण करें और पोर्टल खोलें",
    "Protected Demo Sign-In:": "सुरक्षित डेमो साइन-इन:",
    "Role Demo Sign-In": "भूमिका डेमो साइन-इन",
    "Register Fictional Beneficiary": "काल्पनिक लाभार्थी पंजीकृत करें",
    "1. Select a Demo Portal Role": "1. डेमो पोर्टल की भूमिका चुनें",
    "Continuing as": "इस रूप में जारी:",
    "Opening Workspace...": "कार्यक्षेत्र खोला जा रहा है...",
    "Unable to authenticate this account.": "इस खाते से साइन-इन नहीं हो सका।",
    "Outreach Mode": "संपर्क का तरीका",
    "Planned Next Step": "अगला नियोजित कदम",
    "Human Follow-up Observation": "मानवीय अनुवर्ती अवलोकन",
    "Phone Check-in": "फ़ोन पर कल्याण-जांच",
    "In-Person Session": "व्यक्तिगत मुलाक़ात",
    "Secure Message": "सुरक्षित संदेश",
    "Care Plan Review": "देखभाल योजना की समीक्षा",
    "Anything you would like the care coordinator to know (optional)":
      "देखभाल समन्वयक को कुछ बताना चाहें (वैकल्पिक)",
    "Anonymous Beneficiary Registration (Fictional Data)": "गुमनाम लाभार्थी पंजीकरण (काल्पनिक जानकारी)",
    "Zero PII Required": "कोई निजी पहचान जानकारी आवश्यक नहीं",
    "Creating Profile...": "प्रोफ़ाइल बनाई जा रही है...",
    "Counsellor Dashboard": "परामर्शदाता डैशबोर्ड",
    "District Officer Dashboard": "ज़िला अधिकारी डैशबोर्ड",
    "Care Principles": "देखभाल के सिद्धांत",
    "Platform Portals": "प्लेटफ़ॉर्म पोर्टल",
    "AI assists human judgement; it never replaces care teams.":
      "AI मानवीय निर्णय में मदद करता है, देखभाल टीम की जगह नहीं लेता।",
    "Demo UI only. No active AI diagnostics or external notifications are connected.":
      "केवल डेमो UI। कोई सक्रिय AI निदान या बाहरी सूचना सेवा जुड़ी नहीं है।",
    "ManasRaksha AI • Trauma-Informed Well-being Platform": "ManasRaksha AI • संवेदनशीलता-केंद्रित कल्याण मंच",
    "ManasRaksha AI is an intelligent victim well-being and early distress monitoring platform designed to help survivors check in safely, empower counsellors with thoughtful decision support, and guide district care coordination without exposing personal identities.":
      "ManasRaksha AI एक बुद्धिमान कल्याण और शुरुआती तनाव निगरानी मंच है। यह लोगों को सुरक्षित रूप से अपनी स्थिति बताने, परामर्शदाताओं को सोच-समझकर सहायता देने और पहचान उजागर किए बिना ज़िला देखभाल समन्वय में मदद करता है।",
    "Explore Interactive Demo": "इंटरैक्टिव डेमो देखें",
    "Open Victim Support Portal": "लाभार्थी सहायता पोर्टल खोलें",
    "Anonymous beneficiary codes": "गुमनाम लाभार्थी कोड",
    "Non-diagnostic AI decision support": "गैर-नैदानिक AI निर्णय सहायता",
    "Synthetic demo data only": "केवल काल्पनिक डेमो डेटा",
    "Jump directly into any workspace or use the guided role selector.":
      "किसी भी कार्यक्षेत्र में सीधे जाएँ या भूमिका चुनने के निर्देशों का उपयोग करें।",
    "Anonymous check-ins, mood trends & human callback": "गुमनाम कल्याण-जांच, मनोदशा के रुझान और मानवीय कॉल-बैक",
    "Alert review, case trends & follow-up notes": "अलर्ट समीक्षा, मामले के रुझान और अनुवर्ती टिप्पणियाँ",
    "De-identified zone analytics & service capacity": "पहचान-रहित क्षेत्रीय आँकड़े और सेवा क्षमता",
    "Dignified continuity from daily check-in to coordinated care":
      "दैनिक कल्याण-जांच से समन्वित देखभाल तक सम्मानजनक निरंतरता",
    "Designed in alignment with trauma-informed healthcare principles, every interaction minimizes friction while keeping trained humans at the centre of every care decision.":
      "संवेदनशीलता-केंद्रित स्वास्थ्य सिद्धांतों के अनुरूप बनाया गया। हर संवाद आसान है और देखभाल के निर्णयों में प्रशिक्षित लोगों को केंद्र में रखता है।",
    "Survivors check in using gentle mood descriptors, sleep rest ratings, and optional brief reflections. Instead of clinical interrogation, ManasRaksha AI focuses on longitudinal shifts in comfort and rest.":
      "लोग सरल मनोदशा विकल्प, नींद और आराम की रेटिंग तथा वैकल्पिक छोटी टिप्पणी से अपनी स्थिति बताते हैं। पूछताछ के बजाय, ManasRaksha AI समय के साथ सहजता और आराम में बदलाव पर ध्यान देता है।",
    "When several consecutive entries indicate elevated strain or a beneficiary selects “Flag for a gentle human check-in”, the system surfaces a clear, non-diagnostic decision-support prompt to the assigned counsellor.":
      "लगातार कई प्रविष्टियों में तनाव बढ़ने का संकेत मिलने पर, या लाभार्थी द्वारा “सहज मानवीय संपर्क के लिए चिह्नित करें” चुनने पर, प्रणाली नियुक्त परामर्शदाता को स्पष्ट, गैर-नैदानिक संकेत देती है।",
    "Prototype Note:": "प्रोटोटाइप सूचना:",
    "In this frontend preview, trend indicators and check-in scores run on synthetic demonstration data without live ML inference.":
      "इस फ्रंटएंड पूर्वावलोकन में रुझान और कल्याण-जांच के अंक काल्पनिक डेमो डेटा से आते हैं; लाइव ML विश्लेषण नहीं होता।",
    "Technology can lower the barrier to asking for help, but healing requires compassionate human presence. Beneficiaries choose how and when they prefer to be contacted—chat, voice callback, or in-person centre visit.":
      "तकनीक मदद माँगना आसान कर सकती है, लेकिन स्वस्थ होने के लिए संवेदनशील मानवीय साथ आवश्यक है। लाभार्थी चुनते हैं कि उनसे कब और कैसे संपर्क किया जाए—चैट, फ़ोन या केंद्र पर मुलाक़ात।",
    "Counsellors coordinate multi-agency referrals across transitional shelters, legal aid advocates, medical clinics, and community welfare desks while tracking follow-up continuity.":
      "परामर्शदाता आश्रय, कानूनी सहायता, चिकित्सा केंद्र और सामुदायिक कल्याण सेवाओं के बीच संदर्भ समन्वित करते हैं और अनुवर्ती सहायता का ध्यान रखते हैं।",
    "ManasRaksha AI separates personal identity from well-being telemetry. Beneficiaries interact via anonymous tokens, counsellors view only their assigned case context, and district officers access strictly aggregated regional statistics.":
      "ManasRaksha AI व्यक्तिगत पहचान को कल्याण संबंधी जानकारी से अलग रखता है। लाभार्थी गुमनाम टोकन से जुड़ते हैं, परामर्शदाता केवल अपने मामलों को देखते हैं और ज़िला अधिकारी केवल समेकित क्षेत्रीय आँकड़े देखते हैं।",
    "Check-ins never require recounting traumatic events to access support services.":
      "सहायता पाने के लिए कल्याण-जांच में दर्दनाक घटनाओं का वर्णन करना आवश्यक नहीं है।",
    "Regional dashboards track capacity and intervention outcomes without personal victim names.":
      "क्षेत्रीय डैशबोर्ड व्यक्तिगत नामों के बिना सेवा क्षमता और सहायता परिणाम दिखाते हैं।",
    "Designed for regional inclusivity across English, Hindi, Marathi, Tamil, Bengali, and Telugu with calm, plain-language prompts.":
      "अंग्रेज़ी, हिंदी, मराठी, तमिल, बंगाली और तेलुगु में सरल, सहज निर्देशों के साथ क्षेत्रीय समावेश के लिए बनाया गया।",
    "Every small check-in helps track your comfort over time.":
      "हर छोटी कल्याण-जांच समय के साथ आपकी सहजता समझने में मदद करती है।",
    "No check-ins yet": "अभी तक कोई कल्याण-जांच नहीं",
    "Connect with a trained coordinator whenever you wish.":
      "जब चाहें, प्रशिक्षित समन्वयक से संपर्क करें।",
    "Automatically updates as you submit daily or text-based check-ins.":
      "दैनिक या लिखित कल्याण-जांच जमा करने पर यह अपने आप अपडेट होता है।",
    "Scale 1 – 10 (Self-Reported)": "माप 1–10 (स्वयं द्वारा दर्ज)",
    "Review or filter your past entries at your own pace.":
      "अपनी पिछली प्रविष्टियाँ अपनी सुविधा से देखें या छाँटें।",
    "Filter check-ins by mood": "मनोदशा के अनुसार कल्याण-जांच छाँटें",
    "Your check-in timeline will appear here as soon as you save your first mood or text-based check-in.":
      "पहली मनोदशा या लिखित कल्याण-जांच सहेजते ही उसका क्रम यहाँ दिखाई देगा।",
    "No check-ins matched your search phrase or mood filter.":
      "आपकी खोज या मनोदशा फ़िल्टर से कोई कल्याण-जांच मेल नहीं खाती।",
    "Go to Check-in Form": "कल्याण-जांच फ़ॉर्म पर जाएँ",
    "Clear Filters": "फ़िल्टर हटाएँ",
    "Rest": "आराम",
    "Calm": "शांति",
    "Reach out to a compassionate care coordinator on your preferred terms.":
      "अपनी पसंद के अनुसार संवेदनशील देखभाल समन्वयक से संपर्क करें।",
    "Simulated callback & chat queue status.": "डेमो कॉल-बैक और चैट कतार की स्थिति।",
    "Use the form beside this card anytime you would like to request a confidential chat or callback.":
      "गोपनीय चैट या कॉल-बैक के लिए कभी भी साथ दिया गया फ़ॉर्म भरें।",
    "Window": "समय",
    "Adjust your display prompts, register a fictional profile, or reset demo data.":
      "दिखाए जाने वाले संकेत बदलें, काल्पनिक प्रोफ़ाइल बनाएँ या डेमो डेटा रीसेट करें।",
    "Select portal language": "पोर्टल की भाषा चुनें",
    "Resetting...": "रीसेट हो रहा है...",
    "Reset Demo Baseline": "डेमो डेटा रीसेट करें",
    "Human-led case review, follow-up status updates & intervention tracking":
      "मानवीय मामले की समीक्षा, अनुवर्ती स्थिति अपडेट और सहायता कार्रवाई की निगरानी",
    "DEMO PREVIEW": "डेमो पूर्वावलोकन",
    "Gentle, Anonymous Check-ins": "सहज, गुमनाम कल्याण-जांच",
    "Beneficiaries sign in using a pseudonymous code and record how rested, calm, or supported they feel in their preferred language.":
      "लाभार्थी छद्म कोड से साइन इन करते हैं और अपनी पसंदीदा भाषा में आराम, शांति और सहायता के अनुभव दर्ज करते हैं।",
    "Longitudinal Well-being Signals": "समय के साथ कल्याण के संकेत",
    "Consistent check-in patterns highlight early signs of fatigue or distress as non-diagnostic decision support—never an automated label.":
      "नियमित कल्याण-जांच के रुझान थकान या तनाव के शुरुआती संकेत दिखाते हैं। यह निर्णय-सहायता है, स्वचालित निदान नहीं।",
    "Human-Led Outreach & Care": "मानव-नेतृत्व वाला संपर्क और देखभाल",
    "Trained counsellors review flagged trends, acknowledge alerts, and coordinate empathetic callbacks, shelter, medical, or legal support.":
      "प्रशिक्षित परामर्शदाता चिह्नित रुझानों और सूचनाओं की समीक्षा करके संवेदनशील फोन संपर्क, आश्रय, चिकित्सा या कानूनी सहायता का समन्वय करते हैं।",
    "Privacy-Preserving District Oversight": "गोपनीयता-सुरक्षित ज़िला निगरानी",
    "District officers see only de-identified aggregate metrics to allocate counsellor staffing and regional resources responsibly.":
      "ज़िला अधिकारी परामर्शदाता और क्षेत्रीय संसाधनों का उचित आवंटन करने के लिए केवल पहचान-रहित समेकित आँकड़े देखते हैं।",
    "Trauma-Informed by Design": "संवेदनशीलता-केंद्रित डिज़ाइन",
    "Users are never forced to describe traumatic incidents. Check-ins focus on present comfort, rest, and immediate support needs.":
      "किसी को भी दर्दनाक घटनाएँ बताने के लिए बाध्य नहीं किया जाता। कल्याण-जांच वर्तमान सहजता, आराम और तत्काल सहायता पर केंद्रित है।",
    "Multilingual Accessibility": "बहुभाषी पहुँच",
    "Built for regional inclusivity across English, Hindi, Marathi, Tamil, Bengali, and Telugu with calm, plain-language prompts.":
      "अंग्रेज़ी, हिंदी, मराठी, तमिल, बंगाली और तेलुगु में सरल, सहज निर्देश देकर क्षेत्रीय समावेशिता के लिए बनाया गया।",
    "Early Distress Decision Support": "तनाव के शुरुआती संकेतों के लिए निर्णय-सहायता",
    "Visualizes multi-day well-being trajectories so care coordinators notice quiet dips before a crisis escalates.":
      "कई दिनों के कल्याण रुझान दिखाता है, ताकि संकट बढ़ने से पहले देखभाल समन्वयक गिरावट पहचान सकें।",
    "Coordinated Follow-up Tracking": "समन्वित अनुवर्ती कार्रवाई की निगरानी",
    "Counsellors log human outreach notes and track referrals across medical clinics, shelters, and legal aid cells.":
      "परामर्शदाता मानवीय संपर्क के नोट दर्ज करते हैं और चिकित्सा केंद्रों, आश्रयों तथा कानूनी सहायता सेवाओं के संदर्भों पर नज़र रखते हैं।",
    "Zero-PII Aggregate Governance": "व्यक्तिगत पहचान-रहित समेकित प्रशासन",
    "Strict role separation ensures district leadership views zone capacity and completion rates without accessing individual stories.":
      "सख्त भूमिका-विभाजन से ज़िला नेतृत्व व्यक्तिगत विवरण देखे बिना क्षेत्रीय क्षमता और पूर्णता दर देखता है।",
    "Unified Three-Role Ecosystem": "तीन भूमिकाओं वाला एकीकृत तंत्र",
    "Connects survivor comfort, counsellor continuity, and district resource planning inside one cohesive, calm interface.":
      "एक सहज इंटरफ़ेस में लाभार्थियों के कल्याण, परामर्शदाताओं की निरंतरता और ज़िला संसाधन-योजना को जोड़ता है।",
    "Choose a stakeholder perspective to explore ManasRaksha AI. All records, charts, and notifications in this environment are synthetic demonstration data.":
      "ManasRaksha AI को देखने के लिए कोई भूमिका चुनें। यहाँ के सभी रिकॉर्ड, चार्ट और सूचनाएँ केवल काल्पनिक डेमो डेटा हैं।",
    "Human Support & Intervention": "मानवीय सहायता और हस्तक्षेप",
    "View Counsellor Workflow": "परामर्शदाता की कार्यप्रणाली देखें",
    "Privacy & Safety Architecture": "गोपनीयता और सुरक्षा व्यवस्था",
    "De-Identified District Views": "पहचान-रहित ज़िला दृश्य",
    "ManasRaksha AI is a trauma-informed digital well-being and early distress monitoring prototype designed to connect survivors with dignified, human-led care without invasive questioning.":
      "ManasRaksha AI संवेदनशीलता-केंद्रित डिजिटल कल्याण और शुरुआती तनाव निगरानी का नमूना है, जो दखल देने वाले प्रश्नों के बिना लोगों को सम्मानजनक, मानवीय देखभाल से जोड़ता है।",
    "Prototype Environment • Synthetic Demonstration Data Only": "नमूना परिवेश • केवल काल्पनिक डेमो डेटा",
    "Role Selection & Demo Login": "भूमिका चुनें और डेमो में साइन इन करें",
    "How Well-being Check-ins Work": "कल्याण-जांच कैसे काम करती है",
    "Human-in-the-Loop Intervention": "मानव-समर्थित हस्तक्षेप",
    "Privacy & Anonymity Architecture": "गोपनीयता और गुमनामी की व्यवस्था",
    "ManasRaksha AI — Intelligent Victim Well-being and Early Distress Monitoring System.":
      "ManasRaksha AI — लाभार्थी कल्याण और शुरुआती तनाव निगरानी प्रणाली।",
    "Close Registration": "पंजीकरण बंद करें",
    "Sign in with an account configured for the selected role. All records are synthetic; this prototype does not verify clinical credentials.":
      "चुनी हुई भूमिका के लिए निर्धारित खाते से साइन इन करें। सभी रिकॉर्ड काल्पनिक हैं; यह नमूना चिकित्सीय प्रमाण-पत्रों की जाँच नहीं करता।",
    "Self-paced & Anonymous": "अपनी गति से और गुमनाम",
    "Care Coordination Team": "देखभाल समन्वय टीम",
    "Aggregate Oversight": "समेकित निगरानी",
    "Beneficiary / Survivor Portal": "लाभार्थी / उत्तरजीवी पोर्टल",
    "Private daily check-ins, wellbeing trends, and gentle human support requests.":
      "निजी दैनिक कल्याण-जांच, कल्याण रुझान और सहज मानवीय सहायता अनुरोध।",
    "Review decision-support alerts, longitudinal check-ins, and log human follow-ups.":
      "निर्णय-सहायता सूचनाओं और कल्याण-जांच की समीक्षा करें तथा मानवीय अनुवर्ती कार्रवाई दर्ज करें।",
    "District Nodal Officer": "ज़िला नोडल अधिकारी",
    "Privacy-preserving regional capacity, service coordination, and aggregate reporting.":
      "गोपनीयता-सुरक्षित क्षेत्रीय क्षमता, सेवा समन्वय और समेकित रिपोर्टिंग।",
    "Account:": "खाता:",
    "Enter the username for this account.": "इस खाते का उपयोगकर्ता नाम दर्ज करें।",
    "Username must be under 80 characters.": "उपयोगकर्ता नाम 80 अक्षरों से कम होना चाहिए।",
    "Password must contain at least 12 characters.": "पासवर्ड में कम से कम 12 अक्षर होने चाहिए।",
    "AI Decision-Support Notice (Non-Diagnostic):": "AI निर्णय-सहायता सूचना (निदान नहीं):",
    "Trend signals and alert tiers summarize self-reported check-in patterns to assist care prioritization. They are not clinical diagnoses or live automated predictions.":
      "रुझान संकेत और चेतावनी स्तर स्वयं दर्ज किए गए कल्याण पैटर्न का सार देते हैं, ताकि सहायता को प्राथमिकता मिले। ये चिकित्सीय निदान या लाइव स्वचालित अनुमान नहीं हैं।",
    "Loading synthetic case queue and alerts...": "काल्पनिक मामलों की कतार और सूचनाएँ लोड हो रही हैं...",
    "Review non-diagnostic well-being signals and acknowledge outreach readiness.":
      "गैर-नैदानिक कल्याण संकेतों की समीक्षा करें और संपर्क के लिए तैयारी की पुष्टि करें।",
    "Unacknowledged": "अपुष्ट",
    "All decision-support observations have been cleared.": "सभी निर्णय-सहायता संकेतों की समीक्षा हो चुकी है।",
    "Inspect Case": "मामले की जाँच करें",
    "Acknowledged": "पुष्टि की गई",
    "Saving...": "सहेजा जा रहा है...",
    "Acknowledge": "पुष्टि करें",
    "Search, filter by follow-up status or zone, and select a case to update.":
      "खोजें, अनुवर्ती स्थिति या क्षेत्र से फ़िल्टर करें और अपडेट के लिए मामला चुनें।",
    "Search code, zone, language...": "कोड, क्षेत्र या भाषा खोजें...",
    "Filter by alert tier": "चेतावनी स्तर से फ़िल्टर करें",
    "Priority Follow-up": "प्राथमिक अनुवर्ती कार्रवाई",
    "Elevated Attention": "अधिक ध्यान",
    "Gentle Check-in": "सहज कल्याण-जांच",
    "Steady Progress": "निरंतर प्रगति",
    "Filter by follow-up status": "अनुवर्ती स्थिति से फ़िल्टर करें",
    "Filter by district zone": "ज़िला क्षेत्र से फ़िल्टर करें",
    "Try broadening your search text or clearing one of the active filters.":
      "खोज को व्यापक करें या सक्रिय फ़िल्टरों में से कोई एक हटाएँ।",
    "Index": "सूचकांक",
    "Last check-in": "अंतिम कल्याण-जांच",
    "Age": "आयु",
    "Individual Synthetic Case Overview": "व्यक्तिगत काल्पनिक मामले का विवरण",
    "Lead": "प्रमुख",
    "Well-being Trend Chart (Self-Reported)": "कल्याण रुझान चार्ट (स्वयं दर्ज)",
    "Current Index": "वर्तमान सूचकांक",
    "Recent Check-in History": "हाल की कल्याण-जांच का इतिहास",
    "This newly enrolled synthetic profile has not recorded a check-in yet.":
      "इस नए काल्पनिक प्रोफ़ाइल में अभी तक कोई कल्याण-जांच दर्ज नहीं है।",
    "Log supportive outreach and care coordination updates.":
      "सहायक संपर्क और देखभाल समन्वय के अपडेट दर्ज करें।",
    "No follow-up notes logged": "अनुवर्ती कार्रवाई की कोई टिप्पणी दर्ज नहीं",
    "Add the first human outreach note above to begin documenting care continuity.":
      "देखभाल की निरंतरता दर्ज करने के लिए ऊपर पहली मानवीय संपर्क टिप्पणी जोड़ें।",
    "Next step": "अगला कदम",
    "Click a status pill to update simulated coordination progress.":
      "समन्वय की काल्पनिक प्रगति अपडेट करने के लिए स्थिति बटन चुनें।",
    "No active referrals linked yet": "अभी कोई सक्रिय संदर्भ जुड़ा नहीं है",
    "Partner agency linkages (counselling, shelter, legal aid) will appear here once initiated.":
      "परामर्श, आश्रय और कानूनी सहायता के साझेदारों के संदर्भ शुरू होने पर यहाँ दिखेंगे।",
    "Privacy-preserving regional metrics, capacity & service coordination":
      "गोपनीयता-सुरक्षित क्षेत्रीय आँकड़े, क्षमता और सेवा समन्वय",
    "This dashboard displays de-identified counts, regional capacity, and service response trends only. Personal beneficiary identities and check-in reflections are never exposed to district oversight views.":
      "यह डैशबोर्ड केवल पहचान-रहित संख्या, क्षेत्रीय क्षमता और सेवा प्रतिक्रिया के रुझान दिखाता है। लाभार्थियों की पहचान और कल्याण-जांच की टिप्पणियाँ ज़िला निगरानी में कभी उजागर नहीं होतीं।",
    "Loading aggregated district indicators...": "समेकित ज़िला संकेतक लोड हो रहे हैं...",
    "De-identified active enrollments across selected zone(s).":
      "चुने हुए क्षेत्रों में सक्रिय, पहचान-रहित पंजीकरण।",
    "Aggregate count of cases queued for counsellor outreach.":
      "परामर्शदाता संपर्क की प्रतीक्षा कर रहे मामलों की कुल संख्या।",
    "Counselling, legal aid, housing, and medical linkages closed.":
      "पूरे किए गए परामर्श, कानूनी सहायता, आवास और चिकित्सा संदर्भ।",
    "Avg Well-being Index": "औसत कल्याण सूचकांक",
    "Mean self-reported comfort across active district check-ins.":
      "ज़िले की सक्रिय कल्याण-जांच में स्वयं दर्ज सहजता का औसत।",
    "Filtered trajectory of completed interventions, pending follow-ups, and average well-being index.":
      "पूरे किए गए हस्तक्षेप, लंबित अनुवर्ती कार्रवाई और औसत कल्याण सूचकांक का फ़िल्टर किया गया रुझान।",
    "Synthetic": "काल्पनिक",
    "Anonymized beneficiary distribution vs. completed interventions by block.":
      "खंड के अनुसार गुमनाम लाभार्थियों का वितरण और पूरे किए गए हस्तक्षेप।",
    "Operational coverage metrics with zero individual identifiers.":
      "व्यक्तिगत पहचान के बिना सेवा-संचालन के कवरेज आँकड़े।",
    "Reset the zone filter to inspect all regional blocks.":
      "सभी क्षेत्रीय खंड देखने के लिए क्षेत्र फ़िल्टर रीसेट करें।",
    "Show All Zones": "सभी क्षेत्र दिखाएँ",
    "Monitor partner agency workload, response speed, and referral capacity.":
      "साझेदार एजेंसियों का कार्यभार, प्रतिक्रिया की गति और संदर्भ क्षमता देखें।",
    "Filter by service category": "सेवा श्रेणी से फ़िल्टर करें",
    "Counselling": "परामर्श",
    "Legal Aid": "कानूनी सहायता",
    "Shelter & Safety": "आश्रय और सुरक्षा",
    "Medical Support": "चिकित्सा सहायता",
    "Helpline Desk": "हेल्पलाइन केंद्र",
    "Filter by capacity load": "क्षमता के भार से फ़िल्टर करें",
    "No service units match current filters": "वर्तमान फ़िल्टर से कोई सेवा इकाई मेल नहीं खाती",
    "Reset your search, zone, category, or capacity filters to see partner units.":
      "साझेदार इकाइयाँ देखने के लिए खोज, क्षेत्र, श्रेणी या क्षमता फ़िल्टर रीसेट करें।",
    "Clear Service Filters": "सेवा फ़िल्टर हटाएँ",
    "Avg Response": "औसत प्रतिक्रिया",
    "Generate and inspect anonymized operational briefs.":
      "गुमनाम संचालन सारांश बनाएँ और देखें।",
    "De-identified summary formatted for district review committees.":
      "ज़िला समीक्षा समितियों के लिए तैयार पहचान-रहित सारांश।",
    "Enrolled Beneficiaries (Anon)": "पंजीकृत लाभार्थी (गुमनाम)",
    "Pending Follow-ups": "लंबित अनुवर्ती कार्रवाई",
    "No report selected": "कोई रिपोर्ट नहीं चुनी गई",
    "Choose a brief from the report list to view its de-identified metrics.":
      "पहचान-रहित आँकड़े देखने के लिए रिपोर्ट सूची से सारांश चुनें।",
    "Choose the option that best reflects your moment right now. There are no wrong answers.":
      "वह विकल्प चुनें जो इस समय आपकी स्थिति बताता हो। कोई उत्तर गलत नहीं है।",
    "1 = Very tired • 5 = Well rested": "1 = बहुत थका हुआ • 5 = अच्छी तरह आराम किया",
    "1 = Unsettled • 5 = Comfortable": "1 = बेचैन • 5 = सहज",
    "Text-based check-in reflection": "लिखित कल्याण-जांच टिप्पणी",
    "Optional text reflection": "वैकल्पिक लिखित टिप्पणी",
    "Share only what feels comfortable today": "आज केवल वही साझा करें जिसमें आप सहज हों",
    "Write a few sentences about how your day is going, your energy, or anything supportive you need right now...":
      "अपने दिन, ऊर्जा या इस समय आवश्यक सहायता के बारे में कुछ वाक्य लिखें...",
    "Write a brief thought if you wish—for example, how your morning went, what helped you rest, or anything on your mind...":
      "चाहें तो संक्षेप में लिखें—जैसे आपकी सुबह कैसी रही, किससे आराम मिला या आपके मन में क्या है...",
    "Marks this entry for human review in the counsellor demo view without sending external alerts.":
      "यह प्रविष्टि परामर्शदाता के डेमो दृश्य में मानवीय समीक्षा के लिए चिह्नित होती है; कोई बाहरी सूचना नहीं भेजी जाती।",
    "Saving Check-in...": "कल्याण-जांच सहेजी जा रही है...",
    "e.g., Schedule legal aid orientation on Dec 15": "उदाहरण: 15 दिसंबर को कानूनी सहायता परिचय तय करें",
    "Document empathetic outreach outcomes, beneficiary preferences, and support coordination...":
      "संवेदनशील संपर्क के परिणाम, लाभार्थी की पसंद और सहायता समन्वय दर्ज करें...",
    "Saved in the demo workspace for": "डेमो कार्यक्षेत्र में इनके लिए सहेजा गया:",
    "Saving Note...": "टिप्पणी सहेजी जा रही है...",
    "Add Follow-up Note": "अनुवर्ती टिप्पणी जोड़ें",
    "Morning (9 AM - 12 PM)": "सुबह (9 बजे–12 बजे)",
    "Afternoon (12 PM - 4 PM)": "दोपहर (12 बजे–4 बजे)",
    "Evening (4 PM - 8 PM)": "शाम (4 बजे–8 बजे)",
    "As soon as possible": "जितनी जल्दी हो सके",
    "e.g., Prefer female counsellor, or would like help with shelter/welfare paperwork.":
      "उदाहरण: महिला परामर्शदाता पसंद है या आश्रय/कल्याण के कागज़ात में सहायता चाहिए।",
    "Demo mode: records this request in the synthetic queue without sending external alerts.":
      "डेमो मोड: यह अनुरोध काल्पनिक कतार में दर्ज होगा; कोई बाहरी सूचना नहीं भेजी जाएगी।",
    "Saving Request...": "अनुरोध सहेजा जा रहा है...",
    "Anonymous profile created for": "इसके लिए गुमनाम प्रोफ़ाइल बनाई गई:",
    "Unable to create fictional demo profile right now.": "अभी काल्पनिक डेमो प्रोफ़ाइल नहीं बनाई जा सकी।",
    "Create a pseudonymous demonstration profile without providing any legal name, address, or phone number.":
      "कानूनी नाम, पता या फ़ोन नंबर दिए बिना छद्मनाम वाला डेमो प्रोफ़ाइल बनाएँ।",
    "e.g., Willow-204 or Starling-11": "उदाहरण: Willow-204 या Starling-11",
    "Generates a fresh anonymous account code and initializes an empty check-in history. Save the code and password to sign in again.":
      "नया गुमनाम खाता कोड बनाकर खाली कल्याण-जांच इतिहास तैयार करता है। दोबारा साइन इन करने के लिए कोड और पासवर्ड सहेजें।",
  },
  Marathi: {
    "Victim Support Portal": "लाभार्थी सहाय्यता पोर्टल",
    "Private, gentle daily well-being check-ins & support access":
      "खाजगी, सहज दैनंदिन कल्याण तपासणी आणि सहाय्य",
    "Synthetic Demo Data": "डेमोसाठी कृत्रिम माहिती",
    "New Fictional Profile": "नवीन काल्पनिक प्रोफाइल",
    "Anonymous Profile Active": "अनामिक प्रोफाइल सक्रिय",
    "Anonymous Code": "अनामिक कोड",
    "Region Tag": "प्रदेश",
    "Assigned Team": "नियुक्त पथक",
    "Preferred Language": "पसंतीची भाषा",
    "Recorded Check-ins": "नोंदवलेल्या कल्याण तपासण्या",
    "Average Comfort Index": "सरासरी आराम निर्देशांक",
    "Human Support Requests": "मानवी सहाय्य विनंत्या",
    "Daily & Text-Based Well-being Check-in": "दैनंदिन आणि लेखी कल्याण तपासणी",
    "Select how you feel today or submit a text-based reflection in":
      "आज तुम्हाला कसे वाटते ते निवडा किंवा या भाषेत लेखी अनुभव द्या:",
    "Gentle & Optional": "सौम्य आणि ऐच्छिक",
    "Personal Well-being Trend": "वैयक्तिक कल्याणाचा कल",
    "Previous Check-in History": "मागील कल्याण तपासण्यांचा इतिहास",
    "Search reflections...": "अनुभव शोधा...",
    "All Moods": "सर्व मनःस्थिती",
    "Text Check-in": "लेखी कल्याण तपासणी",
    "Support Flagged": "सहाय्यासाठी चिन्हांकित",
    "Request Human Support": "मानवी सहाय्याची विनंती करा",
    "Your Support Requests": "तुमच्या सहाय्य विनंत्या",
    "Preferred Language, Privacy & Demo Controls":
      "पसंतीची भाषा, गोपनीयता आणि डेमो नियंत्रण",
    "Portal Language Preference": "पोर्टलची भाषा",
    "Choose the language you are most comfortable reading and writing in.":
      "वाचणे आणि लिहिणे सर्वाधिक सोयीचे वाटते ती भाषा निवडा.",
    "Register New Fictional Profile": "नवीन काल्पनिक प्रोफाइल नोंदवा",
    "Trauma-Informed Privacy Guarantees": "संवेदनशीलता-जाणिवेची गोपनीयता हमी",
    "Retry": "पुन्हा प्रयत्न करा",
    "Dismiss": "बंद करा",
    "Loading your anonymous well-being workspace...":
      "तुमचे अनामिक कल्याण कार्यक्षेत्र लोड होत आहे...",
    "Welcome & Overview": "स्वागत आणि आढावा",
    "Daily Check-in": "दैनंदिन कल्याण तपासणी",
    "Well-being Trends": "कल्याणाचे कल",
    "Check-in History": "कल्याण तपासणीचा इतिहास",
    "Human Support": "मानवी सहाय्य",
    "Language & Profile": "भाषा आणि प्रोफाइल",
    "Switch Demo Portal": "डेमो पोर्टल बदला",
    "Public Overview": "सार्वजनिक आढावा",
    "Switch Role / Exit Demo": "भूमिका बदला / डेमोमधून बाहेर पडा",
    "Select website language": "वेबसाइटची भाषा निवडा",
    "Victim Portal": "लाभार्थी पोर्टल",
    "Counsellor": "समुपदेशक",
    "District Officer": "जिल्हा अधिकारी",
    "Demo Session": "डेमो सत्र",
    "Workspace": "कार्यस्थळ",
    "Counsellor Workspace": "समुपदेशक कार्यस्थळ",
    "District Officer Portal": "जिल्हा अधिकारी पोर्टल",
    "Counsellor Overview": "समुपदेशक आढावा",
    "District Overview": "जिल्हा आढावा",
    "Geographical Zones": "भौगोलिक क्षेत्रे",
    "Service Coordination": "सेवा समन्वय",
    "Aggregate Reports": "एकत्रित अहवाल",
    "Alerts to Acknowledge": "स्वीकृतीसाठी सूचना",
    "Alert Review Queue": "सूचना तपासणी यादी",
    "Cases & Follow-ups": "प्रकरणे आणि पाठपुरावा",
    "Case Detail View": "प्रकरणाचा तपशील",
    "Alert Review & Acknowledgement": "सूचना तपासणी आणि स्वीकृती",
    "Synthetic Case Directory": "काल्पनिक प्रकरणांची यादी",
    "Active Synthetic Cases": "सक्रिय काल्पनिक प्रकरणे",
    "Follow-up Status": "पाठपुराव्याची स्थिती",
    "Pending Follow-up": "पाठपुरावा प्रलंबित",
    "All Zones": "सर्व क्षेत्रे",
    "No active alerts": "सक्रिय सूचना नाहीत",
    "No matching synthetic cases": "जुळणारी काल्पनिक प्रकरणे नाहीत",
    "No check-ins submitted yet": "अद्याप कल्याण तपासणी सादर केलेली नाही",
    "Human Follow-up Notes": "मानवी पाठपुराव्याच्या नोंदी",
    "Intervention Tracking": "सहाय्य उपक्रमांचा मागोवा",
    "Registered Beneficiaries": "नोंदणीकृत लाभार्थी",
    "Aggregated District-Level Trends": "जिल्हा-स्तरीय एकत्रित कल",
    "Geographical Distribution": "भौगोलिक वितरण",
    "Zone-Level Aggregate Summary": "क्षेत्र-स्तरीय एकत्रित सारांश",
    "Service Coordination Tracking": "सेवा समन्वयाचा मागोवा",
    "District Reports Interface": "जिल्हा अहवाल इंटरफेस",
    "Selected Report Preview": "निवडलेल्या अहवालाचे पूर्वदृश्य",
    "Demo Access Portal": "डेमो प्रवेश पोर्टल",
    "Role Selection & Demo Sign-In": "भूमिका निवडा आणि डेमोमध्ये प्रवेश करा",
    "Account Username": "खात्याचे वापरकर्ता नाव",
    "Account Password": "खात्याचा पासवर्ड",
    "Enter Demo Workspace": "डेमो कार्यस्थळ उघडा",
    "No check-ins recorded yet": "अद्याप कल्याण तपासणी नोंदवलेली नाही",
    "No matching check-in entries": "जुळणाऱ्या कल्याण तपासण्या आढळल्या नाहीत",
    "No support requests queued": "सहाय्य विनंत्या रांगेत नाहीत",
    "Preferred way to connect": "संपर्काचा पसंतीचा मार्ग",
    "Comfortable time window": "सोयीची वेळ",
    "Confidential Chat": "गोपनीय संवाद",
    "Voice Callback": "फोनवरून परत संपर्क",
    "Support Centre Visit": "सहाय्य केंद्राला भेट",
    "Save Daily Check-in": "दैनंदिन कल्याण तपासणी जतन करा",
    "Submit Text Check-in": "लेखी कल्याण तपासणी सादर करा",
    "Preferred language updated.": "पसंतीची भाषा अद्ययावत केली.",
    "Could not update language preference.": "भाषेची पसंती अद्ययावत करता आली नाही.",
    "Authentication is required.": "प्रवेशासाठी साइन इन करणे आवश्यक आहे.",
    "Compassionate Support. Safer Futures.": "सहानुभूतीपूर्ण सहाय्य. सुरक्षित भविष्य.",
    "How It Works": "हे कसे कार्य करते",
    "Capabilities": "क्षमता",
    "Well-being Model": "कल्याण मॉडेल",
    "Human Care": "मानवी काळजी",
    "Privacy": "गोपनीयता",
    "Demo Login": "डेमो प्रवेश",
    "Open Demo Login": "डेमो प्रवेश उघडा",
    "Three Role Portals": "तीन भूमिका पोर्टल",
    "Role-Based Care Architecture": "भूमिकेनुसार काळजी व्यवस्था",
    "Core Capabilities": "मुख्य क्षमता",
    "Built for calm accessibility and institutional trust":
      "सहज प्रवेश आणि संस्थात्मक विश्वासासाठी तयार",
    "Well-being Monitoring Model": "कल्याण निरीक्षण मॉडेल",
    "Decision support, never automated diagnosis": "निर्णयासाठी मदत, स्वयंचलित निदान नाही",
    "Every signal connects to real human care teams":
      "प्रत्येक संकेत प्रत्यक्ष मानवी काळजी पथकाशी जोडतो",
    "Protected anonymity at every layer": "प्रत्येक स्तरावर सुरक्षित अनामिकता",
    "No Forced Incident Recall": "घटना आठवण्याची सक्ती नाही",
    "All Categories": "सर्व श्रेणी",
    "All Capacities": "सर्व क्षमता स्तर",
    "Available": "उपलब्ध",
    "Moderate Load": "मध्यम भार",
    "High Load": "जास्त भार",
    "Active": "सक्रिय",
    "Completed": "पूर्ण",
    "Generate Snapshot": "सारांश तयार करा",
    "Preview Brief": "सारांशाचे पूर्वदृश्य",
    "Current Filtered Aggregate Figures": "सध्याचे गाळलेले एकत्रित आकडे",
    "Interventions Completed": "पूर्ण केलेले सहाय्य उपक्रम",
    "Follow-ups Pending": "पाठपुरावा प्रलंबित",
    "Avg Well-being (0-10)": "सरासरी कल्याण (0–10)",
    "Well-being Index": "कल्याण निर्देशांक",
    "Registered Beneficiaries (Anon)": "नोंदणीकृत लाभार्थी (अनामिक)",
    "Checking your sign-in...": "तुमचा प्रवेश तपासत आहे...",
    "Never required to describe incidents": "घटनांचे वर्णन करणे आवश्यक नाही",
    "How rested did you feel?": "तुम्हाला किती विश्रांती वाटली?",
    "Sense of calm & safety today": "आजची शांतता आणि सुरक्षिततेची भावना",
    "Flag for a gentle human check-in": "सौम्य मानवी संपर्कासाठी चिन्हांकित करा",
    "Search service unit...": "सेवा केंद्र शोधा...",
    "All Signal Tiers": "सर्व संकेत स्तर",
    "All Follow-up States": "सर्व पाठपुरावा स्थिती",
    "All District Zones": "जिल्ह्यातील सर्व क्षेत्रे",
    "Filter dashboard by timeframe": "कालावधीनुसार डॅशबोर्ड गाळा",
    "Filter dashboard by geographical zone": "भौगोलिक क्षेत्रानुसार डॅशबोर्ड गाळा",
    "Last 6 Months": "मागील ६ महिने",
    "Last 3 Months": "मागील ३ महिने",
    "Current Month": "चालू महिना",
    "Strict Aggregate Privacy Boundary:": "एकत्रित माहितीची कठोर गोपनीयता मर्यादा:",
    "No zones selected": "कोणतेही क्षेत्र निवडलेले नाही",
    "Zone": "क्षेत्र",
    "Enrolled": "नोंदणीकृत",
    "Adherence": "नियमितता",
    "Pending": "प्रलंबित",
    "Avg Index": "सरासरी निर्देशांक",
    "Generating...": "तयार होत आहे...",
    "Export JSON (Anon)": "अनामिक JSON निर्यात करा",
    "Preferred Support Mode": "पसंतीचा सहाय्य प्रकार",
    "Fictional Alias / Pseudonym": "काल्पनिक नाव / टोपणनाव",
    "Age Group": "वयोगट",
    "District Zone (Demo)": "जिल्हा क्षेत्र (डेमो)",
    "Register & Open Portal": "नोंदणी करा आणि पोर्टल उघडा",
    "Protected Demo Sign-In:": "सुरक्षित डेमो प्रवेश:",
    "Role Demo Sign-In": "भूमिकेनुसार डेमो प्रवेश",
    "Register Fictional Beneficiary": "काल्पनिक लाभार्थ्याची नोंदणी करा",
    "1. Select a Demo Portal Role": "1. डेमो पोर्टलची भूमिका निवडा",
    "Continuing as": "या भूमिकेत पुढे:",
    "Opening Workspace...": "कार्यस्थळ उघडत आहे...",
    "Unable to authenticate this account.": "या खात्यात प्रवेश करता आला नाही.",
    "Outreach Mode": "संपर्काची पद्धत",
    "Planned Next Step": "पुढील नियोजित पाऊल",
    "Human Follow-up Observation": "मानवी पाठपुरावा निरीक्षण",
    "Phone Check-in": "फोनद्वारे कल्याण तपासणी",
    "In-Person Session": "प्रत्यक्ष भेट",
    "Secure Message": "सुरक्षित संदेश",
    "Care Plan Review": "काळजी योजनेचा आढावा",
    "Anything you would like the care coordinator to know (optional)":
      "काळजी समन्वयकाला काही सांगायचे आहे का (ऐच्छिक)",
    "Anonymous Beneficiary Registration (Fictional Data)": "अनामिक लाभार्थी नोंदणी (काल्पनिक माहिती)",
    "Zero PII Required": "वैयक्तिक ओळख माहिती आवश्यक नाही",
    "Creating Profile...": "प्रोफाइल तयार होत आहे...",
    "Counsellor Dashboard": "समुपदेशक डॅशबोर्ड",
    "District Officer Dashboard": "जिल्हा अधिकारी डॅशबोर्ड",
    "Care Principles": "काळजीची तत्त्वे",
    "Platform Portals": "प्लॅटफॉर्म पोर्टल",
    "AI assists human judgement; it never replaces care teams.":
      "AI मानवी निर्णयाला मदत करते; काळजी पथकाची जागा घेत नाही.",
    "Demo UI only. No active AI diagnostics or external notifications are connected.":
      "फक्त डेमो UI. सक्रिय AI निदान किंवा बाह्य सूचना जोडलेल्या नाहीत.",
    "ManasRaksha AI • Trauma-Informed Well-being Platform": "ManasRaksha AI • संवेदनशीलता-जाणिवेचे कल्याण व्यासपीठ",
    "ManasRaksha AI is an intelligent victim well-being and early distress monitoring platform designed to help survivors check in safely, empower counsellors with thoughtful decision support, and guide district care coordination without exposing personal identities.":
      "ManasRaksha AI हे कल्याण आणि सुरुवातीच्या तणावाचे निरीक्षण करणारे व्यासपीठ आहे. सुरक्षितपणे स्थिती नोंदवणे, समुपदेशकांना विचारपूर्वक निर्णय सहाय्य देणे आणि वैयक्तिक ओळख न उघडता जिल्हा काळजी समन्वयास मदत करणे हे त्याचे उद्दिष्ट आहे.",
    "Explore Interactive Demo": "परस्परसंवादी डेमो पाहा",
    "Open Victim Support Portal": "लाभार्थी सहाय्य पोर्टल उघडा",
    "Anonymous beneficiary codes": "अनामिक लाभार्थी संकेत",
    "Non-diagnostic AI decision support": "निदान न करणारे AI निर्णय सहाय्य",
    "Synthetic demo data only": "फक्त काल्पनिक डेमो माहिती",
    "Jump directly into any workspace or use the guided role selector.":
      "कोणत्याही कार्यस्थळावर थेट जा किंवा भूमिका निवडण्याच्या मार्गदर्शनाचा वापर करा.",
    "Anonymous check-ins, mood trends & human callback": "अनामिक कल्याण तपासण्या, मनःस्थितीचे कल आणि मानवी कॉल-बॅक",
    "Alert review, case trends & follow-up notes": "सूचना तपासणी, प्रकरणांचे कल आणि पाठपुराव्याच्या नोंदी",
    "De-identified zone analytics & service capacity": "ओळख नसलेले क्षेत्रीय विश्लेषण आणि सेवा क्षमता",
    "Dignified continuity from daily check-in to coordinated care":
      "दैनंदिन कल्याण तपासणीपासून समन्वित काळजीपर्यंत सन्मानपूर्वक सातत्य",
    "Designed in alignment with trauma-informed healthcare principles, every interaction minimizes friction while keeping trained humans at the centre of every care decision.":
      "संवेदनशीलता-जाणिवेच्या आरोग्यतत्त्वांनुसार तयार. प्रत्येक संवाद सोपा असून काळजीच्या निर्णयांत प्रशिक्षित व्यक्ती केंद्रस्थानी असतात.",
    "Survivors check in using gentle mood descriptors, sleep rest ratings, and optional brief reflections. Instead of clinical interrogation, ManasRaksha AI focuses on longitudinal shifts in comfort and rest.":
      "लाभार्थी मनःस्थितीचे सोपे पर्याय, झोप-विश्रांतीचे गुण आणि ऐच्छिक छोटी नोंद वापरून स्थिती सांगतात. वैद्यकीय चौकशीऐवजी ManasRaksha AI वेळेनुसार आरामातील बदल पाहते.",
    "When several consecutive entries indicate elevated strain or a beneficiary selects “Flag for a gentle human check-in”, the system surfaces a clear, non-diagnostic decision-support prompt to the assigned counsellor.":
      "सलग नोंदींमध्ये ताण वाढल्याचे दिसल्यास किंवा लाभार्थ्याने “सौम्य मानवी संपर्कासाठी चिन्हांकित करा” निवडल्यास, प्रणाली नियुक्त समुपदेशकाला स्पष्ट, निदान नसलेली सूचना देते.",
    "Prototype Note:": "प्रोटोटाइप सूचना:",
    "In this frontend preview, trend indicators and check-in scores run on synthetic demonstration data without live ML inference.":
      "या फ्रंटएंड पूर्वदृश्यात कल आणि तपासणी गुण काल्पनिक डेमो माहितीवर आधारित आहेत; प्रत्यक्ष ML विश्लेषण चालत नाही.",
    "Technology can lower the barrier to asking for help, but healing requires compassionate human presence. Beneficiaries choose how and when they prefer to be contacted—chat, voice callback, or in-person centre visit.":
      "तंत्रज्ञानामुळे मदत मागणे सोपे होऊ शकते, पण सावरण्यासाठी संवेदनशील मानवी साथ आवश्यक आहे. लाभार्थी चॅट, फोन किंवा केंद्रातील भेट यांपैकी संपर्काचा मार्ग आणि वेळ निवडतात.",
    "Counsellors coordinate multi-agency referrals across transitional shelters, legal aid advocates, medical clinics, and community welfare desks while tracking follow-up continuity.":
      "समुपदेशक निवारे, कायदेशीर मदत, वैद्यकीय दवाखाने आणि समुदाय कल्याण सेवांमधील संदर्भ समन्वयित करतात व पाठपुराव्याचे सातत्य राखतात.",
    "ManasRaksha AI separates personal identity from well-being telemetry. Beneficiaries interact via anonymous tokens, counsellors view only their assigned case context, and district officers access strictly aggregated regional statistics.":
      "ManasRaksha AI वैयक्तिक ओळख आणि कल्याणविषयक माहिती वेगळी ठेवते. लाभार्थी अनामिक टोकन वापरतात, समुपदेशकांना नेमलेली प्रकरणेच दिसतात आणि जिल्हा अधिकाऱ्यांना फक्त एकत्रित प्रादेशिक आकडे मिळतात.",
    "Check-ins never require recounting traumatic events to access support services.":
      "सहाय्य मिळवण्यासाठी त्रासदायक घटनांचे वर्णन करणे आवश्यक नाही.",
    "Regional dashboards track capacity and intervention outcomes without personal victim names.":
      "प्रादेशिक डॅशबोर्ड वैयक्तिक नावे न दाखवता सेवा क्षमता आणि सहाय्याचे परिणाम नोंदवतात.",
    "Designed for regional inclusivity across English, Hindi, Marathi, Tamil, Bengali, and Telugu with calm, plain-language prompts.":
      "इंग्रजी, हिंदी, मराठी, तमिळ, बंगाली आणि तेलुगू भाषांतील सोप्या सूचनांसह प्रादेशिक समावेशकतेसाठी तयार.",
    "Every small check-in helps track your comfort over time.":
      "प्रत्येक छोटी कल्याण तपासणी तुमचा आराम वेळोवेळी समजून घेण्यास मदत करते.",
    "No check-ins yet": "अद्याप कल्याण तपासणी नाही",
    "Connect with a trained coordinator whenever you wish.":
      "तुम्हाला हवे तेव्हा प्रशिक्षित समन्वयकाशी संपर्क साधा.",
    "Automatically updates as you submit daily or text-based check-ins.":
      "दैनंदिन किंवा लेखी कल्याण तपासणी सादर केल्यावर हे आपोआप अद्ययावत होते.",
    "Scale 1 – 10 (Self-Reported)": "माप 1–10 (स्वतः नोंदवलेले)",
    "Review or filter your past entries at your own pace.":
      "तुमच्या सोयीनुसार मागील नोंदी पाहा किंवा गाळा.",
    "Filter check-ins by mood": "मनःस्थितीनुसार तपासण्या गाळा",
    "Your check-in timeline will appear here as soon as you save your first mood or text-based check-in.":
      "पहिली मनःस्थिती किंवा लेखी कल्याण तपासणी जतन केल्यावर तिचा क्रम येथे दिसेल.",
    "No check-ins matched your search phrase or mood filter.":
      "तुमच्या शोधाशी किंवा मनःस्थिती गाळणीशी जुळणारी तपासणी नाही.",
    "Go to Check-in Form": "कल्याण तपासणी फॉर्मवर जा",
    "Clear Filters": "गाळण्या काढा",
    "Rest": "विश्रांती",
    "Calm": "शांतता",
    "Reach out to a compassionate care coordinator on your preferred terms.":
      "तुमच्या पसंतीनुसार संवेदनशील काळजी समन्वयकाशी संपर्क साधा.",
    "Simulated callback & chat queue status.": "डेमो कॉल-बॅक आणि चॅट रांगेची स्थिती.",
    "Use the form beside this card anytime you would like to request a confidential chat or callback.":
      "गोपनीय संवाद किंवा कॉल-बॅक हवा असल्यास शेजारील फॉर्म कधीही भरा.",
    "Window": "वेळ",
    "Adjust your display prompts, register a fictional profile, or reset demo data.":
      "दाखवले जाणारे संदेश बदला, काल्पनिक प्रोफाइल नोंदवा किंवा डेमो माहिती रीसेट करा.",
    "Select portal language": "पोर्टलची भाषा निवडा",
    "Resetting...": "रीसेट होत आहे...",
    "Reset Demo Baseline": "डेमो माहिती रीसेट करा",
    "Human-led case review, follow-up status updates & intervention tracking":
      "मानवी प्रकरण पुनरावलोकन, पाठपुराव्याच्या स्थितीतील बदल आणि सहाय्य उपक्रमांचा मागोवा",
    "DEMO PREVIEW": "डेमो पूर्वावलोकन",
    "Gentle, Anonymous Check-ins": "सौम्य, अनामिक कल्याण तपासण्या",
    "Beneficiaries sign in using a pseudonymous code and record how rested, calm, or supported they feel in their preferred language.":
      "लाभार्थी टोपणनावाच्या कोडने साइन इन करतात आणि पसंतीच्या भाषेत विश्रांती, शांतता किंवा आधार कसा वाटतो ते नोंदवतात.",
    "Longitudinal Well-being Signals": "कालानुसार कल्याणाचे संकेत",
    "Consistent check-in patterns highlight early signs of fatigue or distress as non-diagnostic decision support—never an automated label.":
      "नियमित कल्याण तपासण्यांमधून थकवा किंवा तणावाची सुरुवातीची चिन्हे दिसतात. ही निदान नसलेली निर्णय-सहाय्य माहिती आहे.",
    "Human-Led Outreach & Care": "मानवी नेतृत्वाखाली संपर्क आणि काळजी",
    "Trained counsellors review flagged trends, acknowledge alerts, and coordinate empathetic callbacks, shelter, medical, or legal support.":
      "प्रशिक्षित समुपदेशक चिन्हांकित कल, सूचना तपासून सहानुभूतीपूर्ण फोन संपर्क, निवारा, वैद्यकीय किंवा कायदेशीर मदतीचा समन्वय करतात.",
    "Privacy-Preserving District Oversight": "गोपनीयता जपणारे जिल्हा निरीक्षण",
    "District officers see only de-identified aggregate metrics to allocate counsellor staffing and regional resources responsibly.":
      "समुपदेशक आणि प्रादेशिक साधनसंपत्तीचे योग्य नियोजन करण्यासाठी जिल्हा अधिकारी केवळ ओळख काढून टाकलेली एकत्रित आकडेवारी पाहतात.",
    "Trauma-Informed by Design": "संवेदनशीलता-जाणिवेने केलेली रचना",
    "Users are never forced to describe traumatic incidents. Check-ins focus on present comfort, rest, and immediate support needs.":
      "कोणालाही वेदनादायक घटना सांगण्याची सक्ती नाही. कल्याण तपासण्या सध्याचा आराम, विश्रांती आणि तातडीच्या मदतीवर लक्ष केंद्रित करतात.",
    "Multilingual Accessibility": "बहुभाषिक सुलभता",
    "Built for regional inclusivity across English, Hindi, Marathi, Tamil, Bengali, and Telugu with calm, plain-language prompts.":
      "इंग्रजी, हिंदी, मराठी, तमिळ, बंगाली आणि तेलुगूमध्ये सोप्या सूचनांसह प्रादेशिक समावेशकतेसाठी तयार केले आहे.",
    "Early Distress Decision Support": "तणावाची सुरुवातीची चिन्हे ओळखण्यासाठी निर्णय-सहाय्य",
    "Visualizes multi-day well-being trajectories so care coordinators notice quiet dips before a crisis escalates.":
      "अनेक दिवसांतील कल्याणाचे कल दाखवते, ज्यामुळे संकट वाढण्यापूर्वी काळजी समन्वयकांना घट लक्षात येते.",
    "Coordinated Follow-up Tracking": "समन्वित पाठपुराव्याचा मागोवा",
    "Counsellors log human outreach notes and track referrals across medical clinics, shelters, and legal aid cells.":
      "समुपदेशक मानवी संपर्काच्या नोंदी ठेवतात आणि वैद्यकीय केंद्रे, निवारे व कायदेशीर मदत सेवांकडे केलेल्या संदर्भांचा मागोवा घेतात.",
    "Zero-PII Aggregate Governance": "वैयक्तिक ओळख-माहितीविना एकत्रित प्रशासन",
    "Strict role separation ensures district leadership views zone capacity and completion rates without accessing individual stories.":
      "भूमिकांचे काटेकोर विभाजन जिल्हा नेतृत्वाला वैयक्तिक माहिती न देता क्षेत्राची क्षमता आणि पूर्णतेचे प्रमाण दाखवते.",
    "Unified Three-Role Ecosystem": "तीन भूमिकांची एकसंध व्यवस्था",
    "Connects survivor comfort, counsellor continuity, and district resource planning inside one cohesive, calm interface.":
      "एकाच सुसंगत, शांत इंटरफेसमध्ये लाभार्थ्यांचे कल्याण, समुपदेशकांचा सातत्यपूर्ण पाठपुरावा आणि जिल्ह्याचे साधननियोजन जोडते.",
    "Choose a stakeholder perspective to explore ManasRaksha AI. All records, charts, and notifications in this environment are synthetic demonstration data.":
      "ManasRaksha AI पाहण्यासाठी संबंधित भूमिका निवडा. येथील सर्व नोंदी, आलेख आणि सूचना हे केवळ प्रात्यक्षिकासाठी तयार केलेले काल्पनिक डेटा आहेत.",
    "Human Support & Intervention": "मानवी सहाय्य आणि हस्तक्षेप",
    "View Counsellor Workflow": "समुपदेशकांची कार्यपद्धती पहा",
    "Privacy & Safety Architecture": "गोपनीयता आणि सुरक्षिततेची रचना",
    "De-Identified District Views": "ओळख काढून टाकलेले जिल्हा दृश्य",
    "ManasRaksha AI is a trauma-informed digital well-being and early distress monitoring prototype designed to connect survivors with dignified, human-led care without invasive questioning.":
      "ManasRaksha AI हे संवेदनशीलता-जाणिवेवर आधारित डिजिटल कल्याण आणि सुरुवातीचा तणाव ओळखण्याचे प्रारूप आहे. अनावश्यक चौकशी न करता ते व्यक्तींना सन्मानपूर्वक मानवी काळजीशी जोडते.",
    "Prototype Environment • Synthetic Demonstration Data Only": "प्रात्यक्षिक वातावरण • केवळ काल्पनिक डेटा",
    "Role Selection & Demo Login": "भूमिका निवडा आणि प्रात्यक्षिकात साइन इन करा",
    "How Well-being Check-ins Work": "कल्याण तपासण्या कशा काम करतात",
    "Human-in-the-Loop Intervention": "मानवी सहभागासह हस्तक्षेप",
    "Privacy & Anonymity Architecture": "गोपनीयता आणि अनामिकतेची रचना",
    "ManasRaksha AI — Intelligent Victim Well-being and Early Distress Monitoring System.":
      "ManasRaksha AI — लाभार्थी कल्याण आणि सुरुवातीचा तणाव निरीक्षण प्रणाली.",
    "Your profile uses an anonymous token, never your legal name in analytics.":
      "तुमच्या प्रोफाइलमध्ये अनामिक टोकन वापरले जाते; विश्लेषणात तुमचे कायदेशीर नाव कधीही वापरले जात नाही.",
    "District officer dashboards only view aggregated counts across zones.":
      "जिल्हा अधिकाऱ्यांच्या डॅशबोर्डवर क्षेत्रांमधील केवळ एकत्रित आकडे दिसतात.",
    "You are never required to recount traumatic events to receive support.":
      "सहाय्य मिळवण्यासाठी तुम्हाला वेदनादायक घटनांचे वर्णन करण्याची गरज नाही.",
    "Close Registration": "नोंदणी बंद करा",
    "Sign in with an account configured for the selected role. All records are synthetic; this prototype does not verify clinical credentials.":
      "निवडलेल्या भूमिकेसाठी सेट केलेल्या खात्याने साइन इन करा. सर्व नोंदी काल्पनिक आहेत; हे प्रारूप वैद्यकीय पात्रता तपासत नाही.",
    "Self-paced & Anonymous": "स्वतःच्या गतीने आणि अनामिक",
    "Care Coordination Team": "काळजी समन्वय पथक",
    "Aggregate Oversight": "एकत्रित देखरेख",
    "Beneficiary / Survivor Portal": "लाभार्थी / पीडित सहाय्य पोर्टल",
    "Private daily check-ins, wellbeing trends, and gentle human support requests.":
      "खाजगी दैनंदिन कल्याण तपासण्या, कल्याणाचे कल आणि सौम्य मानवी सहाय्य विनंत्या.",
    "Review decision-support alerts, longitudinal check-ins, and log human follow-ups.":
      "निर्णय-सहाय्य सूचना आणि कालानुसार कल्याण तपासण्या पाहा व मानवी पाठपुरावा नोंदवा.",
    "District Nodal Officer": "जिल्हा नोडल अधिकारी",
    "Privacy-preserving regional capacity, service coordination, and aggregate reporting.":
      "गोपनीयता जपणारी प्रादेशिक क्षमता, सेवा समन्वय आणि एकत्रित अहवाल.",
    "Account:": "खाते:",
    "Enter the username for this account.": "या खात्याचे वापरकर्ता नाव लिहा.",
    "Username must be under 80 characters.": "वापरकर्ता नाव 80 अक्षरांपेक्षा कमी असावे.",
    "Password must contain at least 12 characters.": "पासवर्डमध्ये किमान 12 अक्षरे असावीत.",
    "AI Decision-Support Notice (Non-Diagnostic):": "AI निर्णय-सहाय्य सूचना (निदान नाही):",
    "Trend signals and alert tiers summarize self-reported check-in patterns to assist care prioritization. They are not clinical diagnoses or live automated predictions.":
      "कल निर्देशक आणि सूचना स्तर स्वतः नोंदवलेल्या कल्याण तपासण्यांचा सारांश देतात, ज्यामुळे मदतीचे प्राधान्य ठरवता येते. हे वैद्यकीय निदान किंवा थेट स्वयंचलित अंदाज नाहीत.",
    "Loading synthetic case queue and alerts...": "काल्पनिक प्रकरणांची यादी आणि सूचना लोड होत आहेत...",
    "Review non-diagnostic well-being signals and acknowledge outreach readiness.":
      "निदान नसलेल्या कल्याण संकेतांची तपासणी करा आणि संपर्कासाठी तयारीची पुष्टी करा.",
    "Unacknowledged": "पुष्टी बाकी",
    "All decision-support observations have been cleared.": "सर्व निर्णय-सहाय्य निरीक्षणांची तपासणी झाली आहे.",
    "Inspect Case": "प्रकरण तपासा",
    "Acknowledged": "पुष्टी केली",
    "Saving...": "जतन होत आहे...",
    "Acknowledge": "पुष्टी करा",
    "Search, filter by follow-up status or zone, and select a case to update.":
      "शोधा, पाठपुराव्याची स्थिती किंवा क्षेत्रानुसार गाळा आणि अद्ययावत करण्यासाठी प्रकरण निवडा.",
    "Search code, zone, language...": "कोड, क्षेत्र किंवा भाषा शोधा...",
    "Filter by alert tier": "सूचना स्तरानुसार गाळा",
    "Priority Follow-up": "प्राधान्य पाठपुरावा",
    "Elevated Attention": "अधिक लक्ष",
    "Gentle Check-in": "सौम्य कल्याण तपासणी",
    "Steady Progress": "स्थिर प्रगती",
    "Filter by follow-up status": "पाठपुराव्याच्या स्थितीनुसार गाळा",
    "Filter by district zone": "जिल्हा क्षेत्रानुसार गाळा",
    "Try broadening your search text or clearing one of the active filters.":
      "शोधाचा मजकूर वाढवून पाहा किंवा सक्रिय गाळण्यांपैकी एक काढा.",
    "Index": "निर्देशांक",
    "Last check-in": "शेवटची कल्याण तपासणी",
    "Age": "वय",
    "Individual Synthetic Case Overview": "वैयक्तिक काल्पनिक प्रकरणाचा आढावा",
    "Lead": "प्रमुख",
    "Well-being Trend Chart (Self-Reported)": "कल्याण कल आलेख (स्वतः नोंदवलेला)",
    "Current Index": "सध्याचा निर्देशांक",
    "Recent Check-in History": "अलीकडील कल्याण तपासण्यांचा इतिहास",
    "This newly enrolled synthetic profile has not recorded a check-in yet.":
      "या नव्या काल्पनिक प्रोफाइलमध्ये अद्याप कल्याण तपासणी नोंदलेली नाही.",
    "Log supportive outreach and care coordination updates.":
      "सहाय्यक संपर्क आणि काळजी समन्वयाच्या अद्यतनांची नोंद करा.",
    "No follow-up notes logged": "पाठपुराव्याच्या नोंदी नाहीत",
    "Add the first human outreach note above to begin documenting care continuity.":
      "काळजीतील सातत्य नोंदवण्यासाठी वर पहिली मानवी संपर्क नोंद जोडा.",
    "Next step": "पुढील पायरी",
    "Click a status pill to update simulated coordination progress.":
      "काल्पनिक समन्वयाची प्रगती बदलण्यासाठी स्थिती बटण निवडा.",
    "No active referrals linked yet": "सध्या कोणतेही सक्रिय संदर्भ जोडलेले नाहीत",
    "Partner agency linkages (counselling, shelter, legal aid) will appear here once initiated.":
      "समुपदेशन, निवारा आणि कायदेशीर मदतीसाठी भागीदार संस्थांचे संदर्भ सुरू झाल्यावर येथे दिसतील.",
    "Privacy-preserving regional metrics, capacity & service coordination":
      "गोपनीयता जपणारी प्रादेशिक आकडेवारी, क्षमता आणि सेवा समन्वय",
    "This dashboard displays de-identified counts, regional capacity, and service response trends only. Personal beneficiary identities and check-in reflections are never exposed to district oversight views.":
      "हा डॅशबोर्ड केवळ ओळख काढून टाकलेली संख्या, प्रादेशिक क्षमता आणि सेवा प्रतिसादाचे कल दाखवतो. लाभार्थ्यांची ओळख किंवा कल्याण तपासणीतील मजकूर जिल्हा देखरेखीला कधीही दिसत नाही.",
    "Loading aggregated district indicators...": "एकत्रित जिल्हा निर्देशक लोड होत आहेत...",
    "De-identified active enrollments across selected zone(s).": "निवडलेल्या क्षेत्रांतील ओळख काढून टाकलेली सक्रिय नोंदणी.",
    "Aggregate count of cases queued for counsellor outreach.": "समुपदेशक संपर्कासाठी प्रतीक्षेत असलेल्या प्रकरणांची एकत्रित संख्या.",
    "Counselling, legal aid, housing, and medical linkages closed.": "पूर्ण झालेले समुपदेशन, कायदेशीर मदत, निवारा आणि वैद्यकीय संदर्भ.",
    "Avg Well-being Index": "सरासरी कल्याण निर्देशांक",
    "Mean self-reported comfort across active district check-ins.": "जिल्ह्यातील सक्रिय कल्याण तपासण्यांमध्ये स्वतः नोंदवलेल्या आरामाची सरासरी.",
    "Filtered trajectory of completed interventions, pending follow-ups, and average well-being index.":
      "पूर्ण मदतकार्य, प्रलंबित पाठपुरावा आणि सरासरी कल्याण निर्देशांकाचा गाळलेला कल.",
    "Synthetic": "काल्पनिक",
    "Anonymized beneficiary distribution vs. completed interventions by block.": "विभागानुसार अनामिक लाभार्थ्यांचे वितरण आणि पूर्ण केलेली मदतकार्ये.",
    "Operational coverage metrics with zero individual identifiers.": "वैयक्तिक ओळख नसलेली सेवा कव्हरेज आकडेवारी.",
    "Reset the zone filter to inspect all regional blocks.": "सर्व प्रादेशिक विभाग पाहण्यासाठी क्षेत्र गाळणी रीसेट करा.",
    "Show All Zones": "सर्व क्षेत्रे दाखवा",
    "Monitor partner agency workload, response speed, and referral capacity.": "भागीदार संस्थांचे काम, प्रतिसादाचा वेग आणि संदर्भ क्षमता पाहा.",
    "Filter by service category": "सेवा प्रकारानुसार गाळा",
    "Counselling": "समुपदेशन",
    "Legal Aid": "कायदेशीर मदत",
    "Shelter & Safety": "निवारा आणि सुरक्षितता",
    "Medical Support": "वैद्यकीय मदत",
    "Helpline Desk": "हेल्पलाइन केंद्र",
    "Filter by capacity load": "क्षमतेच्या भारानुसार गाळा",
    "No service units match current filters": "सध्याच्या गाळण्यांशी सेवा केंद्र जुळत नाही",
    "Reset your search, zone, category, or capacity filters to see partner units.":
      "भागीदार केंद्रे पाहण्यासाठी शोध, क्षेत्र, प्रकार किंवा क्षमता गाळण्या रीसेट करा.",
    "Clear Service Filters": "सेवा गाळण्या काढा",
    "Avg Response": "सरासरी प्रतिसाद",
    "Generate and inspect anonymized operational briefs.": "अनामिक कार्यकारी सारांश तयार करून पाहा.",
    "De-identified summary formatted for district review committees.": "जिल्हा पुनरावलोकन समित्यांसाठी तयार केलेला ओळखरहित सारांश.",
    "Enrolled Beneficiaries (Anon)": "नोंदणीकृत लाभार्थी (अनामिक)",
    "Pending Follow-ups": "प्रलंबित पाठपुरावा",
    "No report selected": "अहवाल निवडलेला नाही",
    "Choose a brief from the report list to view its de-identified metrics.":
      "ओळखरहित आकडे पाहण्यासाठी अहवाल यादीतून सारांश निवडा.",
    "Choose the option that best reflects your moment right now. There are no wrong answers.":
      "या क्षणी तुमची स्थिती सर्वात योग्यरीत्या दर्शवणारा पर्याय निवडा. कोणतेही उत्तर चुकीचे नाही.",
    "1 = Very tired • 5 = Well rested": "1 = खूप थकलेले • 5 = छान विश्रांती",
    "1 = Unsettled • 5 = Comfortable": "1 = अस्वस्थ • 5 = आरामदायक",
    "Text-based check-in reflection": "मजकूररूप कल्याण तपासणी",
    "Optional text reflection": "ऐच्छिक मजकूर नोंद",
    "Share only what feels comfortable today": "आज तुम्हाला सोयीचे वाटेल तेवढेच सांगा",
    "Write a few sentences about how your day is going, your energy, or anything supportive you need right now...":
      "आजचा दिवस कसा जात आहे, ऊर्जा कशी आहे किंवा सध्या कोणत्या मदतीची गरज आहे याबद्दल काही वाक्ये लिहा...",
    "Write a brief thought if you wish—for example, how your morning went, what helped you rest, or anything on your mind...":
      "इच्छा असल्यास थोडक्यात लिहा—उदा. सकाळ कशी गेली, विश्रांतीसाठी काय मदत झाली किंवा मनात काय आहे...",
    "Marks this entry for human review in the counsellor demo view without sending external alerts.":
      "ही नोंद समुपदेशकाच्या डेमो दृश्यात मानवी तपासणीसाठी चिन्हांकित होते; बाहेर कोणतीही सूचना पाठवली जात नाही.",
    "Saving Check-in...": "कल्याण तपासणी जतन होत आहे...",
    "e.g., Schedule legal aid orientation on Dec 15": "उदा., 15 डिसेंबरला कायदेशीर मदत परिचय ठरवा",
    "Document empathetic outreach outcomes, beneficiary preferences, and support coordination...":
      "सहानुभूतीपूर्ण संपर्काचे परिणाम, लाभार्थ्यांची पसंती आणि मदत समन्वय नोंदवा...",
    "Saved in the demo workspace for": "डेमो कार्यस्थळात यांच्यासाठी जतन केले:",
    "Saving Note...": "नोंद जतन होत आहे...",
    "Add Follow-up Note": "पाठपुराव्याची नोंद जोडा",
    "Morning (9 AM - 12 PM)": "सकाळ (9 ते 12)",
    "Afternoon (12 PM - 4 PM)": "दुपार (12 ते 4)",
    "Evening (4 PM - 8 PM)": "संध्याकाळ (4 ते 8)",
    "As soon as possible": "शक्य तितक्या लवकर",
    "e.g., Prefer female counsellor, or would like help with shelter/welfare paperwork.":
      "उदा., महिला समुपदेशक पसंत आहे किंवा निवारा/कल्याण कागदपत्रांसाठी मदत हवी आहे.",
    "Demo mode: records this request in the synthetic queue without sending external alerts.":
      "डेमो मोड: ही विनंती काल्पनिक यादीत नोंदवली जाईल; बाह्य सूचना पाठवली जाणार नाही.",
    "Saving Request...": "विनंती जतन होत आहे...",
    "Anonymous profile created for": "यांच्यासाठी अनामिक प्रोफाइल तयार केले:",
    "Unable to create fictional demo profile right now.": "सध्या काल्पनिक डेमो प्रोफाइल तयार करता आले नाही.",
    "Create a pseudonymous demonstration profile without providing any legal name, address, or phone number.":
      "कायदेशीर नाव, पत्ता किंवा दूरध्वनी क्रमांक न देता टोपणनावाचे प्रात्यक्षिक प्रोफाइल तयार करा.",
    "e.g., Willow-204 or Starling-11": "उदा., Willow-204 किंवा Starling-11",
    "Generates a fresh anonymous account code and initializes an empty check-in history. Save the code and password to sign in again.":
      "नवीन अनामिक खाते कोड तयार करून रिकामा कल्याण तपासणी इतिहास सुरू करतो. पुन्हा साइन इन करण्यासाठी कोड आणि पासवर्ड जतन करा.",
  },
  Tamil: {
    "Victim Support Portal": "பயனாளர் ஆதரவு தளம்",
    "Private, gentle daily well-being check-ins & support access":
      "தனிப்பட்ட தினசரி நலன் பதிவு மற்றும் ஆதரவு",
    "Synthetic Demo Data": "செயற்கை விளக்கத் தரவு",
    "New Fictional Profile": "புதிய கற்பனை சுயவிவரம்",
    "Anonymous Profile Active": "அடையாளமற்ற சுயவிவரம் செயல்பாட்டில் உள்ளது",
    "Anonymous Code": "அடையாளமற்ற குறியீடு",
    "Region Tag": "பகுதி",
    "Assigned Team": "ஒதுக்கப்பட்ட குழு",
    "Preferred Language": "விருப்ப மொழி",
    "Recorded Check-ins": "பதிவுசெய்த நலன் பதிவுகள்",
    "Average Comfort Index": "சராசரி நலக் குறியீடு",
    "Human Support Requests": "மனித ஆதரவு கோரிக்கைகள்",
    "Daily & Text-Based Well-being Check-in": "தினசரி மற்றும் எழுத்து நலன் பதிவு",
    "Select how you feel today or submit a text-based reflection in":
      "இன்று உங்கள் உணர்வைத் தேர்ந்தெடுக்கவும் அல்லது இந்த மொழியில் எழுதிப் பகிரவும்:",
    "Gentle & Optional": "மென்மையானது மற்றும் விருப்பத்தேர்வு",
    "Personal Well-being Trend": "தனிப்பட்ட நலன் போக்கு",
    "Previous Check-in History": "முந்தைய நலன் பதிவுகள்",
    "Search reflections...": "பகிர்வுகளைத் தேடுங்கள்...",
    "All Moods": "அனைத்து மனநிலைகளும்",
    "Text Check-in": "எழுத்து நலன் பதிவு",
    "Support Flagged": "ஆதரவுக்குக் குறிக்கப்பட்டது",
    "Request Human Support": "மனித ஆதரவைக் கோருங்கள்",
    "Your Support Requests": "உங்கள் ஆதரவு கோரிக்கைகள்",
    "Preferred Language, Privacy & Demo Controls":
      "விருப்ப மொழி, தனியுரிமை மற்றும் விளக்கக் கட்டுப்பாடுகள்",
    "Portal Language Preference": "தள மொழி விருப்பம்",
    "Choose the language you are most comfortable reading and writing in.":
      "படிக்கவும் எழுதவும் உங்களுக்கு வசதியான மொழியைத் தேர்ந்தெடுக்கவும்.",
    "Register New Fictional Profile": "புதிய கற்பனை சுயவிவரத்தைப் பதிவு செய்யுங்கள்",
    "Trauma-Informed Privacy Guarantees": "உணர்வுபூர்வமான தனியுரிமை உறுதிகள்",
    "Retry": "மீண்டும் முயற்சி",
    "Dismiss": "நீக்கு",
    "Loading your anonymous well-being workspace...":
      "உங்கள் அடையாளமற்ற நலன் பணியிடம் ஏற்றப்படுகிறது...",
    "Welcome & Overview": "வரவேற்பும் மேலோட்டமும்",
    "Daily Check-in": "தினசரி நலன் பதிவு",
    "Well-being Trends": "நலன் போக்குகள்",
    "Check-in History": "நலன் பதிவு வரலாறு",
    "Human Support": "மனித ஆதரவு",
    "Language & Profile": "மொழி மற்றும் சுயவிவரம்",
    "Switch Demo Portal": "விளக்கத் தளத்தை மாற்றுங்கள்",
    "Public Overview": "பொது மேலோட்டம்",
    "Switch Role / Exit Demo": "பங்கை மாற்று / விளக்கத்திலிருந்து வெளியேறு",
    "Select website language": "இணையதள மொழியைத் தேர்ந்தெடுக்கவும்",
    "Victim Portal": "பயனாளர் தளம்",
    "Counsellor": "ஆலோசகர்",
    "District Officer": "மாவட்ட அலுவலர்",
    "Demo Session": "விளக்க அமர்வு",
    "Workspace": "பணியிடம்",
    "Counsellor Workspace": "ஆலோசகர் பணியிடம்",
    "District Officer Portal": "மாவட்ட அலுவலர் தளம்",
    "Counsellor Overview": "ஆலோசகர் மேலோட்டம்",
    "District Overview": "மாவட்ட மேலோட்டம்",
    "Geographical Zones": "புவியியல் பகுதிகள்",
    "Service Coordination": "சேவை ஒருங்கிணைப்பு",
    "Aggregate Reports": "தொகுக்கப்பட்ட அறிக்கைகள்",
    "Alerts to Acknowledge": "உறுதிப்படுத்த வேண்டிய எச்சரிக்கைகள்",
    "Alert Review Queue": "எச்சரிக்கை ஆய்வுப் பட்டியல்",
    "Cases & Follow-ups": "வழக்குகள் மற்றும் தொடர் நடவடிக்கைகள்",
    "Case Detail View": "வழக்கு விவரம்",
    "Alert Review & Acknowledgement": "எச்சரிக்கை ஆய்வும் உறுதிப்படுத்தலும்",
    "Synthetic Case Directory": "கற்பனை வழக்குப் பட்டியல்",
    "Active Synthetic Cases": "செயலில் உள்ள கற்பனை வழக்குகள்",
    "Follow-up Status": "தொடர் நடவடிக்கை நிலை",
    "Pending Follow-up": "தொடர் நடவடிக்கை நிலுவையில்",
    "All Zones": "அனைத்து பகுதிகளும்",
    "No active alerts": "செயலில் உள்ள எச்சரிக்கைகள் இல்லை",
    "No matching synthetic cases": "பொருந்தும் கற்பனை வழக்குகள் இல்லை",
    "No check-ins submitted yet": "இதுவரை நலன் பதிவு சமர்ப்பிக்கப்படவில்லை",
    "Human Follow-up Notes": "மனிதர் மேற்கொண்ட தொடர் நடவடிக்கைக் குறிப்புகள்",
    "Intervention Tracking": "உதவி நடவடிக்கைக் கண்காணிப்பு",
    "Registered Beneficiaries": "பதிவுசெய்த பயனாளர்கள்",
    "Aggregated District-Level Trends": "மாவட்ட அளவிலான தொகுக்கப்பட்ட போக்குகள்",
    "Geographical Distribution": "புவியியல் பகிர்வு",
    "Zone-Level Aggregate Summary": "பகுதி அளவிலான தொகுப்புச் சுருக்கம்",
    "Service Coordination Tracking": "சேவை ஒருங்கிணைப்புக் கண்காணிப்பு",
    "District Reports Interface": "மாவட்ட அறிக்கை இடைமுகம்",
    "Selected Report Preview": "தேர்ந்தெடுத்த அறிக்கை முன்னோட்டம்",
    "Demo Access Portal": "விளக்க அணுகல் தளம்",
    "Role Selection & Demo Sign-In": "பங்கைத் தேர்ந்தெடுத்து விளக்கத்தில் உள்நுழையவும்",
    "Account Username": "கணக்கு பயனர்பெயர்",
    "Account Password": "கணக்கு கடவுச்சொல்",
    "Enter Demo Workspace": "விளக்கப் பணியிடத்திற்குச் செல்லவும்",
    "No check-ins recorded yet": "இதுவரை நலன் பதிவு எதுவும் இல்லை",
    "No matching check-in entries": "பொருந்தும் நலன் பதிவுகள் இல்லை",
    "No support requests queued": "ஆதரவு கோரிக்கைகள் வரிசையில் இல்லை",
    "Preferred way to connect": "தொடர்புகொள்ள விருப்பமான வழி",
    "Comfortable time window": "வசதியான நேரம்",
    "Confidential Chat": "ரகசிய உரையாடல்",
    "Voice Callback": "தொலைபேசி வழி மீண்டும் அழைப்பு",
    "Support Centre Visit": "ஆதரவு மைய வருகை",
    "Save Daily Check-in": "தினசரி நலன் பதிவைச் சேமிக்கவும்",
    "Submit Text Check-in": "எழுத்து நலன் பதிவைச் சமர்ப்பிக்கவும்",
    "Preferred language updated.": "விருப்ப மொழி புதுப்பிக்கப்பட்டது.",
    "Could not update language preference.": "மொழி விருப்பத்தைப் புதுப்பிக்க முடியவில்லை.",
    "Authentication is required.": "உள்நுழைவு அவசியம்.",
    "Compassionate Support. Safer Futures.": "அன்பான ஆதரவு. பாதுகாப்பான எதிர்காலம்.",
    "How It Works": "இது எவ்வாறு செயல்படுகிறது",
    "Capabilities": "திறன்கள்",
    "Well-being Model": "நலவாழ்வு மாதிரி",
    "Human Care": "மனிதப் பராமரிப்பு",
    "Privacy": "தனியுரிமை",
    "Demo Login": "விளக்க உள்நுழைவு",
    "Open Demo Login": "விளக்க உள்நுழைவைத் திறக்கவும்",
    "Three Role Portals": "மூன்று பங்கு தளங்கள்",
    "Role-Based Care Architecture": "பங்கு அடிப்படையிலான பராமரிப்பு அமைப்பு",
    "Core Capabilities": "முக்கிய திறன்கள்",
    "Built for calm accessibility and institutional trust":
      "எளிய அணுகலுக்கும் நிறுவன நம்பிக்கைக்கும் உருவாக்கப்பட்டது",
    "Well-being Monitoring Model": "நலவாழ்வு கண்காணிப்பு மாதிரி",
    "Decision support, never automated diagnosis": "முடிவெடுக்க உதவி; தானியங்கி நோயறிதல் இல்லை",
    "Every signal connects to real human care teams":
      "ஒவ்வொரு அறிகுறியும் உண்மையான மனிதப் பராமரிப்புக் குழுவுடன் இணைகிறது",
    "Protected anonymity at every layer": "ஒவ்வொரு நிலையிலும் பாதுகாக்கப்பட்ட அடையாளமின்மை",
    "No Forced Incident Recall": "நிகழ்வுகளை நினைவுகூர வற்புறுத்தல் இல்லை",
    "All Categories": "அனைத்து வகைகளும்",
    "All Capacities": "அனைத்து திறன் நிலைகளும்",
    "Available": "கிடைக்கிறது",
    "Moderate Load": "மிதமான பணிச்சுமை",
    "High Load": "அதிக பணிச்சுமை",
    "Active": "செயலில் உள்ளது",
    "Completed": "நிறைவடைந்தது",
    "Generate Snapshot": "சுருக்கத்தை உருவாக்கவும்",
    "Preview Brief": "சுருக்கத்தை முன்னோட்டமிடவும்",
    "Current Filtered Aggregate Figures": "தற்போதைய வடிகட்டிய தொகுக்கப்பட்ட எண்ணிக்கைகள்",
    "Interventions Completed": "நிறைவு செய்த உதவி நடவடிக்கைகள்",
    "Follow-ups Pending": "தொடர் நடவடிக்கைகள் நிலுவையில்",
    "Avg Well-being (0-10)": "சராசரி நலவாழ்வு (0–10)",
    "Well-being Index": "நலவாழ்வுக் குறியீடு",
    "Registered Beneficiaries (Anon)": "பதிவுசெய்த பயனாளர்கள் (அடையாளமற்றவர்கள்)",
    "Checking your sign-in...": "உங்கள் உள்நுழைவு சரிபார்க்கப்படுகிறது...",
    "Never required to describe incidents": "நிகழ்வுகளை விவரிக்க வேண்டியதில்லை",
    "How rested did you feel?": "உங்களுக்கு எவ்வளவு ஓய்வாக இருந்தது?",
    "Sense of calm & safety today": "இன்றைய அமைதி மற்றும் பாதுகாப்பு உணர்வு",
    "Flag for a gentle human check-in": "மென்மையான மனிதத் தொடர்புக்குக் குறிக்கவும்",
    "Search service unit...": "சேவை மையத்தைத் தேடுங்கள்...",
    "All Signal Tiers": "அனைத்து அறிகுறி நிலைகளும்",
    "All Follow-up States": "அனைத்து தொடர் நடவடிக்கை நிலைகளும்",
    "All District Zones": "அனைத்து மாவட்டப் பகுதிகளும்",
    "Filter dashboard by timeframe": "கால அளவின்படி பலகையை வடிகட்டவும்",
    "Filter dashboard by geographical zone": "புவியியல் பகுதியின்படி பலகையை வடிகட்டவும்",
    "Last 6 Months": "கடந்த 6 மாதங்கள்",
    "Last 3 Months": "கடந்த 3 மாதங்கள்",
    "Current Month": "நடப்பு மாதம்",
    "Strict Aggregate Privacy Boundary:": "தொகுக்கப்பட்ட தகவலுக்கான கடுமையான தனியுரிமை வரம்பு:",
    "No zones selected": "பகுதிகள் எதுவும் தேர்ந்தெடுக்கப்படவில்லை",
    "Zone": "பகுதி",
    "Enrolled": "பதிவுசெய்தவர்கள்",
    "Adherence": "தொடர்ச்சி",
    "Pending": "நிலுவையில்",
    "Avg Index": "சராசரிக் குறியீடு",
    "Generating...": "உருவாக்கப்படுகிறது...",
    "Export JSON (Anon)": "அடையாளமற்ற JSON-ஐ ஏற்றுமதி செய்யவும்",
    "Preferred Support Mode": "விருப்பமான ஆதரவு முறை",
    "Fictional Alias / Pseudonym": "கற்பனைப் பெயர் / புனைப்பெயர்",
    "Age Group": "வயதுப் பிரிவு",
    "District Zone (Demo)": "மாவட்டப் பகுதி (விளக்கம்)",
    "Register & Open Portal": "பதிவுசெய்து தளத்தைத் திறக்கவும்",
    "Protected Demo Sign-In:": "பாதுகாப்பான விளக்க உள்நுழைவு:",
    "Role Demo Sign-In": "பங்கு விளக்க உள்நுழைவு",
    "Register Fictional Beneficiary": "கற்பனை பயனாளரைப் பதிவுசெய்யவும்",
    "1. Select a Demo Portal Role": "1. விளக்கத் தளப் பங்கைத் தேர்ந்தெடுக்கவும்",
    "Continuing as": "இந்தப் பங்கில் தொடர்கிறீர்கள்:",
    "Opening Workspace...": "பணியிடம் திறக்கப்படுகிறது...",
    "Unable to authenticate this account.": "இந்தக் கணக்கைச் சரிபார்க்க முடியவில்லை.",
    "Outreach Mode": "தொடர்புகொள்ளும் முறை",
    "Planned Next Step": "திட்டமிட்ட அடுத்த படி",
    "Human Follow-up Observation": "மனிதத் தொடர் நடவடிக்கைக் குறிப்பு",
    "Phone Check-in": "தொலைபேசி நலவாழ்வுப் பதிவு",
    "In-Person Session": "நேரடி சந்திப்பு",
    "Secure Message": "பாதுகாப்பான செய்தி",
    "Care Plan Review": "பராமரிப்புத் திட்ட ஆய்வு",
    "Anything you would like the care coordinator to know (optional)":
      "பராமரிப்பு ஒருங்கிணைப்பாளரிடம் தெரிவிக்க விரும்புவது (விருப்பம்)",
    "Anonymous Beneficiary Registration (Fictional Data)": "அடையாளமற்ற பயனாளர் பதிவு (கற்பனைத் தரவு)",
    "Zero PII Required": "தனிப்பட்ட அடையாளத் தகவல் தேவையில்லை",
    "Creating Profile...": "சுயவிவரம் உருவாக்கப்படுகிறது...",
    "Counsellor Dashboard": "ஆலோசகர் பலகை",
    "District Officer Dashboard": "மாவட்ட அலுவலர் பலகை",
    "Care Principles": "பராமரிப்புக் கொள்கைகள்",
    "Platform Portals": "தள நுழைவுகள்",
    "AI assists human judgement; it never replaces care teams.":
      "AI மனித முடிவெடுப்புக்கு உதவும்; பராமரிப்புக் குழுக்களுக்கு மாற்றாகாது.",
    "Demo UI only. No active AI diagnostics or external notifications are connected.":
      "விளக்க UI மட்டுமே. செயலில் உள்ள AI நோயறிதலோ வெளிப்புற அறிவிப்புகளோ இணைக்கப்படவில்லை.",
    "ManasRaksha AI • Trauma-Informed Well-being Platform": "ManasRaksha AI • உணர்வுபூர்வ நலவாழ்வுத் தளம்",
    "Explore Interactive Demo": "ஊடாடும் விளக்கத்தைப் பாருங்கள்",
    "Open Victim Support Portal": "பயனாளர் ஆதரவு தளத்தைத் திறக்கவும்",
    "Anonymous beneficiary codes": "அடையாளமற்ற பயனாளர் குறியீடுகள்",
    "Non-diagnostic AI decision support": "நோயறிதல் செய்யாத AI முடிவு ஆதரவு",
    "Synthetic demo data only": "கற்பனை விளக்கத் தரவு மட்டுமே",
    "Jump directly into any workspace or use the guided role selector.":
      "எந்தப் பணியிடத்திற்கும் நேரடியாகச் செல்லுங்கள் அல்லது வழிகாட்டப்பட்ட பங்கைத் தேர்ந்தெடுக்கவும்.",
    "Anonymous check-ins, mood trends & human callback": "அடையாளமற்ற நலப் பதிவுகள், மனநிலைப் போக்குகள் மற்றும் மனிதத் தொலைபேசி அழைப்பு",
    "Alert review, case trends & follow-up notes": "எச்சரிக்கை ஆய்வு, வழக்குப் போக்குகள் மற்றும் தொடர் நடவடிக்கைக் குறிப்புகள்",
    "De-identified zone analytics & service capacity": "அடையாளம் நீக்கிய பகுதி விவரங்கள் மற்றும் சேவைத் திறன்",
    "Dignified continuity from daily check-in to coordinated care":
      "தினசரி நலப் பதிவிலிருந்து ஒருங்கிணைந்த பராமரிப்பு வரை கண்ணியமான தொடர்ச்சி",
    "Designed in alignment with trauma-informed healthcare principles, every interaction minimizes friction while keeping trained humans at the centre of every care decision.":
      "உணர்வுபூர்வ சுகாதாரக் கொள்கைகளுக்கு ஏற்ப வடிவமைக்கப்பட்டது. ஒவ்வொரு தொடர்பும் எளிமையாகவும், பராமரிப்பு முடிவுகளில் பயிற்சி பெற்ற மனிதர்களை மையமாகவும் கொண்டுள்ளது.",
    "Survivors check in using gentle mood descriptors, sleep rest ratings, and optional brief reflections. Instead of clinical interrogation, ManasRaksha AI focuses on longitudinal shifts in comfort and rest.":
      "எளிய மனநிலைத் தேர்வுகள், தூக்க ஓய்வு மதிப்பீடுகள் மற்றும் விருப்பக் குறிப்புகள் மூலம் பயனாளர்கள் தங்கள் நிலையைப் பதிவு செய்கிறார்கள். மருத்துவ விசாரணைக்குப் பதிலாக, காலப்போக்கில் ஏற்படும் மாற்றங்களில் ManasRaksha AI கவனம் செலுத்துகிறது.",
    "When several consecutive entries indicate elevated strain or a beneficiary selects “Flag for a gentle human check-in”, the system surfaces a clear, non-diagnostic decision-support prompt to the assigned counsellor.":
      "தொடர்ச்சியான பதிவுகளில் மனஅழுத்தம் அதிகரிப்பதாகத் தெரிந்தாலோ, பயனாளர் “மென்மையான மனிதத் தொடர்புக்குக் குறிக்கவும்” என்பதைத் தேர்ந்தெடுத்தாலோ, அமைப்பு நியமிக்கப்பட்ட ஆலோசகருக்கு தெளிவான, நோயறிதல் அல்லாத அறிவுறுத்தலைக் காட்டும்.",
    "Prototype Note:": "முன்மாதிரிக் குறிப்பு:",
    "In this frontend preview, trend indicators and check-in scores run on synthetic demonstration data without live ML inference.":
      "இந்த முன்முனைப் பார்வையில் போக்குக் குறியீடுகளும் நலப் பதிவு மதிப்பெண்களும் கற்பனைத் தரவைப் பயன்படுத்துகின்றன; நேரடி ML கணிப்பு இல்லை.",
    "Technology can lower the barrier to asking for help, but healing requires compassionate human presence. Beneficiaries choose how and when they prefer to be contacted—chat, voice callback, or in-person centre visit.":
      "உதவி கேட்பதைத் தொழில்நுட்பம் எளிதாக்கலாம்; ஆனால் மீண்டுவர அன்பான மனித ஆதரவு தேவை. உரையாடல், தொலைபேசி அழைப்பு அல்லது மையச் சந்திப்பு ஆகியவற்றில் எப்போது, எவ்வாறு தொடர்புகொள்வது என்பதை பயனாளர்கள் தேர்ந்தெடுக்கிறார்கள்.",
    "Counsellors coordinate multi-agency referrals across transitional shelters, legal aid advocates, medical clinics, and community welfare desks while tracking follow-up continuity.":
      "ஆலோசகர்கள் தங்குமிடங்கள், சட்ட உதவி, மருத்துவமனைகள் மற்றும் சமூக நலச் சேவைகளுக்கான பரிந்துரைகளை ஒருங்கிணைத்து, தொடர் உதவியையும் கண்காணிக்கிறார்கள்.",
    "ManasRaksha AI separates personal identity from well-being telemetry. Beneficiaries interact via anonymous tokens, counsellors view only their assigned case context, and district officers access strictly aggregated regional statistics.":
      "ManasRaksha AI தனிப்பட்ட அடையாளத்தை நலவாழ்வுத் தகவலிலிருந்து பிரிக்கிறது. பயனாளர்கள் அடையாளமற்ற குறியீடுகளைப் பயன்படுத்துகிறார்கள்; ஆலோசகர்கள் தங்களுக்கு ஒதுக்கப்பட்ட வழக்குகளை மட்டுமே பார்க்கிறார்கள்; மாவட்ட அலுவலர்கள் தொகுக்கப்பட்ட புள்ளிவிவரங்களை மட்டுமே அணுகுகிறார்கள்.",
    "Check-ins never require recounting traumatic events to access support services.":
      "ஆதரவைப் பெற நலப் பதிவுகளில் வேதனையான நிகழ்வுகளை விவரிக்க வேண்டியதில்லை.",
    "Regional dashboards track capacity and intervention outcomes without personal victim names.":
      "தனிப்பட்ட பெயர்களின்றி சேவைத் திறனையும் உதவி விளைவுகளையும் வட்டாரப் பலகைகள் கண்காணிக்கின்றன.",
    "Designed for regional inclusivity across English, Hindi, Marathi, Tamil, Bengali, and Telugu with calm, plain-language prompts.":
      "ஆங்கிலம், இந்தி, மராத்தி, தமிழ், வங்காளம் மற்றும் தெலுங்கில் எளிய அறிவுறுத்தல்களுடன் பிராந்திய உள்ளடக்கத்திற்காக உருவாக்கப்பட்டது.",
    "Every small check-in helps track your comfort over time.":
      "ஒவ்வொரு சிறிய நலப் பதிவும் காலப்போக்கில் உங்கள் நலனைப் புரிந்துகொள்ள உதவும்.",
    "No check-ins yet": "இதுவரை நலப் பதிவுகள் இல்லை",
    "Connect with a trained coordinator whenever you wish.":
      "நீங்கள் விரும்பும் போது பயிற்சி பெற்ற ஒருங்கிணைப்பாளரைத் தொடர்புகொள்ளுங்கள்.",
    "Automatically updates as you submit daily or text-based check-ins.":
      "தினசரி அல்லது எழுத்து நலப் பதிவுகளைச் சமர்ப்பிக்கும்போது இது தானாகப் புதுப்பிக்கப்படும்.",
    "Scale 1 – 10 (Self-Reported)": "அளவு 1–10 (சுயமாகப் பதிவு செய்தது)",
    "Review or filter your past entries at your own pace.":
      "உங்கள் வசதிக்கேற்ப முந்தைய பதிவுகளைப் பார்வையிடவும் அல்லது வடிகட்டவும்.",
    "Filter check-ins by mood": "மனநிலைப்படி நலப் பதிவுகளை வடிகட்டுங்கள்",
    "Your check-in timeline will appear here as soon as you save your first mood or text-based check-in.":
      "முதல் மனநிலை அல்லது எழுத்து நலப் பதிவைச் சேமித்ததும் அதன் வரிசை இங்கே தோன்றும்.",
    "No check-ins matched your search phrase or mood filter.":
      "உங்கள் தேடலுக்கும் மனநிலை வடிகட்டிக்கும் பொருந்தும் பதிவுகள் இல்லை.",
    "Go to Check-in Form": "நலப் பதிவு படிவத்திற்குச் செல்லுங்கள்",
    "Clear Filters": "வடிகட்டிகளை நீக்குங்கள்",
    "Rest": "ஓய்வு",
    "Calm": "அமைதி",
    "Reach out to a compassionate care coordinator on your preferred terms.":
      "உங்கள் விருப்பத்திற்கேற்ப அக்கறையுள்ள பராமரிப்பு ஒருங்கிணைப்பாளரைத் தொடர்புகொள்ளுங்கள்.",
    "Simulated callback & chat queue status.": "விளக்க அழைப்பு மற்றும் உரையாடல் வரிசை நிலை.",
    "Use the form beside this card anytime you would like to request a confidential chat or callback.":
      "ரகசிய உரையாடல் அல்லது மீண்டும் அழைப்பு வேண்டுமெனில் அருகிலுள்ள படிவத்தைப் பயன்படுத்துங்கள்.",
    "Window": "நேரம்",
    "Adjust your display prompts, register a fictional profile, or reset demo data.":
      "காட்டப்படும் அறிவுறுத்தல்களை மாற்றவும், கற்பனை சுயவிவரத்தைப் பதிவு செய்யவும் அல்லது விளக்கத் தரவை மீட்டமைக்கவும்.",
    "Select portal language": "தள மொழியைத் தேர்ந்தெடுக்கவும்",
    "Resetting...": "மீட்டமைக்கப்படுகிறது...",
    "Reset Demo Baseline": "விளக்கத் தரவை மீட்டமைக்கவும்",
    "ManasRaksha AI is an intelligent victim well-being and early distress monitoring platform designed to help survivors check in safely, empower counsellors with thoughtful decision support, and guide district care coordination without exposing personal identities.":
      "ManasRaksha AI என்பது நலவாழ்வு மற்றும் தொடக்க மனஅழுத்தத்தைக் கண்காணிக்கும் அறிவார்ந்த தளம். இது பயனாளர்கள் பாதுகாப்பாகப் பதிவு செய்யவும், ஆலோசகர்கள் ஆதரிக்கவும், அடையாளம் வெளிப்படாமல் மாவட்டப் பராமரிப்பை ஒருங்கிணைக்கவும் உதவுகிறது.",
    "Human-led case review, follow-up status updates & intervention tracking":
      "மனிதர் வழிநடத்தும் வழக்கு ஆய்வு, தொடர் நடவடிக்கை நிலை மாற்றங்கள் மற்றும் உதவிக் கண்காணிப்பு",
    "Sign in with an account configured for the selected role. All records are synthetic; this prototype does not verify clinical credentials.":
      "தேர்ந்தெடுத்த பங்கிற்காக அமைக்கப்பட்ட கணக்கில் உள்நுழையவும். பதிவுகள் அனைத்தும் கற்பனைத் தரவுகள்; இந்த மாதிரி மருத்துவத் தகுதிகளைச் சரிபார்ப்பதில்லை.",
    "Self-paced & Anonymous": "உங்கள் விருப்பப்படி, அடையாளமின்றி",
    "Care Coordination Team": "பராமரிப்பு ஒருங்கிணைப்புக் குழு",
    "Aggregate Oversight": "தொகுப்புத் தரவு மேற்பார்வை",
    "Beneficiary / Survivor Portal": "பயனாளர் / உயிர்பிழைத்தோர் தளம்",
    "Private daily check-ins, wellbeing trends, and gentle human support requests.":
      "தனிப்பட்ட தினசரி நலப் பதிவுகள், நலவாழ்வுப் போக்குகள், மென்மையான மனித ஆதரவுக் கோரிக்கைகள்.",
    "Review decision-support alerts, longitudinal check-ins, and log human follow-ups.":
      "முடிவெடுப்பு ஆதரவு எச்சரிக்கைகளையும் தொடர்ச்சியான நலப் பதிவுகளையும் ஆய்வு செய்து மனிதத் தொடர் நடவடிக்கைகளைப் பதிவு செய்யவும்.",
    "District Nodal Officer": "மாவட்ட ஒருங்கிணைப்பு அலுவலர்",
    "Privacy-preserving regional capacity, service coordination, and aggregate reporting.":
      "தனியுரிமை காக்கும் வட்டாரச் சேவைத் திறன், சேவை ஒருங்கிணைப்பு, தொகுக்கப்பட்ட அறிக்கைகள்.",
    "Account:": "கணக்கு:",
    "Enter the username for this account.": "இந்தக் கணக்கின் பயனர்பெயரை உள்ளிடவும்.",
    "Username must be under 80 characters.": "பயனர்பெயர் 80 எழுத்துகளுக்குள் இருக்க வேண்டும்.",
    "Password must contain at least 12 characters.": "கடவுச்சொல்லில் குறைந்தது 12 எழுத்துகள் இருக்க வேண்டும்.",
    "AI Decision-Support Notice (Non-Diagnostic):": "AI முடிவெடுப்பு ஆதரவு அறிவிப்பு (நோயறிதல் அல்ல):",
    "Trend signals and alert tiers summarize self-reported check-in patterns to assist care prioritization. They are not clinical diagnoses or live automated predictions.":
      "பராமரிப்புக்கு முன்னுரிமை அளிக்க, பயனர்கள் பதிவு செய்த நலப் போக்குகளையும் எச்சரிக்கை நிலைகளையும் சுருக்கமாகக் காட்டுகிறது. இவை மருத்துவ நோயறிதலோ நேரடி தானியங்கி கணிப்போ அல்ல.",
    "Loading synthetic case queue and alerts...": "கற்பனை வழக்குப் பட்டியலும் எச்சரிக்கைகளும் ஏற்றப்படுகின்றன...",
    "Review non-diagnostic well-being signals and acknowledge outreach readiness.":
      "நோயறிதல் அல்லாத நலவாழ்வு அறிகுறிகளை ஆய்ந்து, தொடர்புகொள்வதற்கான தயார்நிலையை உறுதிப்படுத்தவும்.",
    "Unacknowledged": "உறுதிப்படுத்தப்படாதவை",
    "All decision-support observations have been cleared.": "முடிவெடுப்பு ஆதரவு அறிகுறிகள் அனைத்தும் ஆய்வு செய்யப்பட்டன.",
    "Inspect Case": "வழக்கை ஆய்வு செய்யவும்",
    "Acknowledged": "உறுதிப்படுத்தப்பட்டது",
    "Saving...": "சேமிக்கப்படுகிறது...",
    "Acknowledge": "உறுதிப்படுத்தவும்",
    "Search, filter by follow-up status or zone, and select a case to update.":
      "தேடுங்கள், தொடர் நடவடிக்கை நிலை அல்லது பகுதியால் வடிகட்டி, புதுப்பிக்க ஒரு வழக்கைத் தேர்ந்தெடுங்கள்.",
    "Search code, zone, language...": "குறியீடு, பகுதி அல்லது மொழியைத் தேடுங்கள்...",
    "Filter by alert tier": "எச்சரிக்கை நிலையால் வடிகட்டவும்",
    "Priority Follow-up": "முன்னுரிமை தொடர் நடவடிக்கை",
    "Elevated Attention": "கூடுதல் கவனம்",
    "Gentle Check-in": "மென்மையான நலப் பதிவு",
    "Steady Progress": "நிலையான முன்னேற்றம்",
    "Filter by follow-up status": "தொடர் நடவடிக்கை நிலையால் வடிகட்டவும்",
    "Filter by district zone": "மாவட்டப் பகுதியால் வடிகட்டவும்",
    "Try broadening your search text or clearing one of the active filters.":
      "தேடலை விரிவுபடுத்தவும் அல்லது செயலில் உள்ள வடிகட்டிகளில் ஒன்றை நீக்கவும்.",
    "Index": "குறியீடு",
    "Last check-in": "கடைசி நலப் பதிவு",
    "Age": "வயது",
    "Individual Synthetic Case Overview": "தனிப்பட்ட கற்பனை வழக்கு மேலோட்டம்",
    "Lead": "பொறுப்பாளர்",
    "Well-being Trend Chart (Self-Reported)": "நலவாழ்வுப் போக்கு வரைபடம் (சுயப் பதிவு)",
    "Current Index": "தற்போதைய குறியீடு",
    "Recent Check-in History": "சமீபத்திய நலப் பதிவுகள்",
    "This newly enrolled synthetic profile has not recorded a check-in yet.":
      "புதிதாகச் சேர்க்கப்பட்ட இந்தக் கற்பனை சுயவிவரத்தில் நலப் பதிவு எதுவும் இல்லை.",
    "Log supportive outreach and care coordination updates.":
      "ஆதரவான தொடர்பு மற்றும் பராமரிப்பு ஒருங்கிணைப்பு புதுப்பிப்புகளைப் பதிவு செய்யவும்.",
    "No follow-up notes logged": "தொடர் நடவடிக்கைக் குறிப்புகள் இல்லை",
    "Add the first human outreach note above to begin documenting care continuity.":
      "பராமரிப்புத் தொடர்ச்சியைப் பதிவு செய்ய மேலே முதல் மனிதத் தொடர்புக் குறிப்பைச் சேர்க்கவும்.",
    "Next step": "அடுத்த படி",
    "Click a status pill to update simulated coordination progress.":
      "கற்பனை ஒருங்கிணைப்பு முன்னேற்றத்தைப் புதுப்பிக்க நிலை பொத்தானைத் தேர்ந்தெடுக்கவும்.",
    "No active referrals linked yet": "செயலில் உள்ள பரிந்துரைகள் எதுவும் இணைக்கப்படவில்லை",
    "Partner agency linkages (counselling, shelter, legal aid) will appear here once initiated.":
      "ஆலோசனை, தங்குமிடம், சட்ட உதவி ஆகியவற்றுக்கான கூட்டாளர் அமைப்பு இணைப்புகள் தொடங்கியதும் இங்கே தோன்றும்.",
    "Privacy-preserving regional metrics, capacity & service coordination":
      "தனியுரிமை காக்கும் வட்டார அளவீடுகள், திறன் மற்றும் சேவை ஒருங்கிணைப்பு",
    "This dashboard displays de-identified counts, regional capacity, and service response trends only. Personal beneficiary identities and check-in reflections are never exposed to district oversight views.":
      "இந்தப் பலகை அடையாளம் நீக்கிய எண்ணிக்கைகள், வட்டாரத் திறன், சேவைப் பதில் போக்குகளை மட்டுமே காட்டும். தனிநபர் அடையாளங்களும் நலப் பதிவுக் குறிப்புகளும் மாவட்ட மேற்பார்வையில் காட்டப்படாது.",
    "Loading aggregated district indicators...": "தொகுக்கப்பட்ட மாவட்டக் குறியீடுகள் ஏற்றப்படுகின்றன...",
    "De-identified active enrollments across selected zone(s).": "தேர்ந்தெடுத்த பகுதிகளில் அடையாளம் நீக்கிய செயலில் உள்ள பதிவுகள்.",
    "Aggregate count of cases queued for counsellor outreach.": "ஆலோசகர் தொடர்புக்காகக் காத்திருக்கும் வழக்குகளின் மொத்த எண்ணிக்கை.",
    "Counselling, legal aid, housing, and medical linkages closed.": "நிறைவுசெய்த ஆலோசனை, சட்ட உதவி, வீடு மற்றும் மருத்துவப் பரிந்துரைகள்.",
    "Avg Well-being Index": "சராசரி நலவாழ்வுக் குறியீடு",
    "Mean self-reported comfort across active district check-ins.": "மாவட்டத்தின் செயலில் உள்ள நலப் பதிவுகளில் சுயமாகப் பதிவுசெய்த சராசரி நிம்மதி.",
    "Filtered trajectory of completed interventions, pending follow-ups, and average well-being index.":
      "நிறைவுசெய்த உதவிகள், நிலுவைத் தொடர் நடவடிக்கைகள், சராசரி நலவாழ்வுக் குறியீட்டின் வடிகட்டிய போக்கு.",
    "Synthetic": "கற்பனை",
    "Anonymized beneficiary distribution vs. completed interventions by block.": "வட்டார வாரியாக அடையாளமற்ற பயனாளர் பகிர்வும் நிறைவுசெய்த உதவிகளும்.",
    "Operational coverage metrics with zero individual identifiers.": "தனிநபர் அடையாளமின்றி செயல்பாட்டு சேவை அளவீடுகள்.",
    "Reset the zone filter to inspect all regional blocks.": "அனைத்து வட்டாரங்களையும் காணப் பகுதி வடிகட்டியை மீட்டமைக்கவும்.",
    "Show All Zones": "அனைத்துப் பகுதிகளையும் காட்டவும்",
    "Monitor partner agency workload, response speed, and referral capacity.":
      "கூட்டாளர் அமைப்புகளின் பணிச்சுமை, பதிலளிக்கும் வேகம், பரிந்துரைத் திறனை கண்காணிக்கவும்.",
    "Filter by service category": "சேவை வகையால் வடிகட்டவும்",
    "Counselling": "ஆலோசனை",
    "Legal Aid": "சட்ட உதவி",
    "Shelter & Safety": "தங்குமிடம் மற்றும் பாதுகாப்பு",
    "Medical Support": "மருத்துவ ஆதரவு",
    "Helpline Desk": "உதவி எண் மையம்",
    "Filter by capacity load": "செயல்திறன் சுமையால் வடிகட்டவும்",
    "No service units match current filters": "தற்போதைய வடிகட்டிகளுடன் சேவை மையங்கள் பொருந்தவில்லை",
    "Reset your search, zone, category, or capacity filters to see partner units.":
      "கூட்டாளர் மையங்களைக் காண தேடல், பகுதி, வகை அல்லது திறன் வடிகட்டிகளை மீட்டமைக்கவும்.",
    "Clear Service Filters": "சேவை வடிகட்டிகளை நீக்கவும்",
    "Avg Response": "சராசரி பதில்",
    "Generate and inspect anonymized operational briefs.": "அடையாளமற்ற செயல்பாட்டு அறிக்கைகளை உருவாக்கி ஆய்வு செய்யவும்.",
    "De-identified summary formatted for district review committees.": "மாவட்ட ஆய்வுக் குழுக்களுக்கான அடையாளம் நீக்கிய சுருக்கம்.",
    "Enrolled Beneficiaries (Anon)": "பதிவுசெய்த பயனாளர்கள் (அடையாளமற்றவர்கள்)",
    "Pending Follow-ups": "நிலுவைத் தொடர் நடவடிக்கைகள்",
    "No report selected": "அறிக்கை தேர்ந்தெடுக்கப்படவில்லை",
    "Choose a brief from the report list to view its de-identified metrics.":
      "அடையாளம் நீக்கிய அளவீடுகளைக் காண அறிக்கைப் பட்டியலில் சுருக்கத்தைத் தேர்ந்தெடுக்கவும்.",
    "Choose the option that best reflects your moment right now. There are no wrong answers.":
      "இப்போது உங்கள் நிலையைச் சிறப்பாகக் காட்டும் விருப்பத்தைத் தேர்ந்தெடுக்கவும். தவறான பதில் என்று எதுவும் இல்லை.",
    "1 = Very tired • 5 = Well rested": "1 = மிகவும் சோர்வு • 5 = நன்கு ஓய்வு",
    "1 = Unsettled • 5 = Comfortable": "1 = அமைதியின்மை • 5 = நிம்மதி",
    "Text-based check-in reflection": "எழுத்து நலப் பதிவு கருத்து",
    "Optional text reflection": "விருப்ப எழுத்துக் கருத்து",
    "Share only what feels comfortable today": "இன்று உங்களுக்கு வசதியானதை மட்டும் பகிரவும்",
    "Write a few sentences about how your day is going, your energy, or anything supportive you need right now...":
      "உங்கள் நாள் எப்படிச் செல்கிறது, ஆற்றல் நிலை அல்லது இப்போது தேவைப்படும் ஆதரவைப் பற்றி சில வரிகள் எழுதவும்...",
    "Write a brief thought if you wish—for example, how your morning went, what helped you rest, or anything on your mind...":
      "விரும்பினால் சுருக்கமாக எழுதவும்—காலை எப்படி இருந்தது, ஓய்வுக்கு எது உதவியது அல்லது மனதில் உள்ளதைப் பகிரவும்...",
    "Marks this entry for human review in the counsellor demo view without sending external alerts.":
      "வெளிப்புற எச்சரிக்கை அனுப்பாமல், ஆலோசகர் விளக்கப் பார்வையில் மனித ஆய்வுக்காக இந்தப் பதிவைக் குறிக்கிறது.",
    "Saving Check-in...": "நலப் பதிவு சேமிக்கப்படுகிறது...",
    "e.g., Schedule legal aid orientation on Dec 15": "எ.கா., டிசம்பர் 15 அன்று சட்ட உதவி அறிமுகத்தைத் திட்டமிடவும்",
    "Document empathetic outreach outcomes, beneficiary preferences, and support coordination...":
      "அக்கறையுள்ள தொடர்பின் முடிவுகள், பயனாளர் விருப்பங்கள், ஆதரவு ஒருங்கிணைப்பைப் பதிவு செய்யவும்...",
    "Saved in the demo workspace for": "விளக்கப் பணியிடத்தில் இவருக்காகச் சேமிக்கப்பட்டது:",
    "Saving Note...": "குறிப்பு சேமிக்கப்படுகிறது...",
    "Add Follow-up Note": "தொடர் நடவடிக்கைக் குறிப்பைச் சேர்க்கவும்",
    "Morning (9 AM - 12 PM)": "காலை (9–12 மணி)",
    "Afternoon (12 PM - 4 PM)": "பிற்பகல் (12–4 மணி)",
    "Evening (4 PM - 8 PM)": "மாலை (4–8 மணி)",
    "As soon as possible": "முடிந்தவரை விரைவில்",
    "e.g., Prefer female counsellor, or would like help with shelter/welfare paperwork.":
      "எ.கா., பெண் ஆலோசகர் வேண்டும் அல்லது தங்குமிடம்/நலத்திட்ட ஆவண உதவி தேவை.",
    "Demo mode: records this request in the synthetic queue without sending external alerts.":
      "விளக்க முறை: வெளிப்புற எச்சரிக்கை அனுப்பாமல் இந்தக் கோரிக்கை கற்பனை வரிசையில் பதிவு செய்யப்படும்.",
    "Saving Request...": "கோரிக்கை சேமிக்கப்படுகிறது...",
    "Anonymous profile created for": "இவருக்கான அடையாளமற்ற சுயவிவரம் உருவாக்கப்பட்டது:",
    "Unable to create fictional demo profile right now.": "இப்போது கற்பனை விளக்கச் சுயவிவரத்தை உருவாக்க முடியவில்லை.",
    "Create a pseudonymous demonstration profile without providing any legal name, address, or phone number.":
      "சட்டப்பூர்வ பெயர், முகவரி அல்லது தொலைபேசி எண் இன்றி புனைப்பெயர் விளக்கச் சுயவிவரத்தை உருவாக்கவும்.",
    "e.g., Willow-204 or Starling-11": "எ.கா., Willow-204 அல்லது Starling-11",
    "Generates a fresh anonymous account code and initializes an empty check-in history. Save the code and password to sign in again.":
      "புதிய அடையாளமற்ற கணக்குக் குறியீட்டை உருவாக்கி, காலியான நலப் பதிவு வரலாற்றைத் தொடங்குகிறது. மீண்டும் உள்நுழைய குறியீட்டையும் கடவுச்சொல்லையும் சேமிக்கவும்.",
    "DEMO PREVIEW": "விளக்க முன்னோட்டம்",
    "Gentle, Anonymous Check-ins": "மென்மையான, அடையாளமற்ற நலப் பதிவுகள்",
    "Beneficiaries sign in using a pseudonymous code and record how rested, calm, or supported they feel in their preferred language.":
      "பயனாளர்கள் புனைப்பெயர் குறியீட்டில் உள்நுழைந்து, தங்கள் விருப்ப மொழியில் ஓய்வு, அமைதி மற்றும் ஆதரவு உணர்வைப் பதிவு செய்கிறார்கள்.",
    "Longitudinal Well-being Signals": "காலப்போக்கிலான நலவாழ்வு அறிகுறிகள்",
    "Consistent check-in patterns highlight early signs of fatigue or distress as non-diagnostic decision support—never an automated label.":
      "தொடர்ச்சியான நலப் பதிவுகள் சோர்வு அல்லது மனஅழுத்தத்தின் தொடக்க அறிகுறிகளைக் காட்டும். இது நோயறிதல் அல்ல; முடிவெடுக்க உதவும் தகவல் மட்டுமே.",
    "Human-Led Outreach & Care": "மனிதர் வழிநடத்தும் தொடர்பும் பராமரிப்பும்",
    "Trained counsellors review flagged trends, acknowledge alerts, and coordinate empathetic callbacks, shelter, medical, or legal support.":
      "பயிற்சி பெற்ற ஆலோசகர்கள் குறிக்கப்பட்ட போக்குகளையும் எச்சரிக்கைகளையும் ஆய்வு செய்து, அக்கறையுள்ள தொலைபேசி அழைப்பு, தங்குமிடம், மருத்துவ அல்லது சட்ட உதவியை ஒருங்கிணைக்கிறார்கள்.",
    "Privacy-Preserving District Oversight": "தனியுரிமையைப் பாதுகாக்கும் மாவட்டக் கண்காணிப்பு",
    "District officers see only de-identified aggregate metrics to allocate counsellor staffing and regional resources responsibly.":
      "ஆலோசகர் பணியாளர்களையும் வட்டார வளங்களையும் பொறுப்புடன் ஒதுக்க மாவட்ட அலுவலர்கள் அடையாளம் நீக்கிய தொகுக்கப்பட்ட அளவீடுகளை மட்டுமே பார்க்கிறார்கள்.",
    "Trauma-Informed by Design": "உணர்வுபூர்வ அணுகுமுறையுடன் வடிவமைப்பு",
    "Users are never forced to describe traumatic incidents. Check-ins focus on present comfort, rest, and immediate support needs.":
      "வேதனையான நிகழ்வுகளை விவரிக்க யாரும் கட்டாயப்படுத்தப்பட மாட்டார்கள். நலப் பதிவுகள் தற்போதைய நிம்மதி, ஓய்வு மற்றும் உடனடி ஆதரவைப் பற்றியவை.",
    "Multilingual Accessibility": "பலமொழி அணுகல்தன்மை",
    "Built for regional inclusivity across English, Hindi, Marathi, Tamil, Bengali, and Telugu with calm, plain-language prompts.":
      "ஆங்கிலம், இந்தி, மராத்தி, தமிழ், வங்காளம் மற்றும் தெலுங்கில் எளிய அறிவுறுத்தல்களுடன் பிராந்திய உள்ளடக்கத்திற்காக உருவாக்கப்பட்டது.",
    "Early Distress Decision Support": "தொடக்க மனஅழுத்தத்தை அறிய முடிவெடுப்பு ஆதரவு",
    "Visualizes multi-day well-being trajectories so care coordinators notice quiet dips before a crisis escalates.":
      "பலநாள் நலவாழ்வுப் போக்குகளைக் காட்டுவதால், சிக்கல் தீவிரமாவதற்கு முன் பராமரிப்பு ஒருங்கிணைப்பாளர்கள் மாற்றங்களைக் கவனிக்க முடியும்.",
    "Coordinated Follow-up Tracking": "ஒருங்கிணைந்த தொடர் நடவடிக்கைக் கண்காணிப்பு",
    "Counsellors log human outreach notes and track referrals across medical clinics, shelters, and legal aid cells.":
      "ஆலோசகர்கள் மனிதத் தொடர்புக் குறிப்புகளைப் பதிவு செய்து, மருத்துவ மையங்கள், தங்குமிடங்கள், சட்ட உதவி ஆகியவற்றுக்கான பரிந்துரைகளைக் கண்காணிக்கிறார்கள்.",
    "Zero-PII Aggregate Governance": "தனிப்பட்ட அடையாளத் தகவலற்ற தொகுப்பு நிர்வாகம்",
    "Strict role separation ensures district leadership views zone capacity and completion rates without accessing individual stories.":
      "கண்டிப்பான பங்கு பிரிப்பு, தனிநபர் விவரங்களை அணுகாமல் மாவட்ட நிர்வாகம் பகுதி திறனையும் நிறைவு விகிதங்களையும் காண உதவுகிறது.",
    "Unified Three-Role Ecosystem": "மூன்று பங்குகளைக் கொண்ட ஒருங்கிணைந்த அமைப்பு",
    "Connects survivor comfort, counsellor continuity, and district resource planning inside one cohesive, calm interface.":
      "ஒரே அமைதியான இடைமுகத்தில் பயனாளர் நலன், ஆலோசகர் தொடர்ச்சி, மாவட்ட வளத் திட்டமிடல் ஆகியவற்றை இணைக்கிறது.",
    "Choose a stakeholder perspective to explore ManasRaksha AI. All records, charts, and notifications in this environment are synthetic demonstration data.":
      "ManasRaksha AI-ஐப் புரிந்துகொள்ள ஒரு பங்குத் தேர்வைச் செய்யுங்கள். இங்குள்ள பதிவுகள், வரைபடங்கள், அறிவிப்புகள் அனைத்தும் கற்பனை விளக்கத் தரவுகள்.",
    "Human Support & Intervention": "மனித ஆதரவும் தலையீடும்",
    "View Counsellor Workflow": "ஆலோசகர் செயல்முறையைப் பார்க்கவும்",
    "Privacy & Safety Architecture": "தனியுரிமை மற்றும் பாதுகாப்பு அமைப்பு",
    "De-Identified District Views": "அடையாளம் நீக்கிய மாவட்டக் காட்சிகள்",
    "ManasRaksha AI is a trauma-informed digital well-being and early distress monitoring prototype designed to connect survivors with dignified, human-led care without invasive questioning.":
      "ManasRaksha AI என்பது உணர்வுபூர்வமான டிஜிட்டல் நலவாழ்வு மற்றும் தொடக்க மனஅழுத்தக் கண்காணிப்பு மாதிரி. தேவையற்ற கேள்விகளின்றி மரியாதையான மனிதப் பராமரிப்புடன் பயனாளர்களை இணைக்கிறது.",
    "Prototype Environment • Synthetic Demonstration Data Only": "முன்மாதிரி சூழல் • கற்பனை விளக்கத் தரவு மட்டுமே",
    "Role Selection & Demo Login": "பங்கைத் தேர்ந்தெடுத்து விளக்கத்தில் உள்நுழையவும்",
    "How Well-being Check-ins Work": "நலப் பதிவுகள் எவ்வாறு செயல்படுகின்றன",
    "Human-in-the-Loop Intervention": "மனிதப் பங்கேற்புடனான தலையீடு",
    "Privacy & Anonymity Architecture": "தனியுரிமை மற்றும் அடையாளமின்மை அமைப்பு",
    "ManasRaksha AI — Intelligent Victim Well-being and Early Distress Monitoring System.":
      "ManasRaksha AI — பயனாளர் நலவாழ்வு மற்றும் தொடக்க மனஅழுத்தக் கண்காணிப்பு அமைப்பு.",
    "Your profile uses an anonymous token, never your legal name in analytics.":
      "உங்கள் சுயவிவரம் அடையாளமற்ற குறியீட்டைப் பயன்படுத்துகிறது; பகுப்பாய்வில் உங்கள் சட்டப்பூர்வ பெயர் பயன்படுத்தப்படாது.",
    "District officer dashboards only view aggregated counts across zones.":
      "மாவட்ட அலுவலர் பலகைகள் பகுதிகளின் தொகுக்கப்பட்ட எண்ணிக்கைகளை மட்டுமே காட்டுகின்றன.",
    "You are never required to recount traumatic events to receive support.":
      "ஆதரவைப் பெற வேதனையான நிகழ்வுகளை விவரிக்க வேண்டியதில்லை.",
    "Close Registration": "பதிவை மூடவும்",
  },
  Bengali: {
    "Victim Support Portal": "সুবিধাভোগী সহায়তা পোর্টাল",
    "Private, gentle daily well-being check-ins & support access":
      "ব্যক্তিগত দৈনিক সুস্থতার খোঁজ এবং সহায়তা",
    "Synthetic Demo Data": "নমুনার কৃত্রিম তথ্য",
    "New Fictional Profile": "নতুন কাল্পনিক প্রোফাইল",
    "Anonymous Profile Active": "বেনামী প্রোফাইল সক্রিয়",
    "Anonymous Code": "বেনামী কোড",
    "Region Tag": "অঞ্চল",
    "Assigned Team": "নির্ধারিত দল",
    "Preferred Language": "পছন্দের ভাষা",
    "Recorded Check-ins": "নথিভুক্ত সুস্থতার খোঁজ",
    "Average Comfort Index": "গড় স্বস্তির সূচক",
    "Human Support Requests": "মানবিক সহায়তার অনুরোধ",
    "Daily & Text-Based Well-being Check-in": "দৈনিক ও লিখিত সুস্থতার খোঁজ",
    "Select how you feel today or submit a text-based reflection in":
      "আজ কেমন লাগছে বেছে নিন অথবা এই ভাষায় লিখে জানান:",
    "Gentle & Optional": "সহজ এবং ঐচ্ছিক",
    "Personal Well-being Trend": "ব্যক্তিগত সুস্থতার প্রবণতা",
    "Previous Check-in History": "আগের সুস্থতার খোঁজের ইতিহাস",
    "Search reflections...": "লেখা খুঁজুন...",
    "All Moods": "সব মনের অবস্থা",
    "Text Check-in": "লিখিত সুস্থতার খোঁজ",
    "Support Flagged": "সহায়তার জন্য চিহ্নিত",
    "Request Human Support": "মানবিক সহায়তার অনুরোধ করুন",
    "Your Support Requests": "আপনার সহায়তার অনুরোধ",
    "Preferred Language, Privacy & Demo Controls":
      "পছন্দের ভাষা, গোপনীয়তা ও নমুনা নিয়ন্ত্রণ",
    "Portal Language Preference": "পোর্টালের ভাষা",
    "Choose the language you are most comfortable reading and writing in.":
      "যে ভাষায় পড়তে ও লিখতে সবচেয়ে স্বচ্ছন্দ, সেটি বেছে নিন।",
    "Register New Fictional Profile": "নতুন কাল্পনিক প্রোফাইল নিবন্ধন করুন",
    "Trauma-Informed Privacy Guarantees": "সংবেদনশীলতা-সচেতন গোপনীয়তার নিশ্চয়তা",
    "Retry": "আবার চেষ্টা করুন",
    "Dismiss": "বন্ধ করুন",
    "Loading your anonymous well-being workspace...":
      "আপনার বেনামী সুস্থতার কর্মক্ষেত্র লোড হচ্ছে...",
    "Welcome & Overview": "স্বাগতম ও সারসংক্ষেপ",
    "Daily Check-in": "দৈনিক সুস্থতার খোঁজ",
    "Well-being Trends": "সুস্থতার প্রবণতা",
    "Check-in History": "সুস্থতার খোঁজের ইতিহাস",
    "Human Support": "মানবিক সহায়তা",
    "Language & Profile": "ভাষা ও প্রোফাইল",
    "Switch Demo Portal": "নমুনা পোর্টাল বদলান",
    "Public Overview": "সার্বজনীন পরিচিতি",
    "Switch Role / Exit Demo": "ভূমিকা বদলান / নমুনা থেকে বের হন",
    "Select website language": "ওয়েবসাইটের ভাষা বেছে নিন",
    "Victim Portal": "সুবিধাভোগী পোর্টাল",
    "Counsellor": "পরামর্শদাতা",
    "District Officer": "জেলা কর্মকর্তা",
    "Demo Session": "নমুনা সেশন",
    "Workspace": "কর্মক্ষেত্র",
    "Counsellor Workspace": "পরামর্শদাতার কর্মক্ষেত্র",
    "District Officer Portal": "জেলা কর্মকর্তার পোর্টাল",
    "Counsellor Overview": "পরামর্শদাতার সারসংক্ষেপ",
    "District Overview": "জেলার সারসংক্ষেপ",
    "Geographical Zones": "ভৌগোলিক অঞ্চল",
    "Service Coordination": "পরিষেবা সমন্বয়",
    "Aggregate Reports": "সমন্বিত প্রতিবেদন",
    "Alerts to Acknowledge": "নিশ্চিত করার সতর্কতা",
    "Alert Review Queue": "সতর্কতা পর্যালোচনার তালিকা",
    "Cases & Follow-ups": "কেস ও পরবর্তী পদক্ষেপ",
    "Case Detail View": "কেসের বিবরণ",
    "Alert Review & Acknowledgement": "সতর্কতা পর্যালোচনা ও নিশ্চিতকরণ",
    "Synthetic Case Directory": "কাল্পনিক কেসের তালিকা",
    "Active Synthetic Cases": "সক্রিয় কাল্পনিক কেস",
    "Follow-up Status": "পরবর্তী পদক্ষেপের অবস্থা",
    "Pending Follow-up": "পরবর্তী পদক্ষেপ বাকি",
    "All Zones": "সব অঞ্চল",
    "No active alerts": "কোনো সক্রিয় সতর্কতা নেই",
    "No matching synthetic cases": "মেলে এমন কাল্পনিক কেস নেই",
    "No check-ins submitted yet": "এখনও কোনো সুস্থতার খোঁজ জমা হয়নি",
    "Human Follow-up Notes": "মানবিক পরবর্তী পদক্ষেপের নোট",
    "Intervention Tracking": "সহায়তা কার্যক্রমের অগ্রগতি",
    "Registered Beneficiaries": "নিবন্ধিত সুবিধাভোগী",
    "Aggregated District-Level Trends": "জেলা-স্তরের সমন্বিত প্রবণতা",
    "Geographical Distribution": "ভৌগোলিক বণ্টন",
    "Zone-Level Aggregate Summary": "অঞ্চল-স্তরের সমন্বিত সারাংশ",
    "Service Coordination Tracking": "পরিষেবা সমন্বয়ের অগ্রগতি",
    "District Reports Interface": "জেলা প্রতিবেদন পর্দা",
    "Selected Report Preview": "নির্বাচিত প্রতিবেদনের পূর্বরূপ",
    "Demo Access Portal": "নমুনা প্রবেশ পোর্টাল",
    "Role Selection & Demo Sign-In": "ভূমিকা বেছে নমুনায় সাইন ইন করুন",
    "Account Username": "অ্যাকাউন্টের ব্যবহারকারীর নাম",
    "Account Password": "অ্যাকাউন্টের পাসওয়ার্ড",
    "Enter Demo Workspace": "নমুনা কর্মক্ষেত্রে প্রবেশ করুন",
    "No check-ins recorded yet": "এখনও কোনো সুস্থতার খোঁজ নথিভুক্ত হয়নি",
    "No matching check-in entries": "মেলে এমন সুস্থতার খোঁজ নেই",
    "No support requests queued": "সহায়তার কোনো অনুরোধ অপেক্ষায় নেই",
    "Preferred way to connect": "যোগাযোগের পছন্দের উপায়",
    "Comfortable time window": "সুবিধাজনক সময়",
    "Confidential Chat": "গোপনীয় চ্যাট",
    "Voice Callback": "ফোনে ফেরত যোগাযোগ",
    "Support Centre Visit": "সহায়তা কেন্দ্রে আসা",
    "Save Daily Check-in": "দৈনিক সুস্থতার খোঁজ সংরক্ষণ করুন",
    "Submit Text Check-in": "লিখিত সুস্থতার খোঁজ জমা দিন",
    "Preferred language updated.": "পছন্দের ভাষা আপডেট হয়েছে।",
    "Could not update language preference.": "ভাষার পছন্দ আপডেট করা যায়নি।",
    "Authentication is required.": "সাইন ইন করা আবশ্যক।",
    "Compassionate Support. Safer Futures.": "সহানুভূতিশীল সহায়তা। নিরাপদ ভবিষ্যৎ।",
    "How It Works": "এটি যেভাবে কাজ করে",
    "Capabilities": "সক্ষমতা",
    "Well-being Model": "সুস্থতার মডেল",
    "Human Care": "মানবিক যত্ন",
    "Privacy": "গোপনীয়তা",
    "Demo Login": "নমুনায় সাইন ইন",
    "Open Demo Login": "নমুনার সাইন-ইন খুলুন",
    "Three Role Portals": "তিনটি ভূমিকার পোর্টাল",
    "Role-Based Care Architecture": "ভূমিকাভিত্তিক যত্নের কাঠামো",
    "Core Capabilities": "মূল সক্ষমতা",
    "Built for calm accessibility and institutional trust":
      "সহজ ব্যবহার ও প্রাতিষ্ঠানিক আস্থার জন্য তৈরি",
    "Well-being Monitoring Model": "সুস্থতা পর্যবেক্ষণের মডেল",
    "Decision support, never automated diagnosis": "সিদ্ধান্তে সহায়তা, কখনো স্বয়ংক্রিয় রোগনির্ণয় নয়",
    "Every signal connects to real human care teams":
      "প্রতিটি সংকেত বাস্তব মানবিক যত্নদলের সঙ্গে যুক্ত",
    "Protected anonymity at every layer": "প্রতিটি স্তরে সুরক্ষিত পরিচয়-গোপনীয়তা",
    "No Forced Incident Recall": "ঘটনা মনে করার কোনো বাধ্যবাধকতা নেই",
    "All Categories": "সব বিভাগ",
    "All Capacities": "সব সক্ষমতার স্তর",
    "Available": "পাওয়া যাচ্ছে",
    "Moderate Load": "মাঝারি চাপ",
    "High Load": "বেশি চাপ",
    "Active": "সক্রিয়",
    "Completed": "সম্পন্ন",
    "Generate Snapshot": "সারসংক্ষেপ তৈরি করুন",
    "Preview Brief": "সারসংক্ষেপ দেখুন",
    "Current Filtered Aggregate Figures": "বর্তমান বাছাই করা সম্মিলিত পরিসংখ্যান",
    "Interventions Completed": "সম্পন্ন সহায়তা কার্যক্রম",
    "Follow-ups Pending": "পরবর্তী পদক্ষেপ বাকি",
    "Avg Well-being (0-10)": "গড় সুস্থতা (০–১০)",
    "Well-being Index": "সুস্থতার সূচক",
    "Registered Beneficiaries (Anon)": "নিবন্ধিত সুবিধাভোগী (বেনামী)",
    "Checking your sign-in...": "আপনার সাইন-ইন যাচাই করা হচ্ছে...",
    "Never required to describe incidents": "ঘটনার বিবরণ দেওয়ার প্রয়োজন নেই",
    "How rested did you feel?": "আপনার কতটা বিশ্রাম হয়েছে?",
    "Sense of calm & safety today": "আজকের শান্তি ও নিরাপত্তার অনুভূতি",
    "Flag for a gentle human check-in": "সহজ মানবিক যোগাযোগের জন্য চিহ্নিত করুন",
    "Search service unit...": "পরিষেবা কেন্দ্র খুঁজুন...",
    "All Signal Tiers": "সব সংকেতের স্তর",
    "All Follow-up States": "সব পরবর্তী পদক্ষেপের অবস্থা",
    "All District Zones": "জেলার সব অঞ্চল",
    "Filter dashboard by timeframe": "সময় অনুযায়ী ড্যাশবোর্ড বাছুন",
    "Filter dashboard by geographical zone": "ভৌগোলিক অঞ্চল অনুযায়ী ড্যাশবোর্ড বাছুন",
    "Last 6 Months": "গত ৬ মাস",
    "Last 3 Months": "গত ৩ মাস",
    "Current Month": "চলতি মাস",
    "Strict Aggregate Privacy Boundary:": "সম্মিলিত তথ্যের কঠোর গোপনীয়তার সীমা:",
    "No zones selected": "কোনো অঞ্চল বাছাই করা হয়নি",
    "Zone": "অঞ্চল",
    "Enrolled": "নিবন্ধিত",
    "Adherence": "নিয়মিততা",
    "Pending": "বাকি",
    "Avg Index": "গড় সূচক",
    "Generating...": "তৈরি হচ্ছে...",
    "Export JSON (Anon)": "বেনামী JSON রপ্তানি করুন",
    "Preferred Support Mode": "সহায়তার পছন্দের ধরন",
    "Fictional Alias / Pseudonym": "কাল্পনিক নাম / ছদ্মনাম",
    "Age Group": "বয়সের বিভাগ",
    "District Zone (Demo)": "জেলা অঞ্চল (নমুনা)",
    "Register & Open Portal": "নিবন্ধন করে পোর্টাল খুলুন",
    "Protected Demo Sign-In:": "সুরক্ষিত নমুনা সাইন-ইন:",
    "Role Demo Sign-In": "ভূমিকা অনুযায়ী নমুনা সাইন-ইন",
    "Register Fictional Beneficiary": "কাল্পনিক সুবিধাভোগী নিবন্ধন করুন",
    "1. Select a Demo Portal Role": "১. নমুনা পোর্টালের ভূমিকা বাছুন",
    "Continuing as": "এই ভূমিকায় এগোচ্ছেন:",
    "Opening Workspace...": "কর্মক্ষেত্র খোলা হচ্ছে...",
    "Unable to authenticate this account.": "এই অ্যাকাউন্টে সাইন ইন করা যায়নি।",
    "Outreach Mode": "যোগাযোগের ধরন",
    "Planned Next Step": "পরবর্তী পরিকল্পিত পদক্ষেপ",
    "Human Follow-up Observation": "মানবিক পরবর্তী পদক্ষেপের পর্যবেক্ষণ",
    "Phone Check-in": "ফোনে সুস্থতার খোঁজ",
    "In-Person Session": "সশরীরে সাক্ষাৎ",
    "Secure Message": "নিরাপদ বার্তা",
    "Care Plan Review": "যত্ন পরিকল্পনা পর্যালোচনা",
    "Anything you would like the care coordinator to know (optional)":
      "যত্ন সমন্বয়কারীকে কিছু জানাতে চান (ঐচ্ছিক)",
    "Anonymous Beneficiary Registration (Fictional Data)": "বেনামী সুবিধাভোগী নিবন্ধন (কাল্পনিক তথ্য)",
    "Zero PII Required": "ব্যক্তিগত পরিচয়-তথ্য লাগবে না",
    "Creating Profile...": "প্রোফাইল তৈরি হচ্ছে...",
    "Counsellor Dashboard": "পরামর্শদাতার ড্যাশবোর্ড",
    "District Officer Dashboard": "জেলা কর্মকর্তার ড্যাশবোর্ড",
    "Care Principles": "যত্নের নীতি",
    "Platform Portals": "প্ল্যাটফর্ম পোর্টাল",
    "AI assists human judgement; it never replaces care teams.":
      "AI মানুষের সিদ্ধান্তে সহায়তা করে; যত্নদলের বিকল্প নয়।",
    "Demo UI only. No active AI diagnostics or external notifications are connected.":
      "শুধু নমুনা UI। সক্রিয় AI রোগনির্ণয় বা বাহ্যিক বিজ্ঞপ্তি যুক্ত নেই।",
    "ManasRaksha AI • Trauma-Informed Well-being Platform": "ManasRaksha AI • সংবেদনশীলতা-সচেতন সুস্থতার প্ল্যাটফর্ম",
    "ManasRaksha AI is an intelligent victim well-being and early distress monitoring platform designed to help survivors check in safely, empower counsellors with thoughtful decision support, and guide district care coordination without exposing personal identities.":
      "ManasRaksha AI একটি সুস্থতা ও প্রাথমিক মানসিক চাপ পর্যবেক্ষণ প্ল্যাটফর্ম। এটি নিরাপদে নিজের অবস্থা জানাতে, পরামর্শদাতাদের সিদ্ধান্তে সহায়তা করতে এবং ব্যক্তিগত পরিচয় প্রকাশ না করে জেলা পর্যায়ে যত্ন সমন্বয় করতে সাহায্য করে।",
    "Explore Interactive Demo": "ইন্টারঅ্যাকটিভ নমুনা দেখুন",
    "Open Victim Support Portal": "সুবিধাভোগী সহায়তা পোর্টাল খুলুন",
    "Anonymous beneficiary codes": "বেনামী সুবিধাভোগী কোড",
    "Non-diagnostic AI decision support": "রোগনির্ণয়হীন AI সিদ্ধান্ত সহায়তা",
    "Synthetic demo data only": "শুধু কাল্পনিক নমুনা তথ্য",
    "Jump directly into any workspace or use the guided role selector.":
      "সরাসরি যেকোনো কর্মক্ষেত্রে যান অথবা নির্দেশিত ভূমিকা নির্বাচন ব্যবহার করুন।",
    "Anonymous check-ins, mood trends & human callback": "বেনামী সুস্থতার খোঁজ, মনের প্রবণতা ও মানবিক ফোন",
    "Alert review, case trends & follow-up notes": "সতর্কতা পর্যালোচনা, কেসের প্রবণতা ও পরবর্তী পদক্ষেপের নোট",
    "De-identified zone analytics & service capacity": "পরিচয়বিহীন অঞ্চলভিত্তিক বিশ্লেষণ ও পরিষেবার সক্ষমতা",
    "Dignified continuity from daily check-in to coordinated care":
      "দৈনিক সুস্থতার খোঁজ থেকে সমন্বিত যত্ন পর্যন্ত মর্যাদাপূর্ণ ধারাবাহিকতা",
    "Designed in alignment with trauma-informed healthcare principles, every interaction minimizes friction while keeping trained humans at the centre of every care decision.":
      "সংবেদনশীলতা-সচেতন স্বাস্থ্যনীতির সঙ্গে সামঞ্জস্য রেখে তৈরি। প্রতিটি যোগাযোগ সহজ এবং যত্নের সিদ্ধান্তে প্রশিক্ষিত মানুষকে কেন্দ্রে রাখে।",
    "Survivors check in using gentle mood descriptors, sleep rest ratings, and optional brief reflections. Instead of clinical interrogation, ManasRaksha AI focuses on longitudinal shifts in comfort and rest.":
      "সহজ মনের অবস্থা, ঘুম-বিশ্রামের মান এবং ঐচ্ছিক সংক্ষিপ্ত মন্তব্য দিয়ে সুবিধাভোগীরা নিজেদের অবস্থা জানান। ক্লিনিক্যাল জিজ্ঞাসাবাদের বদলে ManasRaksha AI সময়ের সঙ্গে স্বস্তি ও বিশ্রামের পরিবর্তন দেখে।",
    "When several consecutive entries indicate elevated strain or a beneficiary selects “Flag for a gentle human check-in”, the system surfaces a clear, non-diagnostic decision-support prompt to the assigned counsellor.":
      "পরপর কয়েকটি নথিতে চাপ বাড়ার ইঙ্গিত থাকলে বা সুবিধাভোগী “সহজ মানবিক যোগাযোগের জন্য চিহ্নিত করুন” বেছে নিলে, সিস্টেম নির্ধারিত পরামর্শদাতাকে স্পষ্ট, রোগনির্ণয়হীন সহায়ক সংকেত দেখায়।",
    "Prototype Note:": "প্রোটোটাইপের তথ্য:",
    "In this frontend preview, trend indicators and check-in scores run on synthetic demonstration data without live ML inference.":
      "এই ফ্রন্টএন্ড পূর্বরূপে প্রবণতা ও সুস্থতার নম্বর কাল্পনিক নমুনা তথ্য থেকে আসে; সরাসরি ML বিশ্লেষণ চলে না।",
    "Technology can lower the barrier to asking for help, but healing requires compassionate human presence. Beneficiaries choose how and when they prefer to be contacted—chat, voice callback, or in-person centre visit.":
      "প্রযুক্তি সাহায্য চাওয়া সহজ করে, তবে সুস্থতার জন্য সহানুভূতিশীল মানুষের উপস্থিতি জরুরি। সুবিধাভোগীরা চ্যাট, ফোন বা কেন্দ্রে দেখা করার সময় ও পদ্ধতি বেছে নেন।",
    "Counsellors coordinate multi-agency referrals across transitional shelters, legal aid advocates, medical clinics, and community welfare desks while tracking follow-up continuity.":
      "পরামর্শদাতারা আশ্রয়কেন্দ্র, আইনি সহায়তা, চিকিৎসাকেন্দ্র ও সামাজিক কল্যাণ পরিষেবার মধ্যে যোগাযোগ সমন্বয় করেন এবং পরবর্তী সহায়তার ধারাবাহিকতা দেখেন।",
    "ManasRaksha AI separates personal identity from well-being telemetry. Beneficiaries interact via anonymous tokens, counsellors view only their assigned case context, and district officers access strictly aggregated regional statistics.":
      "ManasRaksha AI ব্যক্তিগত পরিচয়কে সুস্থতার তথ্য থেকে আলাদা রাখে। সুবিধাভোগীরা বেনামী টোকেনে যুক্ত হন, পরামর্শদাতারা শুধু নির্ধারিত কেস দেখেন এবং জেলা কর্মকর্তারা কেবল সমন্বিত আঞ্চলিক পরিসংখ্যান দেখেন।",
    "Check-ins never require recounting traumatic events to access support services.":
      "সহায়তা পেতে সুস্থতার খোঁজে কষ্টদায়ক ঘটনার বিবরণ দিতে হয় না।",
    "Regional dashboards track capacity and intervention outcomes without personal victim names.":
      "আঞ্চলিক ড্যাশবোর্ড ব্যক্তিগত নাম ছাড়াই পরিষেবার সক্ষমতা ও সহায়তার ফলাফল দেখায়।",
    "Designed for regional inclusivity across English, Hindi, Marathi, Tamil, Bengali, and Telugu with calm, plain-language prompts.":
      "ইংরেজি, হিন্দি, মারাঠি, তামিল, বাংলা ও তেলুগু ভাষায় সহজ, শান্ত ভাষার নির্দেশসহ আঞ্চলিক অন্তর্ভুক্তির জন্য তৈরি।",
    "Every small check-in helps track your comfort over time.":
      "প্রতিটি ছোট সুস্থতার খোঁজ সময়ের সঙ্গে আপনার স্বস্তি বুঝতে সাহায্য করে।",
    "No check-ins yet": "এখনও কোনো সুস্থতার খোঁজ নেই",
    "Connect with a trained coordinator whenever you wish.":
      "আপনি চাইলে প্রশিক্ষিত সমন্বয়কারীর সঙ্গে যোগাযোগ করুন।",
    "Automatically updates as you submit daily or text-based check-ins.":
      "দৈনিক বা লিখিত সুস্থতার খোঁজ জমা দিলে এটি স্বয়ংক্রিয়ভাবে আপডেট হয়।",
    "Scale 1 – 10 (Self-Reported)": "মাত্রা ১–১০ (নিজে জানিয়েছেন)",
    "Review or filter your past entries at your own pace.":
      "নিজের সুবিধামতো আগের নথিগুলি দেখুন বা বেছে নিন।",
    "Filter check-ins by mood": "মনের অবস্থা অনুযায়ী খোঁজ বাছুন",
    "Your check-in timeline will appear here as soon as you save your first mood or text-based check-in.":
      "প্রথম মনের অবস্থা বা লিখিত খোঁজ সংরক্ষণ করলে তার ধারাবাহিকতা এখানে দেখা যাবে।",
    "No check-ins matched your search phrase or mood filter.":
      "আপনার খোঁজ বা মনের অবস্থার ফিল্টারের সঙ্গে কোনো নথি মেলেনি।",
    "Go to Check-in Form": "সুস্থতার খোঁজের ফর্মে যান",
    "Clear Filters": "ফিল্টার সরান",
    "Rest": "বিশ্রাম",
    "Calm": "শান্ত",
    "Reach out to a compassionate care coordinator on your preferred terms.":
      "আপনার পছন্দমতো সহানুভূতিশীল যত্ন সমন্বয়কারীর সঙ্গে যোগাযোগ করুন।",
    "Simulated callback & chat queue status.": "নমুনা কল-ব্যাক ও চ্যাটের সারির অবস্থা।",
    "Use the form beside this card anytime you would like to request a confidential chat or callback.":
      "গোপনীয় চ্যাট বা কল-ব্যাক চাইলে পাশের ফর্মটি ব্যবহার করুন।",
    "Window": "সময়",
    "Adjust your display prompts, register a fictional profile, or reset demo data.":
      "দেখানো নির্দেশনা বদলান, কাল্পনিক প্রোফাইল নিবন্ধন করুন অথবা নমুনার তথ্য রিসেট করুন।",
    "Select portal language": "পোর্টালের ভাষা বেছে নিন",
    "Resetting...": "রিসেট হচ্ছে...",
    "Reset Demo Baseline": "নমুনার তথ্য রিসেট করুন",
    "Human-led case review, follow-up status updates & intervention tracking":
      "মানবিক কেস পর্যালোচনা, পরবর্তী যোগাযোগের অবস্থা আপডেট ও সহায়তা কার্যক্রমের নজরদারি",
    "Sign in with an account configured for the selected role. All records are synthetic; this prototype does not verify clinical credentials.":
      "নির্বাচিত ভূমিকার জন্য নির্ধারিত অ্যাকাউন্টে সাইন ইন করুন। সব নথি কৃত্রিম নমুনা; এই প্রোটোটাইপ চিকিৎসাগত যোগ্যতা যাচাই করে না।",
    "Self-paced & Anonymous": "নিজের গতিতে ও বেনামে",
    "Care Coordination Team": "যত্ন সমন্বয় দল",
    "Aggregate Oversight": "সমষ্টিগত তদারকি",
    "Beneficiary / Survivor Portal": "সুবিধাভোগী / বেঁচে-ফেরা ব্যক্তির পোর্টাল",
    "Private daily check-ins, wellbeing trends, and gentle human support requests.":
      "ব্যক্তিগত দৈনিক সুস্থতার খোঁজ, প্রবণতা এবং সহজ মানবিক সহায়তার অনুরোধ।",
    "Review decision-support alerts, longitudinal check-ins, and log human follow-ups.":
      "সিদ্ধান্ত-সহায়ক সতর্কতা ও ধারাবাহিক সুস্থতার খোঁজ পর্যালোচনা করুন এবং মানবিক পরবর্তী যোগাযোগ নথিভুক্ত করুন।",
    "District Nodal Officer": "জেলা নোডাল কর্মকর্তা",
    "Privacy-preserving regional capacity, service coordination, and aggregate reporting.":
      "গোপনীয়তা-সুরক্ষিত আঞ্চলিক সক্ষমতা, পরিষেবা সমন্বয় ও সামগ্রিক প্রতিবেদন।",
    "Account:": "অ্যাকাউন্ট:",
    "Enter the username for this account.": "এই অ্যাকাউন্টের ব্যবহারকারীর নাম লিখুন।",
    "Username must be under 80 characters.": "ব্যবহারকারীর নাম ৮০ অক্ষরের কম হতে হবে।",
    "Password must contain at least 12 characters.": "পাসওয়ার্ডে অন্তত ১২টি অক্ষর থাকতে হবে।",
    "AI Decision-Support Notice (Non-Diagnostic):": "AI সিদ্ধান্ত-সহায়ক বিজ্ঞপ্তি (রোগনির্ণয় নয়):",
    "Trend signals and alert tiers summarize self-reported check-in patterns to assist care prioritization. They are not clinical diagnoses or live automated predictions.":
      "প্রবণতা ও সতর্কতার স্তর স্ব-প্রতিবেদিত সুস্থতার খোঁজ সংক্ষেপে দেখায়, যাতে সহায়তার অগ্রাধিকার নির্ধারণ করা যায়। এগুলি চিকিৎসাগত রোগনির্ণয় বা সরাসরি স্বয়ংক্রিয় পূর্বাভাস নয়।",
    "Loading synthetic case queue and alerts...": "নমুনা কেসের তালিকা ও সতর্কতা লোড হচ্ছে...",
    "Review non-diagnostic well-being signals and acknowledge outreach readiness.":
      "রোগনির্ণয় নয় এমন সুস্থতার সংকেত পর্যালোচনা করুন এবং যোগাযোগের প্রস্তুতি নিশ্চিত করুন।",
    "Unacknowledged": "নিশ্চিত করা হয়নি",
    "All decision-support observations have been cleared.": "সব সিদ্ধান্ত-সহায়ক পর্যবেক্ষণ পর্যালোচনা করা হয়েছে।",
    "Inspect Case": "কেস পর্যালোচনা করুন",
    "Acknowledged": "নিশ্চিত করা হয়েছে",
    "Saving...": "সংরক্ষণ হচ্ছে...",
    "Acknowledge": "নিশ্চিত করুন",
    "Search, filter by follow-up status or zone, and select a case to update.":
      "খুঁজুন, পরবর্তী যোগাযোগের অবস্থা বা অঞ্চল অনুযায়ী ছাঁকুন, এবং আপডেটের জন্য একটি কেস বেছে নিন।",
    "Search code, zone, language...": "কোড, অঞ্চল বা ভাষা খুঁজুন...",
    "Filter by alert tier": "সতর্কতার স্তর অনুযায়ী ছাঁকুন",
    "Priority Follow-up": "অগ্রাধিকারভিত্তিক পরবর্তী যোগাযোগ",
    "Elevated Attention": "বিশেষ নজর",
    "Gentle Check-in": "সহজ সুস্থতার খোঁজ",
    "Steady Progress": "স্থিতিশীল অগ্রগতি",
    "Filter by follow-up status": "পরবর্তী যোগাযোগের অবস্থা অনুযায়ী ছাঁকুন",
    "Filter by district zone": "জেলার অঞ্চল অনুযায়ী ছাঁকুন",
    "Try broadening your search text or clearing one of the active filters.":
      "অনুসন্ধান আরও বিস্তৃত করুন অথবা সক্রিয় ছাঁকনিগুলির একটি সরান।",
    "Index": "সূচক",
    "Last check-in": "শেষ সুস্থতার খোঁজ",
    "Age": "বয়স",
    "Individual Synthetic Case Overview": "ব্যক্তিগত নমুনা কেসের সারসংক্ষেপ",
    "Lead": "দায়িত্বপ্রাপ্ত",
    "Well-being Trend Chart (Self-Reported)": "সুস্থতার প্রবণতার চার্ট (স্ব-প্রতিবেদিত)",
    "Current Index": "বর্তমান সূচক",
    "Recent Check-in History": "সাম্প্রতিক সুস্থতার খোঁজের ইতিহাস",
    "This newly enrolled synthetic profile has not recorded a check-in yet.":
      "নতুন নথিভুক্ত এই নমুনা প্রোফাইলে এখনও সুস্থতার খোঁজ নথিভুক্ত হয়নি।",
    "Log supportive outreach and care coordination updates.":
      "সহায়ক যোগাযোগ ও যত্ন সমন্বয়ের আপডেট নথিভুক্ত করুন।",
    "No follow-up notes logged": "পরবর্তী যোগাযোগের কোনো নোট নেই",
    "Add the first human outreach note above to begin documenting care continuity.":
      "যত্নের ধারাবাহিকতা নথিভুক্ত করতে উপরে প্রথম মানবিক যোগাযোগের নোট যোগ করুন।",
    "Next step": "পরবর্তী পদক্ষেপ",
    "Click a status pill to update simulated coordination progress.":
      "নমুনা সমন্বয়ের অগ্রগতি আপডেট করতে অবস্থার বোতামে ক্লিক করুন।",
    "No active referrals linked yet": "এখনও কোনো সক্রিয় রেফারেল যুক্ত হয়নি",
    "Partner agency linkages (counselling, shelter, legal aid) will appear here once initiated.":
      "পরামর্শ, আশ্রয় ও আইনি সহায়তার অংশীদার সংস্থার সংযোগ শুরু হলে এখানে দেখা যাবে।",
    "Privacy-preserving regional metrics, capacity & service coordination":
      "গোপনীয়তা-সুরক্ষিত আঞ্চলিক পরিমাপ, সক্ষমতা ও পরিষেবা সমন্বয়",
    "This dashboard displays de-identified counts, regional capacity, and service response trends only. Personal beneficiary identities and check-in reflections are never exposed to district oversight views.":
      "এই ড্যাশবোর্ডে পরিচয়-মোছা সংখ্যা, আঞ্চলিক সক্ষমতা ও পরিষেবার সাড়া দেওয়ার প্রবণতা দেখানো হয়। জেলা তদারকিতে ব্যক্তিগত পরিচয় বা সুস্থতার খোঁজ প্রকাশ করা হয় না।",
    "Loading aggregated district indicators...": "সমষ্টিগত জেলা সূচক লোড হচ্ছে...",
    "De-identified active enrollments across selected zone(s).": "নির্বাচিত অঞ্চলগুলিতে পরিচয়-মোছা সক্রিয় নথিভুক্তি।",
    "Aggregate count of cases queued for counsellor outreach.": "পরামর্শদাতার যোগাযোগের অপেক্ষায় থাকা কেসের সামগ্রিক সংখ্যা।",
    "Counselling, legal aid, housing, and medical linkages closed.": "সম্পন্ন পরামর্শ, আইনি সহায়তা, আবাসন ও চিকিৎসা সংযোগ।",
    "Avg Well-being Index": "গড় সুস্থতা সূচক",
    "Mean self-reported comfort across active district check-ins.": "জেলার সক্রিয় সুস্থতার খোঁজে স্ব-প্রতিবেদিত স্বস্তির গড়।",
    "Filtered trajectory of completed interventions, pending follow-ups, and average well-being index.":
      "সম্পন্ন হস্তক্ষেপ, অপেক্ষমাণ পরবর্তী যোগাযোগ ও গড় সুস্থতা সূচকের ছাঁকা প্রবণতা।",
    "Synthetic": "নমুনা",
    "Anonymized beneficiary distribution vs. completed interventions by block.": "ব্লকভিত্তিক বেনামী সুবিধাভোগীর বণ্টন ও সম্পন্ন হস্তক্ষেপ।",
    "Operational coverage metrics with zero individual identifiers.": "ব্যক্তিগত পরিচয় ছাড়া পরিষেবার কার্যকরী কভারেজের পরিমাপ।",
    "Reset the zone filter to inspect all regional blocks.": "সব আঞ্চলিক ব্লক দেখতে অঞ্চল ছাঁকনি রিসেট করুন।",
    "Show All Zones": "সব অঞ্চল দেখান",
    "Monitor partner agency workload, response speed, and referral capacity.":
      "অংশীদার সংস্থার কাজের চাপ, সাড়ার গতি ও রেফারেলের সক্ষমতা দেখুন।",
    "Filter by service category": "পরিষেবার ধরন অনুযায়ী ছাঁকুন",
    "Counselling": "পরামর্শ",
    "Legal Aid": "আইনি সহায়তা",
    "Shelter & Safety": "আশ্রয় ও নিরাপত্তা",
    "Medical Support": "চিকিৎসা সহায়তা",
    "Helpline Desk": "হেল্পলাইন ডেস্ক",
    "Filter by capacity load": "সক্ষমতার চাপ অনুযায়ী ছাঁকুন",
    "No service units match current filters": "বর্তমান ছাঁকনিতে কোনো পরিষেবা কেন্দ্র মেলেনি",
    "Reset your search, zone, category, or capacity filters to see partner units.":
      "অংশীদার কেন্দ্র দেখতে অনুসন্ধান, অঞ্চল, ধরন বা সক্ষমতার ছাঁকনি রিসেট করুন।",
    "Clear Service Filters": "পরিষেবার ছাঁকনি সরান",
    "Avg Response": "গড় সাড়া",
    "Generate and inspect anonymized operational briefs.": "বেনামী কার্যক্রমের সংক্ষিপ্ত প্রতিবেদন তৈরি ও পর্যালোচনা করুন।",
    "De-identified summary formatted for district review committees.": "জেলা পর্যালোচনা কমিটির জন্য পরিচয়-মোছা সারসংক্ষেপ।",
    "Enrolled Beneficiaries (Anon)": "নথিভুক্ত সুবিধাভোগী (বেনামী)",
    "Pending Follow-ups": "অপেক্ষমাণ পরবর্তী যোগাযোগ",
    "No report selected": "কোনো প্রতিবেদন বেছে নেওয়া হয়নি",
    "Choose a brief from the report list to view its de-identified metrics.":
      "পরিচয়-মোছা পরিমাপ দেখতে প্রতিবেদনের তালিকা থেকে একটি সংক্ষিপ্ত প্রতিবেদন বেছে নিন।",
    "Choose the option that best reflects your moment right now. There are no wrong answers.":
      "এই মুহূর্তে আপনার অবস্থা সবচেয়ে ভালোভাবে বোঝায় এমন বিকল্পটি বেছে নিন। কোনো উত্তরই ভুল নয়।",
    "1 = Very tired • 5 = Well rested": "১ = খুব ক্লান্ত • ৫ = ভালোভাবে বিশ্রাম",
    "1 = Unsettled • 5 = Comfortable": "১ = অস্থির • ৫ = স্বস্তিতে",
    "Text-based check-in reflection": "লিখিত সুস্থতার খোঁজ",
    "Optional text reflection": "ঐচ্ছিক লিখিত মতামত",
    "Share only what feels comfortable today": "আজ যতটুকু স্বচ্ছন্দ বোধ করেন ততটুকুই জানান",
    "Write a few sentences about how your day is going, your energy, or anything supportive you need right now...":
      "আপনার দিন কেমন যাচ্ছে, শক্তির অবস্থা বা এখন কী সহায়তা দরকার—কয়েকটি বাক্যে লিখুন...",
    "Write a brief thought if you wish—for example, how your morning went, what helped you rest, or anything on your mind...":
      "ইচ্ছা হলে সংক্ষেপে লিখুন—যেমন সকাল কেমন কেটেছে, বিশ্রামে কী সাহায্য করেছে বা মনে কী আছে...",
    "Marks this entry for human review in the counsellor demo view without sending external alerts.":
      "বাইরে সতর্কবার্তা না পাঠিয়ে এই নথিটি পরামর্শদাতার নমুনা দৃশ্যে মানবিক পর্যালোচনার জন্য চিহ্নিত করে।",
    "Saving Check-in...": "সুস্থতার খোঁজ সংরক্ষণ হচ্ছে...",
    "e.g., Schedule legal aid orientation on Dec 15": "যেমন: ১৫ ডিসেম্বর আইনি সহায়তার পরিচিতি নির্ধারণ করুন",
    "Document empathetic outreach outcomes, beneficiary preferences, and support coordination...":
      "সহানুভূতিশীল যোগাযোগের ফল, সুবিধাভোগীর পছন্দ ও সহায়তা সমন্বয় নথিভুক্ত করুন...",
    "Saved in the demo workspace for": "নমুনা কর্মক্ষেত্রে এর জন্য সংরক্ষিত:",
    "Saving Note...": "নোট সংরক্ষণ হচ্ছে...",
    "Add Follow-up Note": "পরবর্তী যোগাযোগের নোট যোগ করুন",
    "Morning (9 AM - 12 PM)": "সকাল (৯টা–১২টা)",
    "Afternoon (12 PM - 4 PM)": "দুপুর (১২টা–৪টা)",
    "Evening (4 PM - 8 PM)": "সন্ধ্যা (৪টা–৮টা)",
    "As soon as possible": "যত দ্রুত সম্ভব",
    "e.g., Prefer female counsellor, or would like help with shelter/welfare paperwork.":
      "যেমন: মহিলা পরামর্শদাতা পছন্দ, অথবা আশ্রয়/কল্যাণের কাগজপত্রে সহায়তা চাই।",
    "Demo mode: records this request in the synthetic queue without sending external alerts.":
      "নমুনা মোড: বাইরে সতর্কবার্তা না পাঠিয়ে এই অনুরোধটি কৃত্রিম তালিকায় রাখা হবে।",
    "Saving Request...": "অনুরোধ সংরক্ষণ হচ্ছে...",
    "Anonymous profile created for": "এর জন্য বেনামী প্রোফাইল তৈরি হয়েছে:",
    "Unable to create fictional demo profile right now.": "এখন নমুনা প্রোফাইল তৈরি করা যাচ্ছে না।",
    "Create a pseudonymous demonstration profile without providing any legal name, address, or phone number.":
      "আইনগত নাম, ঠিকানা বা ফোন নম্বর ছাড়াই ছদ্মনামের নমুনা প্রোফাইল তৈরি করুন।",
    "e.g., Willow-204 or Starling-11": "যেমন: Willow-204 বা Starling-11",
    "Generates a fresh anonymous account code and initializes an empty check-in history. Save the code and password to sign in again.":
      "নতুন বেনামী অ্যাকাউন্ট কোড তৈরি করে খালি সুস্থতার খোঁজের ইতিহাস শুরু করে। আবার সাইন ইন করতে কোড ও পাসওয়ার্ড সংরক্ষণ করুন।",
    "DEMO PREVIEW": "নমুনা প্রিভিউ",
    "Gentle, Anonymous Check-ins": "সহজ, বেনামী সুস্থতার খোঁজ",
    "Beneficiaries sign in using a pseudonymous code and record how rested, calm, or supported they feel in their preferred language.":
      "সুবিধাভোগীরা ছদ্মনাম কোডে সাইন ইন করে পছন্দের ভাষায় বিশ্রাম, শান্তি ও সহায়তার অনুভূতি নথিভুক্ত করেন।",
    "Longitudinal Well-being Signals": "সময়ের সঙ্গে সুস্থতার সংকেত",
    "Consistent check-in patterns highlight early signs of fatigue or distress as non-diagnostic decision support—never an automated label.":
      "নিয়মিত সুস্থতার খোঁজে ক্লান্তি বা মানসিক চাপের প্রাথমিক লক্ষণ দেখা যায়। এটি সিদ্ধান্তে সহায়তা, স্বয়ংক্রিয় রোগনির্ণয় নয়।",
    "Human-Led Outreach & Care": "মানব-নেতৃত্বাধীন যোগাযোগ ও যত্ন",
    "Trained counsellors review flagged trends, acknowledge alerts, and coordinate empathetic callbacks, shelter, medical, or legal support.":
      "প্রশিক্ষিত পরামর্শদাতারা চিহ্নিত প্রবণতা ও সতর্কতা পর্যালোচনা করে সহানুভূতিশীল ফোন, আশ্রয়, চিকিৎসা বা আইনি সহায়তার সমন্বয় করেন।",
    "Privacy-Preserving District Oversight": "গোপনীয়তা-সুরক্ষিত জেলা তদারকি",
    "District officers see only de-identified aggregate metrics to allocate counsellor staffing and regional resources responsibly.":
      "পরামর্শদাতা ও আঞ্চলিক সম্পদ যথাযথভাবে বরাদ্দ করতে জেলা কর্মকর্তারা কেবল পরিচয়-মোছা সামগ্রিক পরিমাপ দেখেন।",
    "Trauma-Informed by Design": "সংবেদনশীলতা-সচেতন নকশা",
    "Users are never forced to describe traumatic incidents. Check-ins focus on present comfort, rest, and immediate support needs.":
      "কাউকে বেদনাদায়ক ঘটনা বলতে বাধ্য করা হয় না। সুস্থতার খোঁজে বর্তমান স্বস্তি, বিশ্রাম ও তাৎক্ষণিক সহায়তার প্রয়োজনকে গুরুত্ব দেওয়া হয়।",
    "Multilingual Accessibility": "বহুভাষিক প্রবেশযোগ্যতা",
    "Built for regional inclusivity across English, Hindi, Marathi, Tamil, Bengali, and Telugu with calm, plain-language prompts.":
      "ইংরেজি, হিন্দি, মারাঠি, তামিল, বাংলা ও তেলুগুতে সহজ নির্দেশনার মাধ্যমে আঞ্চলিক অন্তর্ভুক্তির জন্য তৈরি।",
    "Early Distress Decision Support": "প্রাথমিক মানসিক চাপ শনাক্তে সিদ্ধান্ত-সহায়তা",
    "Visualizes multi-day well-being trajectories so care coordinators notice quiet dips before a crisis escalates.":
      "কয়েক দিনের সুস্থতার প্রবণতা দেখায়, যাতে সংকট বাড়ার আগেই যত্ন-সমন্বয়কারীরা পরিবর্তন বুঝতে পারেন।",
    "Coordinated Follow-up Tracking": "সমন্বিত পরবর্তী যোগাযোগের নজরদারি",
    "Counsellors log human outreach notes and track referrals across medical clinics, shelters, and legal aid cells.":
      "পরামর্শদাতারা মানবিক যোগাযোগের নোট রাখেন এবং চিকিৎসাকেন্দ্র, আশ্রয় ও আইনি সহায়তার রেফারেল অনুসরণ করেন।",
    "Zero-PII Aggregate Governance": "ব্যক্তিগত পরিচয়বিহীন সামগ্রিক পরিচালনা",
    "Strict role separation ensures district leadership views zone capacity and completion rates without accessing individual stories.":
      "কঠোর ভূমিকা-বিভাজনে জেলা নেতৃত্ব ব্যক্তিগত বিবরণ ছাড়াই এলাকার সক্ষমতা ও সম্পন্নতার হার দেখতে পারে।",
    "Unified Three-Role Ecosystem": "তিন ভূমিকার সমন্বিত ব্যবস্থা",
    "Connects survivor comfort, counsellor continuity, and district resource planning inside one cohesive, calm interface.":
      "একটি শান্ত, সমন্বিত ইন্টারফেসে সুবিধাভোগীর স্বস্তি, পরামর্শদাতার ধারাবাহিকতা ও জেলা সম্পদ-পরিকল্পনাকে যুক্ত করে।",
    "Choose a stakeholder perspective to explore ManasRaksha AI. All records, charts, and notifications in this environment are synthetic demonstration data.":
      "ManasRaksha AI দেখতে একটি ভূমিকা বেছে নিন। এখানে সব নথি, চার্ট ও বিজ্ঞপ্তি কেবল নমুনার কৃত্রিম তথ্য।",
    "Human Support & Intervention": "মানবিক সহায়তা ও হস্তক্ষেপ",
    "View Counsellor Workflow": "পরামর্শদাতার কার্যপ্রবাহ দেখুন",
    "Privacy & Safety Architecture": "গোপনীয়তা ও সুরক্ষা ব্যবস্থা",
    "De-Identified District Views": "পরিচয়-মোছা জেলা দৃশ্য",
    "ManasRaksha AI is a trauma-informed digital well-being and early distress monitoring prototype designed to connect survivors with dignified, human-led care without invasive questioning.":
      "ManasRaksha AI সংবেদনশীলতা-সচেতন ডিজিটাল সুস্থতা ও প্রাথমিক মানসিক চাপ পর্যবেক্ষণের একটি নমুনা, যা অপ্রয়োজনীয় প্রশ্ন ছাড়াই মানুষকে মর্যাদাপূর্ণ মানবিক যত্নের সঙ্গে যুক্ত করে।",
    "Prototype Environment • Synthetic Demonstration Data Only": "নমুনা পরিবেশ • কেবল কৃত্রিম প্রদর্শনী তথ্য",
    "Role Selection & Demo Login": "ভূমিকা বেছে নমুনায় সাইন ইন",
    "How Well-being Check-ins Work": "সুস্থতার খোঁজ কীভাবে কাজ করে",
    "Human-in-the-Loop Intervention": "মানব-অংশগ্রহণমূলক হস্তক্ষেপ",
    "Privacy & Anonymity Architecture": "গোপনীয়তা ও বেনামি ব্যবস্থাপনা",
    "ManasRaksha AI — Intelligent Victim Well-being and Early Distress Monitoring System.":
      "ManasRaksha AI — সুবিধাভোগীর সুস্থতা ও প্রাথমিক মানসিক চাপ পর্যবেক্ষণ ব্যবস্থা।",
    "Your profile uses an anonymous token, never your legal name in analytics.":
      "আপনার প্রোফাইলে বেনামী টোকেন ব্যবহৃত হয়; বিশ্লেষণে কখনো আপনার আইনগত নাম ব্যবহার হয় না।",
    "District officer dashboards only view aggregated counts across zones.":
      "জেলা কর্মকর্তাদের ড্যাশবোর্ডে কেবল এলাকার সামগ্রিক সংখ্যা দেখা যায়।",
    "You are never required to recount traumatic events to receive support.":
      "সহায়তা পেতে আপনাকে কখনো বেদনাদায়ক ঘটনার বিবরণ দিতে হয় না।",
    "Close Registration": "নিবন্ধন বন্ধ করুন",
  },
  Telugu: {
    "Victim Support Portal": "లబ్ధిదారుల సహాయ పోర్టల్",
    "Private, gentle daily well-being check-ins & support access":
      "ప్రైవేట్ రోజువారీ క్షేమ నమోదు మరియు సహాయం",
    "Synthetic Demo Data": "నమూనా కోసం కల్పిత డేటా",
    "New Fictional Profile": "కొత్త కల్పిత ప్రొఫైల్",
    "Anonymous Profile Active": "అజ్ఞాత ప్రొఫైల్ క్రియాశీలంగా ఉంది",
    "Anonymous Code": "అజ్ఞాత కోడ్",
    "Region Tag": "ప్రాంతం",
    "Assigned Team": "కేటాయించిన బృందం",
    "Preferred Language": "ఇష్టమైన భాష",
    "Recorded Check-ins": "నమోదైన క్షేమ వివరాలు",
    "Average Comfort Index": "సగటు సౌకర్య సూచిక",
    "Human Support Requests": "మానవ సహాయ అభ్యర్థనలు",
    "Daily & Text-Based Well-being Check-in": "రోజువారీ మరియు వ్రాతపూర్వక క్షేమ నమోదు",
    "Select how you feel today or submit a text-based reflection in":
      "ఈరోజు మీ భావాన్ని ఎంచుకోండి లేదా ఈ భాషలో వ్రాసి తెలియజేయండి:",
    "Gentle & Optional": "సున్నితమైనది మరియు ఐచ్ఛికం",
    "Personal Well-being Trend": "వ్యక్తిగత క్షేమ ధోరణి",
    "Previous Check-in History": "మునుపటి క్షేమ నమోదు చరిత్ర",
    "Search reflections...": "వ్రాతలను వెతకండి...",
    "All Moods": "అన్ని మనోభావాలు",
    "Text Check-in": "వ్రాతపూర్వక క్షేమ నమోదు",
    "Support Flagged": "సహాయం కోసం గుర్తించబడింది",
    "Request Human Support": "మానవ సహాయాన్ని అభ్యర్థించండి",
    "Your Support Requests": "మీ సహాయ అభ్యర్థనలు",
    "Preferred Language, Privacy & Demo Controls":
      "ఇష్టమైన భాష, గోప్యత మరియు నమూనా నియంత్రణలు",
    "Portal Language Preference": "పోర్టల్ భాష",
    "Choose the language you are most comfortable reading and writing in.":
      "చదవడానికి, వ్రాయడానికి మీకు సౌకర్యంగా ఉండే భాషను ఎంచుకోండి.",
    "Register New Fictional Profile": "కొత్త కల్పిత ప్రొఫైల్‌ను నమోదు చేయండి",
    "Trauma-Informed Privacy Guarantees": "సున్నితత్వంతో కూడిన గోప్యతా హామీలు",
    "Retry": "మళ్లీ ప్రయత్నించండి",
    "Dismiss": "తీసివేయండి",
    "Loading your anonymous well-being workspace...":
      "మీ అజ్ఞాత క్షేమ కార్యస్థలం లోడ్ అవుతోంది...",
    "Welcome & Overview": "స్వాగతం మరియు అవలోకనం",
    "Daily Check-in": "రోజువారీ క్షేమ నమోదు",
    "Well-being Trends": "క్షేమ ధోరణులు",
    "Check-in History": "క్షేమ నమోదు చరిత్ర",
    "Human Support": "మానవ సహాయం",
    "Language & Profile": "భాష మరియు ప్రొఫైల్",
    "Switch Demo Portal": "నమూనా పోర్టల్‌ను మార్చండి",
    "Public Overview": "సార్వజనిక అవలోకనం",
    "Switch Role / Exit Demo": "పాత్రను మార్చండి / నమూనా నుండి నిష్క్రమించండి",
    "Select website language": "వెబ్‌సైట్ భాషను ఎంచుకోండి",
    "Victim Portal": "లబ్ధిదారుల పోర్టల్",
    "Counsellor": "కౌన్సిలర్",
    "District Officer": "జిల్లా అధికారి",
    "Demo Session": "నమూనా సెషన్",
    "Workspace": "కార్యస్థలం",
    "Counsellor Workspace": "కౌన్సిలర్ కార్యస్థలం",
    "District Officer Portal": "జిల్లా అధికారి పోర్టల్",
    "Counsellor Overview": "కౌన్సిలర్ అవలోకనం",
    "District Overview": "జిల్లా అవలోకనం",
    "Geographical Zones": "భౌగోళిక ప్రాంతాలు",
    "Service Coordination": "సేవల సమన్వయం",
    "Aggregate Reports": "సమగ్ర నివేదికలు",
    "Alerts to Acknowledge": "ధృవీకరించాల్సిన హెచ్చరికలు",
    "Alert Review Queue": "హెచ్చరికల సమీక్ష జాబితా",
    "Cases & Follow-ups": "కేసులు మరియు తదుపరి చర్యలు",
    "Case Detail View": "కేసు వివరాలు",
    "Alert Review & Acknowledgement": "హెచ్చరికల సమీక్ష మరియు ధృవీకరణ",
    "Synthetic Case Directory": "కల్పిత కేసుల జాబితా",
    "Active Synthetic Cases": "క్రియాశీల కల్పిత కేసులు",
    "Follow-up Status": "తదుపరి చర్య స్థితి",
    "Pending Follow-up": "తదుపరి చర్య పెండింగ్‌లో ఉంది",
    "All Zones": "అన్ని ప్రాంతాలు",
    "No active alerts": "క్రియాశీల హెచ్చరికలు లేవు",
    "No matching synthetic cases": "సరిపోలే కల్పిత కేసులు లేవు",
    "No check-ins submitted yet": "ఇంకా క్షేమ నమోదు సమర్పించలేదు",
    "Human Follow-up Notes": "మానవ తదుపరి చర్యల గమనికలు",
    "Intervention Tracking": "సహాయ చర్యల ట్రాకింగ్",
    "Registered Beneficiaries": "నమోదైన లబ్ధిదారులు",
    "Aggregated District-Level Trends": "జిల్లా స్థాయి సమగ్ర ధోరణులు",
    "Geographical Distribution": "భౌగోళిక పంపిణీ",
    "Zone-Level Aggregate Summary": "ప్రాంత స్థాయి సమగ్ర సారాంశం",
    "Service Coordination Tracking": "సేవల సమన్వయ ట్రాకింగ్",
    "District Reports Interface": "జిల్లా నివేదికల తెర",
    "Selected Report Preview": "ఎంచుకున్న నివేదిక ప్రివ్యూ",
    "Demo Access Portal": "నమూనా ప్రవేశ పోర్టల్",
    "Role Selection & Demo Sign-In": "పాత్రను ఎంచుకుని నమూనాలో సైన్ ఇన్ చేయండి",
    "Account Username": "ఖాతా వినియోగదారు పేరు",
    "Account Password": "ఖాతా పాస్‌వర్డ్",
    "Enter Demo Workspace": "నమూనా కార్యస్థలంలోకి వెళ్లండి",
    "No check-ins recorded yet": "ఇంకా క్షేమ నమోదు లేదు",
    "No matching check-in entries": "సరిపోలే క్షేమ నమోదులు లేవు",
    "No support requests queued": "సహాయ అభ్యర్థనలు క్యూలో లేవు",
    "Preferred way to connect": "సంప్రదించడానికి ఇష్టమైన మార్గం",
    "Comfortable time window": "అనుకూలమైన సమయం",
    "Confidential Chat": "గోప్యమైన చాట్",
    "Voice Callback": "ఫోన్ ద్వారా తిరిగి సంప్రదింపు",
    "Support Centre Visit": "సహాయ కేంద్ర సందర్శన",
    "Save Daily Check-in": "రోజువారీ క్షేమ నమోదును సేవ్ చేయండి",
    "Submit Text Check-in": "వ్రాతపూర్వక క్షేమ నమోదును సమర్పించండి",
    "Preferred language updated.": "ఇష్టమైన భాష నవీకరించబడింది.",
    "Could not update language preference.": "భాషా ప్రాధాన్యతను నవీకరించలేకపోయాము.",
    "Authentication is required.": "సైన్ ఇన్ చేయాలి.",
    "Compassionate Support. Safer Futures.": "కరుణతో కూడిన సహాయం. సురక్షిత భవిష్యత్తు.",
    "How It Works": "ఇది ఎలా పనిచేస్తుంది",
    "Capabilities": "సామర్థ్యాలు",
    "Well-being Model": "క్షేమ నమూనా",
    "Human Care": "మానవ సంరక్షణ",
    "Privacy": "గోప్యత",
    "Demo Login": "నమూనా సైన్ ఇన్",
    "Open Demo Login": "నమూనా సైన్ ఇన్ తెరవండి",
    "Three Role Portals": "మూడు పాత్రల పోర్టళ్లు",
    "Role-Based Care Architecture": "పాత్ర ఆధారిత సంరక్షణ నిర్మాణం",
    "Core Capabilities": "ప్రధాన సామర్థ్యాలు",
    "Built for calm accessibility and institutional trust":
      "సులభ వినియోగం మరియు సంస్థాగత నమ్మకం కోసం రూపొందించబడింది",
    "Well-being Monitoring Model": "క్షేమ పర్యవేక్షణ నమూనా",
    "Decision support, never automated diagnosis": "నిర్ణయ సహాయం మాత్రమే; ఆటోమేటిక్ నిర్ధారణ కాదు",
    "Every signal connects to real human care teams":
      "ప్రతి సంకేతం నిజమైన మానవ సంరక్షణ బృందంతో అనుసంధానమవుతుంది",
    "Protected anonymity at every layer": "ప్రతి స్థాయిలో రక్షిత అజ్ఞాతత్వం",
    "No Forced Incident Recall": "సంఘటనలను గుర్తుచేసుకోవాల్సిన బలవంతం లేదు",
    "All Categories": "అన్ని వర్గాలు",
    "All Capacities": "అన్ని సామర్థ్య స్థాయిలు",
    "Available": "అందుబాటులో ఉంది",
    "Moderate Load": "మధ్యస్థ పనిభారం",
    "High Load": "అధిక పనిభారం",
    "Active": "క్రియాశీలం",
    "Completed": "పూర్తయింది",
    "Generate Snapshot": "సారాంశాన్ని రూపొందించండి",
    "Preview Brief": "సారాంశాన్ని చూడండి",
    "Current Filtered Aggregate Figures": "ప్రస్తుత వడపోసిన సమగ్ర గణాంకాలు",
    "Interventions Completed": "పూర్తయిన సహాయ చర్యలు",
    "Follow-ups Pending": "తదుపరి చర్యలు పెండింగ్‌లో ఉన్నాయి",
    "Avg Well-being (0-10)": "సగటు క్షేమ సూచిక (0–10)",
    "Well-being Index": "క్షేమ సూచిక",
    "Registered Beneficiaries (Anon)": "నమోదైన లబ్ధిదారులు (అజ్ఞాతం)",
    "Checking your sign-in...": "మీ సైన్ ఇన్‌ను తనిఖీ చేస్తున్నాము...",
    "Never required to describe incidents": "సంఘటనలను వివరించాల్సిన అవసరం లేదు",
    "How rested did you feel?": "మీకు ఎంత విశ్రాంతిగా అనిపించింది?",
    "Sense of calm & safety today": "ఈరోజు ప్రశాంతత మరియు భద్రత భావన",
    "Flag for a gentle human check-in": "సున్నితమైన మానవ సంప్రదింపుకు గుర్తించండి",
    "Search service unit...": "సేవా కేంద్రాన్ని వెతకండి...",
    "All Signal Tiers": "అన్ని సంకేత స్థాయిలు",
    "All Follow-up States": "అన్ని తదుపరి చర్య స్థితులు",
    "All District Zones": "జిల్లాలోని అన్ని ప్రాంతాలు",
    "Filter dashboard by timeframe": "కాలవ్యవధి ప్రకారం డ్యాష్‌బోర్డ్‌ను వడపోసుకోండి",
    "Filter dashboard by geographical zone": "భౌగోళిక ప్రాంతం ప్రకారం డ్యాష్‌బోర్డ్‌ను వడపోసుకోండి",
    "Last 6 Months": "గత 6 నెలలు",
    "Last 3 Months": "గత 3 నెలలు",
    "Current Month": "ప్రస్తుత నెల",
    "Strict Aggregate Privacy Boundary:": "సమగ్ర సమాచారం కోసం కఠిన గోప్యతా పరిమితి:",
    "No zones selected": "ఏ ప్రాంతమూ ఎంచుకోలేదు",
    "Zone": "ప్రాంతం",
    "Enrolled": "నమోదైంది",
    "Adherence": "క్రమబద్ధత",
    "Pending": "పెండింగ్",
    "Avg Index": "సగటు సూచిక",
    "Generating...": "రూపొందిస్తోంది...",
    "Export JSON (Anon)": "అజ్ఞాత JSON ఎగుమతి చేయండి",
    "Preferred Support Mode": "ఇష్టమైన సహాయ విధానం",
    "Fictional Alias / Pseudonym": "కల్పిత పేరు / మారుపేరు",
    "Age Group": "వయస్సు వర్గం",
    "District Zone (Demo)": "జిల్లా ప్రాంతం (నమూనా)",
    "Register & Open Portal": "నమోదు చేసి పోర్టల్ తెరవండి",
    "Protected Demo Sign-In:": "రక్షిత నమూనా సైన్ ఇన్:",
    "Role Demo Sign-In": "పాత్ర ఆధారిత నమూనా సైన్ ఇన్",
    "Register Fictional Beneficiary": "కల్పిత లబ్ధిదారుని నమోదు చేయండి",
    "1. Select a Demo Portal Role": "1. నమూనా పోర్టల్ పాత్రను ఎంచుకోండి",
    "Continuing as": "ఈ పాత్రలో కొనసాగుతున్నారు:",
    "Opening Workspace...": "కార్యస్థలాన్ని తెరుస్తోంది...",
    "Unable to authenticate this account.": "ఈ ఖాతాతో సైన్ ఇన్ చేయలేకపోయాము.",
    "Outreach Mode": "సంప్రదింపు విధానం",
    "Planned Next Step": "తదుపరి ప్రణాళిక",
    "Human Follow-up Observation": "మానవ తదుపరి చర్య పరిశీలన",
    "Phone Check-in": "ఫోన్ ద్వారా క్షేమ నమోదు",
    "In-Person Session": "నేరుగా సమావేశం",
    "Secure Message": "సురక్షిత సందేశం",
    "Care Plan Review": "సంరక్షణ ప్రణాళిక సమీక్ష",
    "Anything you would like the care coordinator to know (optional)":
      "సంరక్షణ సమన్వయకర్తకు ఏదైనా తెలియజేయాలనుకుంటున్నారా (ఐచ్ఛికం)",
    "Anonymous Beneficiary Registration (Fictional Data)": "అజ్ఞాత లబ్ధిదారుల నమోదు (కల్పిత సమాచారం)",
    "Zero PII Required": "వ్యక్తిగత గుర్తింపు సమాచారం అవసరం లేదు",
    "Creating Profile...": "ప్రొఫైల్‌ను రూపొందిస్తోంది...",
    "Counsellor Dashboard": "కౌన్సిలర్ డ్యాష్‌బోర్డ్",
    "District Officer Dashboard": "జిల్లా అధికారి డ్యాష్‌బోర్డ్",
    "Care Principles": "సంరక్షణ సూత్రాలు",
    "Platform Portals": "ప్లాట్‌ఫారమ్ పోర్టళ్లు",
    "AI assists human judgement; it never replaces care teams.":
      "AI మానవ నిర్ణయానికి సహాయపడుతుంది; సంరక్షణ బృందాల స్థానాన్ని తీసుకోదు.",
    "Demo UI only. No active AI diagnostics or external notifications are connected.":
      "నమూనా UI మాత్రమే. క్రియాశీల AI నిర్ధారణ లేదా బాహ్య నోటిఫికేషన్లు అనుసంధానించలేదు.",
    "ManasRaksha AI • Trauma-Informed Well-being Platform": "ManasRaksha AI • సున్నితత్వంతో కూడిన క్షేమ వేదిక",
    "ManasRaksha AI is an intelligent victim well-being and early distress monitoring platform designed to help survivors check in safely, empower counsellors with thoughtful decision support, and guide district care coordination without exposing personal identities.":
      "ManasRaksha AI క్షేమం మరియు ప్రారంభ ఒత్తిడిని పర్యవేక్షించే వేదిక. ఇది సురక్షితంగా తమ స్థితిని తెలియజేయడానికి, కౌన్సిలర్లకు నిర్ణయ సహాయం అందించడానికి, వ్యక్తిగత గుర్తింపును బయటపెట్టకుండా జిల్లా సంరక్షణ సమన్వయానికి తోడ్పడుతుంది.",
    "Explore Interactive Demo": "ఇంటరాక్టివ్ నమూనాను చూడండి",
    "Open Victim Support Portal": "లబ్ధిదారుల సహాయ పోర్టల్ తెరవండి",
    "Anonymous beneficiary codes": "అజ్ఞాత లబ్ధిదారు కోడ్‌లు",
    "Non-diagnostic AI decision support": "నిర్ధారణ చేయని AI నిర్ణయ సహాయం",
    "Synthetic demo data only": "కల్పిత నమూనా సమాచారం మాత్రమే",
    "Jump directly into any workspace or use the guided role selector.":
      "ఏ కార్యస్థలానికైనా నేరుగా వెళ్లండి లేదా మార్గదర్శక పాత్ర ఎంపికను ఉపయోగించండి.",
    "Anonymous check-ins, mood trends & human callback": "అజ్ఞాత క్షేమ నమోదు, మనోభావ ధోరణులు మరియు మానవ కాల్‌బ్యాక్",
    "Alert review, case trends & follow-up notes": "హెచ్చరిక సమీక్ష, కేసు ధోరణులు మరియు తదుపరి చర్యల గమనికలు",
    "De-identified zone analytics & service capacity": "గుర్తింపు తొలగించిన ప్రాంత గణాంకాలు మరియు సేవా సామర్థ్యం",
    "Dignified continuity from daily check-in to coordinated care":
      "రోజువారీ క్షేమ నమోదు నుంచి సమన్వయ సంరక్షణ వరకు గౌరవప్రదమైన కొనసాగింపు",
    "Designed in alignment with trauma-informed healthcare principles, every interaction minimizes friction while keeping trained humans at the centre of every care decision.":
      "సున్నితత్వంతో కూడిన ఆరోగ్య సూత్రాలకు అనుగుణంగా రూపొందించబడింది. ప్రతి పరస్పర చర్య సులభంగా ఉండి, సంరక్షణ నిర్ణయాలలో శిక్షణ పొందిన వ్యక్తులను కేంద్రంగా ఉంచుతుంది.",
    "Survivors check in using gentle mood descriptors, sleep rest ratings, and optional brief reflections. Instead of clinical interrogation, ManasRaksha AI focuses on longitudinal shifts in comfort and rest.":
      "సులభమైన మనోభావ ఎంపికలు, నిద్ర-విశ్రాంతి రేటింగ్‌లు మరియు ఐచ్ఛిక చిన్న గమనికలతో లబ్ధిదారులు తమ స్థితిని తెలియజేస్తారు. వైద్య విచారణకు బదులుగా, కాలక్రమేణా సౌకర్యం మరియు విశ్రాంతిలో మార్పులను ManasRaksha AI గమనిస్తుంది.",
    "When several consecutive entries indicate elevated strain or a beneficiary selects “Flag for a gentle human check-in”, the system surfaces a clear, non-diagnostic decision-support prompt to the assigned counsellor.":
      "వరుస నమోదుల్లో ఒత్తిడి పెరిగినట్లు కనిపించినప్పుడు లేదా లబ్ధిదారు “సున్నితమైన మానవ సంప్రదింపుకు గుర్తించండి” ఎంచుకున్నప్పుడు, వ్యవస్థ కేటాయించిన కౌన్సిలర్‌కు స్పష్టమైన, నిర్ధారణ కాని సహాయక సూచనను చూపుతుంది.",
    "Prototype Note:": "ప్రోటోటైప్ గమనిక:",
    "In this frontend preview, trend indicators and check-in scores run on synthetic demonstration data without live ML inference.":
      "ఈ ఫ్రంట్‌ఎండ్ ప్రివ్యూలో ధోరణి సూచికలు మరియు క్షేమ నమోదు స్కోర్లు కల్పిత నమూనా సమాచారంపై ఆధారపడతాయి; ప్రత్యక్ష ML విశ్లేషణ లేదు.",
    "Technology can lower the barrier to asking for help, but healing requires compassionate human presence. Beneficiaries choose how and when they prefer to be contacted—chat, voice callback, or in-person centre visit.":
      "సహాయం కోరడాన్ని సాంకేతికత సులభం చేయగలదు; కోలుకోవడానికి కరుణతో కూడిన మానవ సహవాసం అవసరం. చాట్, ఫోన్ కాల్ లేదా కేంద్రాన్ని సందర్శించడం వంటి సంప్రదింపు విధానాన్ని, సమయాన్ని లబ్ధిదారులు ఎంచుకుంటారు.",
    "Counsellors coordinate multi-agency referrals across transitional shelters, legal aid advocates, medical clinics, and community welfare desks while tracking follow-up continuity.":
      "కౌన్సిలర్లు ఆశ్రయ కేంద్రాలు, న్యాయ సహాయం, వైద్య కేంద్రాలు మరియు సమాజ సంక్షేమ సేవల మధ్య సూచనలను సమన్వయం చేస్తూ తదుపరి చర్యల కొనసాగింపును పర్యవేక్షిస్తారు.",
    "ManasRaksha AI separates personal identity from well-being telemetry. Beneficiaries interact via anonymous tokens, counsellors view only their assigned case context, and district officers access strictly aggregated regional statistics.":
      "ManasRaksha AI వ్యక్తిగత గుర్తింపును క్షేమ సమాచారంతో వేరు చేస్తుంది. లబ్ధిదారులు అజ్ఞాత టోకెన్లను ఉపయోగిస్తారు, కౌన్సిలర్లు తమకు కేటాయించిన కేసులను మాత్రమే చూస్తారు, జిల్లా అధికారులు సమగ్ర ప్రాంతీయ గణాంకాలను మాత్రమే పొందుతారు.",
    "Check-ins never require recounting traumatic events to access support services.":
      "సహాయ సేవలను పొందడానికి బాధాకర సంఘటనలను వివరించాల్సిన అవసరం లేదు.",
    "Regional dashboards track capacity and intervention outcomes without personal victim names.":
      "ప్రాంతీయ డ్యాష్‌బోర్డ్‌లు వ్యక్తిగత పేర్లు లేకుండా సేవా సామర్థ్యం మరియు సహాయ ఫలితాలను చూపుతాయి.",
    "Designed for regional inclusivity across English, Hindi, Marathi, Tamil, Bengali, and Telugu with calm, plain-language prompts.":
      "ఇంగ్లీష్, హిందీ, మరాఠీ, తమిళం, బెంగాలీ మరియు తెలుగు భాషల్లో సులభమైన సూచనలతో ప్రాంతీయ సమ్మిళితత్వం కోసం రూపొందించబడింది.",
    "Every small check-in helps track your comfort over time.":
      "ప్రతి చిన్న క్షేమ నమోదు కాలక్రమేణా మీ సౌకర్యాన్ని అర్థం చేసుకోవడానికి సహాయపడుతుంది.",
    "No check-ins yet": "ఇంకా క్షేమ నమోదులు లేవు",
    "Connect with a trained coordinator whenever you wish.":
      "మీకు కావాలనిపించినప్పుడు శిక్షణ పొందిన సమన్వయకర్తను సంప్రదించండి.",
    "Automatically updates as you submit daily or text-based check-ins.":
      "రోజువారీ లేదా వ్రాతపూర్వక క్షేమ నమోదులను సమర్పించినప్పుడు ఇది ఆటోమేటిక్‌గా నవీకరించబడుతుంది.",
    "Scale 1 – 10 (Self-Reported)": "స్థాయి 1–10 (స్వయంగా నమోదు చేసినది)",
    "Review or filter your past entries at your own pace.":
      "మీకు అనుకూలమైనప్పుడు గత నమోదులను చూడండి లేదా వడపోసుకోండి.",
    "Filter check-ins by mood": "మనోభావం ప్రకారం క్షేమ నమోదులను వడపోసుకోండి",
    "Your check-in timeline will appear here as soon as you save your first mood or text-based check-in.":
      "మొదటి మనోభావం లేదా వ్రాతపూర్వక క్షేమ నమోదును సేవ్ చేసిన వెంటనే దాని క్రమం ఇక్కడ కనిపిస్తుంది.",
    "No check-ins matched your search phrase or mood filter.":
      "మీ శోధన లేదా మనోభావ వడపోతకు సరిపోయే క్షేమ నమోదులు లేవు.",
    "Go to Check-in Form": "క్షేమ నమోదు ఫారమ్‌కు వెళ్లండి",
    "Clear Filters": "వడపోతలను తీసివేయండి",
    "Rest": "విశ్రాంతి",
    "Calm": "ప్రశాంతత",
    "Reach out to a compassionate care coordinator on your preferred terms.":
      "మీకు నచ్చిన విధంగా శ్రద్ధగల సంరక్షణ సమన్వయకర్తను సంప్రదించండి.",
    "Simulated callback & chat queue status.": "నమూనా కాల్‌బ్యాక్ మరియు చాట్ క్యూ స్థితి.",
    "Use the form beside this card anytime you would like to request a confidential chat or callback.":
      "గోప్యమైన చాట్ లేదా కాల్‌బ్యాక్ కోరేందుకు పక్కనున్న ఫారమ్‌ను ఎప్పుడైనా ఉపయోగించండి.",
    "Window": "సమయం",
    "Adjust your display prompts, register a fictional profile, or reset demo data.":
      "ప్రదర్శన సూచనలను మార్చండి, కల్పిత ప్రొఫైల్ నమోదు చేయండి లేదా నమూనా డేటాను రీసెట్ చేయండి.",
    "Select portal language": "పోర్టల్ భాషను ఎంచుకోండి",
    "Resetting...": "రీసెట్ అవుతోంది...",
    "Reset Demo Baseline": "నమూనా డేటాను రీసెట్ చేయండి",
    "Human-led case review, follow-up status updates & intervention tracking":
      "మానవ నేతృత్వంలోని కేసు సమీక్ష, తదుపరి చర్యల స్థితి నవీకరణలు మరియు సహాయ చర్యల పర్యవేక్షణ",
    "Sign in with an account configured for the selected role. All records are synthetic; this prototype does not verify clinical credentials.":
      "ఎంచుకున్న పాత్ర కోసం ఏర్పాటు చేసిన ఖాతాతో సైన్ ఇన్ చేయండి. అన్ని రికార్డులు కల్పిత నమూనాలు; ఈ నమూనా వైద్య అర్హతలను ధృవీకరించదు.",
    "Self-paced & Anonymous": "మీకు నచ్చిన వేగంతో, అజ్ఞాతంగా",
    "Care Coordination Team": "సంరక్షణ సమన్వయ బృందం",
    "Aggregate Oversight": "సమగ్ర పర్యవేక్షణ",
    "Beneficiary / Survivor Portal": "లబ్ధిదారు / బాధితుల పోర్టల్",
    "Private daily check-ins, wellbeing trends, and gentle human support requests.":
      "ప్రైవేట్ రోజువారీ క్షేమ నమోదు, క్షేమ ధోరణులు మరియు సున్నితమైన మానవ సహాయ అభ్యర్థనలు.",
    "Review decision-support alerts, longitudinal check-ins, and log human follow-ups.":
      "నిర్ణయ సహాయక హెచ్చరికలు, కాలక్రమ క్షేమ నమోదులను సమీక్షించి, మానవ తదుపరి చర్యలను నమోదు చేయండి.",
    "District Nodal Officer": "జిల్లా నోడల్ అధికారి",
    "Privacy-preserving regional capacity, service coordination, and aggregate reporting.":
      "గోప్యతను కాపాడే ప్రాంతీయ సామర్థ్యం, సేవల సమన్వయం మరియు సమగ్ర నివేదికలు.",
    "Account:": "ఖాతా:",
    "Enter the username for this account.": "ఈ ఖాతా వినియోగదారు పేరును నమోదు చేయండి.",
    "Username must be under 80 characters.": "వినియోగదారు పేరు 80 అక్షరాల కంటే తక్కువగా ఉండాలి.",
    "Password must contain at least 12 characters.": "పాస్‌వర్డ్‌లో కనీసం 12 అక్షరాలు ఉండాలి.",
    "AI Decision-Support Notice (Non-Diagnostic):": "AI నిర్ణయ సహాయక ప్రకటన (నిర్ధారణ కాదు):",
    "Trend signals and alert tiers summarize self-reported check-in patterns to assist care prioritization. They are not clinical diagnoses or live automated predictions.":
      "సహాయానికి ప్రాధాన్యత ఇవ్వడంలో తోడ్పడేందుకు ధోరణి సంకేతాలు, హెచ్చరిక స్థాయులు స్వీయ-నివేదిత క్షేమ నమోదులను సంగ్రహిస్తాయి. ఇవి వైద్య నిర్ధారణలు లేదా ప్రత్యక్ష ఆటోమేటిక్ అంచనాలు కావు.",
    "Loading synthetic case queue and alerts...": "కల్పిత కేసుల క్యూ, హెచ్చరికలు లోడ్ అవుతున్నాయి...",
    "Review non-diagnostic well-being signals and acknowledge outreach readiness.":
      "నిర్ధారణ కాని క్షేమ సంకేతాలను సమీక్షించి, సంప్రదింపుకు సిద్ధంగా ఉన్నట్లు నిర్ధారించండి.",
    "Unacknowledged": "నిర్ధారించనివి",
    "All decision-support observations have been cleared.": "అన్ని నిర్ణయ సహాయక పరిశీలనలు సమీక్షించబడ్డాయి.",
    "Inspect Case": "కేసును పరిశీలించండి",
    "Acknowledged": "నిర్ధారించబడింది",
    "Saving...": "సేవ్ అవుతోంది...",
    "Acknowledge": "నిర్ధారించండి",
    "Search, filter by follow-up status or zone, and select a case to update.":
      "వెతకండి, తదుపరి చర్య స్థితి లేదా ప్రాంతం ప్రకారం వడపోసి, నవీకరణకు కేసును ఎంచుకోండి.",
    "Search code, zone, language...": "కోడ్, ప్రాంతం లేదా భాషను వెతకండి...",
    "Filter by alert tier": "హెచ్చరిక స్థాయి ప్రకారం వడపోయండి",
    "Priority Follow-up": "ప్రాధాన్యత తదుపరి చర్య",
    "Elevated Attention": "అధిక శ్రద్ధ",
    "Gentle Check-in": "సున్నితమైన క్షేమ నమోదు",
    "Steady Progress": "స్థిరమైన పురోగతి",
    "Filter by follow-up status": "తదుపరి చర్య స్థితి ప్రకారం వడపోయండి",
    "Filter by district zone": "జిల్లా ప్రాంతం ప్రకారం వడపోయండి",
    "Try broadening your search text or clearing one of the active filters.":
      "శోధన పదాలను విస్తరించండి లేదా క్రియాశీల వడపోతలలో ఒకదాన్ని తొలగించండి.",
    "Index": "సూచిక",
    "Last check-in": "చివరి క్షేమ నమోదు",
    "Age": "వయస్సు",
    "Individual Synthetic Case Overview": "వ్యక్తిగత కల్పిత కేసు అవలోకనం",
    "Lead": "బాధ్యులు",
    "Well-being Trend Chart (Self-Reported)": "క్షేమ ధోరణి చార్ట్ (స్వీయ నివేదిక)",
    "Current Index": "ప్రస్తుత సూచిక",
    "Recent Check-in History": "ఇటీవలి క్షేమ నమోదు చరిత్ర",
    "This newly enrolled synthetic profile has not recorded a check-in yet.":
      "కొత్తగా నమోదు చేసిన ఈ కల్పిత ప్రొఫైల్‌లో ఇంకా క్షేమ నమోదు లేదు.",
    "Log supportive outreach and care coordination updates.":
      "మద్దతు సంప్రదింపులు, సంరక్షణ సమన్వయ నవీకరణలను నమోదు చేయండి.",
    "No follow-up notes logged": "తదుపరి చర్య గమనికలు నమోదు కాలేదు",
    "Add the first human outreach note above to begin documenting care continuity.":
      "సంరక్షణ కొనసాగింపును నమోదు చేయడం ప్రారంభించడానికి పైభాగంలో మొదటి మానవ సంప్రదింపు గమనికను జోడించండి.",
    "Next step": "తదుపరి దశ",
    "Click a status pill to update simulated coordination progress.":
      "కల్పిత సమన్వయ పురోగతిని నవీకరించడానికి స్థితి బటన్‌ను ఎంచుకోండి.",
    "No active referrals linked yet": "క్రియాశీల సూచనలు ఇంకా జోడించబడలేదు",
    "Partner agency linkages (counselling, shelter, legal aid) will appear here once initiated.":
      "కౌన్సెలింగ్, ఆశ్రయం, న్యాయ సహాయం కోసం భాగస్వామ్య సంస్థల సూచనలు ప్రారంభమైన తర్వాత ఇక్కడ కనిపిస్తాయి.",
    "Privacy-preserving regional metrics, capacity & service coordination":
      "గోప్యతను కాపాడే ప్రాంతీయ కొలమానాలు, సామర్థ్యం మరియు సేవల సమన్వయం",
    "This dashboard displays de-identified counts, regional capacity, and service response trends only. Personal beneficiary identities and check-in reflections are never exposed to district oversight views.":
      "ఈ డ్యాష్‌బోర్డ్ గుర్తింపు తొలగించిన సంఖ్యలు, ప్రాంతీయ సామర్థ్యం, సేవల స్పందన ధోరణులను మాత్రమే చూపుతుంది. లబ్ధిదారుల గుర్తింపులు, క్షేమ నమోదు వివరాలు జిల్లా పర్యవేక్షణలో చూపబడవు.",
    "Loading aggregated district indicators...": "సమగ్ర జిల్లా సూచికలు లోడ్ అవుతున్నాయి...",
    "De-identified active enrollments across selected zone(s).": "ఎంచుకున్న ప్రాంతాల్లో గుర్తింపు తొలగించిన క్రియాశీల నమోదులు.",
    "Aggregate count of cases queued for counsellor outreach.": "కౌన్సిలర్ సంప్రదింపుల కోసం వేచి ఉన్న కేసుల సమగ్ర సంఖ్య.",
    "Counselling, legal aid, housing, and medical linkages closed.": "పూర్తయిన కౌన్సిలింగ్, న్యాయ సహాయం, గృహ మరియు వైద్య అనుసంధానాలు.",
    "Avg Well-being Index": "సగటు క్షేమ సూచిక",
    "Mean self-reported comfort across active district check-ins.": "క్రియాశీల జిల్లా క్షేమ నమోదుల్లో స్వీయ నివేదిత సౌకర్యం సగటు.",
    "Filtered trajectory of completed interventions, pending follow-ups, and average well-being index.":
      "పూర్తయిన సహాయ చర్యలు, పెండింగ్ తదుపరి చర్యలు, సగటు క్షేమ సూచిక యొక్క వడపోసిన ధోరణి.",
    "Synthetic": "కల్పితం",
    "Anonymized beneficiary distribution vs. completed interventions by block.": "బ్లాక్ వారీగా అజ్ఞాత లబ్ధిదారుల పంపిణీ మరియు పూర్తయిన సహాయ చర్యలు.",
    "Operational coverage metrics with zero individual identifiers.": "వ్యక్తిగత గుర్తింపులు లేని సేవా కవరేజ్ కొలమానాలు.",
    "Reset the zone filter to inspect all regional blocks.": "అన్ని ప్రాంతీయ బ్లాక్‌లను చూడటానికి ప్రాంత వడపోతను రీసెట్ చేయండి.",
    "Show All Zones": "అన్ని ప్రాంతాలను చూపండి",
    "Monitor partner agency workload, response speed, and referral capacity.":
      "భాగస్వామ్య సంస్థల పనిభారం, స్పందన వేగం, సూచన సామర్థ్యాన్ని పర్యవేక్షించండి.",
    "Filter by service category": "సేవ వర్గం ప్రకారం వడపోయండి",
    "Counselling": "కౌన్సిలింగ్",
    "Legal Aid": "న్యాయ సహాయం",
    "Shelter & Safety": "ఆశ్రయం మరియు భద్రత",
    "Medical Support": "వైద్య సహాయం",
    "Helpline Desk": "హెల్ప్‌లైన్ కేంద్రం",
    "Filter by capacity load": "సామర్థ్య భారం ప్రకారం వడపోయండి",
    "No service units match current filters": "ప్రస్తుత వడపోతలకు సేవా విభాగాలు సరిపోలలేదు",
    "Reset your search, zone, category, or capacity filters to see partner units.":
      "భాగస్వామ్య విభాగాలను చూడటానికి శోధన, ప్రాంతం, వర్గం లేదా సామర్థ్య వడపోతలను రీసెట్ చేయండి.",
    "Clear Service Filters": "సేవా వడపోతలను తొలగించండి",
    "Avg Response": "సగటు స్పందన",
    "Generate and inspect anonymized operational briefs.": "అజ్ఞాత కార్యాచరణ సారాంశాలను రూపొందించి పరిశీలించండి.",
    "De-identified summary formatted for district review committees.": "జిల్లా సమీక్ష కమిటీల కోసం రూపొందించిన గుర్తింపు తొలగించిన సారాంశం.",
    "Enrolled Beneficiaries (Anon)": "నమోదైన లబ్ధిదారులు (అజ్ఞాతం)",
    "Pending Follow-ups": "పెండింగ్ తదుపరి చర్యలు",
    "No report selected": "నివేదిక ఎంచుకోలేదు",
    "Choose a brief from the report list to view its de-identified metrics.":
      "గుర్తింపు తొలగించిన కొలమానాలను చూడటానికి నివేదికల జాబితాలో సారాంశాన్ని ఎంచుకోండి.",
    "Choose the option that best reflects your moment right now. There are no wrong answers.":
      "ఈ క్షణంలో మీ పరిస్థితిని బాగా తెలిపే ఎంపికను ఎంచుకోండి. తప్పు సమాధానాలు లేవు.",
    "1 = Very tired • 5 = Well rested": "1 = చాలా అలసట • 5 = బాగా విశ్రాంతి",
    "1 = Unsettled • 5 = Comfortable": "1 = ఆందోళనగా • 5 = సౌకర్యంగా",
    "Text-based check-in reflection": "వ్రాతపూర్వక క్షేమ నమోదు",
    "Optional text reflection": "ఐచ్ఛిక వ్రాతపూర్వక అభిప్రాయం",
    "Share only what feels comfortable today": "ఈరోజు మీకు సౌకర్యంగా అనిపించినంత మాత్రమే పంచుకోండి",
    "Write a few sentences about how your day is going, your energy, or anything supportive you need right now...":
      "మీ రోజు ఎలా గడుస్తోంది, మీ శక్తి స్థాయి లేదా ఇప్పుడు అవసరమైన సహాయం గురించి కొన్ని వాక్యాలు రాయండి...",
    "Write a brief thought if you wish—for example, how your morning went, what helped you rest, or anything on your mind...":
      "మీకు ఇష్టమైతే క్లుప్తంగా రాయండి—ఉదాహరణకు ఉదయం ఎలా గడిచింది, విశ్రాంతికి ఏది సహాయపడింది లేదా మనసులో ఉన్నది...",
    "Marks this entry for human review in the counsellor demo view without sending external alerts.":
      "బాహ్య హెచ్చరికలు పంపకుండా ఈ నమోదును కౌన్సిలర్ నమూనా వీక్షణలో మానవ సమీక్ష కోసం గుర్తిస్తుంది.",
    "Saving Check-in...": "క్షేమ నమోదు సేవ్ అవుతోంది...",
    "e.g., Schedule legal aid orientation on Dec 15": "ఉదా., డిసెంబర్ 15న న్యాయ సహాయ పరిచయాన్ని షెడ్యూల్ చేయండి",
    "Document empathetic outreach outcomes, beneficiary preferences, and support coordination...":
      "సానుభూతితో చేసిన సంప్రదింపుల ఫలితాలు, లబ్ధిదారుల ప్రాధాన్యతలు, సహాయ సమన్వయాన్ని నమోదు చేయండి...",
    "Saved in the demo workspace for": "నమూనా కార్యస్థలంలో వీరి కోసం సేవ్ చేయబడింది:",
    "Saving Note...": "గమనిక సేవ్ అవుతోంది...",
    "Add Follow-up Note": "తదుపరి చర్య గమనికను జోడించండి",
    "Morning (9 AM - 12 PM)": "ఉదయం (9–12 గంటలు)",
    "Afternoon (12 PM - 4 PM)": "మధ్యాహ్నం (12–4 గంటలు)",
    "Evening (4 PM - 8 PM)": "సాయంత్రం (4–8 గంటలు)",
    "As soon as possible": "వీలైనంత త్వరగా",
    "e.g., Prefer female counsellor, or would like help with shelter/welfare paperwork.":
      "ఉదా., మహిళా కౌన్సిలర్ కావాలి లేదా ఆశ్రయం/సంక్షేమ పత్రాల సహాయం కావాలి.",
    "Demo mode: records this request in the synthetic queue without sending external alerts.":
      "నమూనా మోడ్: బాహ్య హెచ్చరికలు పంపకుండా ఈ అభ్యర్థన కల్పిత క్యూలో నమోదు అవుతుంది.",
    "Saving Request...": "అభ్యర్థన సేవ్ అవుతోంది...",
    "Anonymous profile created for": "వీరి కోసం అజ్ఞాత ప్రొఫైల్ సృష్టించబడింది:",
    "Unable to create fictional demo profile right now.": "ప్రస్తుతం కల్పిత నమూనా ప్రొఫైల్‌ను సృష్టించలేకపోయాం.",
    "Create a pseudonymous demonstration profile without providing any legal name, address, or phone number.":
      "చట్టపరమైన పేరు, చిరునామా లేదా ఫోన్ నంబర్ ఇవ్వకుండా మారుపేరుతో నమూనా ప్రొఫైల్ సృష్టించండి.",
    "e.g., Willow-204 or Starling-11": "ఉదా., Willow-204 లేదా Starling-11",
    "Generates a fresh anonymous account code and initializes an empty check-in history. Save the code and password to sign in again.":
      "కొత్త అజ్ఞాత ఖాతా కోడ్‌ను రూపొందించి, ఖాళీ క్షేమ నమోదు చరిత్రను ప్రారంభిస్తుంది. మళ్లీ సైన్ ఇన్ చేయడానికి కోడ్, పాస్‌వర్డ్‌ను సేవ్ చేయండి.",
    "DEMO PREVIEW": "నమూనా ప్రివ్యూ",
    "Gentle, Anonymous Check-ins": "సున్నితమైన, అజ్ఞాత క్షేమ నమోదు",
    "Beneficiaries sign in using a pseudonymous code and record how rested, calm, or supported they feel in their preferred language.":
      "లబ్ధిదారులు మారుపేరు కోడ్‌తో సైన్ ఇన్ చేసి, తమకు ఇష్టమైన భాషలో విశ్రాంతి, ప్రశాంతత లేదా సహాయం ఎలా అనిపించిందో నమోదు చేస్తారు.",
    "Longitudinal Well-being Signals": "కాలక్రమంలో క్షేమ సూచనలు",
    "Consistent check-in patterns highlight early signs of fatigue or distress as non-diagnostic decision support—never an automated label.":
      "నిరంతర క్షేమ నమోదులు అలసట లేదా ఒత్తిడి ప్రారంభ సంకేతాలను చూపుతాయి. ఇది నిర్ణయ సహాయం మాత్రమే; ఆటోమేటిక్ నిర్ధారణ కాదు.",
    "Human-Led Outreach & Care": "మానవ నేతృత్వంలోని సంప్రదింపు మరియు సంరక్షణ",
    "Trained counsellors review flagged trends, acknowledge alerts, and coordinate empathetic callbacks, shelter, medical, or legal support.":
      "శిక్షణ పొందిన కౌన్సిలర్లు గుర్తించిన ధోరణులు, హెచ్చరికలను సమీక్షించి, కరుణతో కూడిన కాల్‌బ్యాక్, ఆశ్రయం, వైద్య లేదా న్యాయ సహాయాన్ని సమన్వయం చేస్తారు.",
    "Privacy-Preserving District Oversight": "గోప్యతను కాపాడే జిల్లా పర్యవేక్షణ",
    "District officers see only de-identified aggregate metrics to allocate counsellor staffing and regional resources responsibly.":
      "కౌన్సిలర్ సిబ్బంది, ప్రాంతీయ వనరులను బాధ్యతగా కేటాయించేందుకు జిల్లా అధికారులు గుర్తింపు తొలగించిన సమగ్ర గణాంకాలను మాత్రమే చూస్తారు.",
    "Trauma-Informed by Design": "సున్నితత్వాన్ని దృష్టిలో ఉంచిన రూపకల్పన",
    "Users are never forced to describe traumatic incidents. Check-ins focus on present comfort, rest, and immediate support needs.":
      "బాధాకర సంఘటనలను వివరించమని ఎవరినీ బలవంతం చేయరు. క్షేమ నమోదు ప్రస్తుత సౌకర్యం, విశ్రాంతి మరియు తక్షణ సహాయ అవసరాలపై దృష్టి పెడుతుంది.",
    "Multilingual Accessibility": "బహుభాషా ప్రాప్యత",
    "Built for regional inclusivity across English, Hindi, Marathi, Tamil, Bengali, and Telugu with calm, plain-language prompts.":
      "ఇంగ్లీష్, హిందీ, మరాఠీ, తమిళం, బెంగాలీ, తెలుగులో సరళమైన సూచనలతో ప్రాంతీయ సమ్మిళితత్వం కోసం రూపొందించబడింది.",
    "Early Distress Decision Support": "ప్రారంభ ఒత్తిడి గుర్తింపుకు నిర్ణయ సహాయం",
    "Visualizes multi-day well-being trajectories so care coordinators notice quiet dips before a crisis escalates.":
      "అనేక రోజుల క్షేమ ధోరణులను చూపించి, సంక్షోభం పెరగకముందే సంరక్షణ సమన్వయకర్తలు మార్పులను గుర్తించేందుకు సహాయపడుతుంది.",
    "Coordinated Follow-up Tracking": "సమన్వయ తదుపరి చర్యల పర్యవేక్షణ",
    "Counsellors log human outreach notes and track referrals across medical clinics, shelters, and legal aid cells.":
      "కౌన్సిలర్లు మానవ సంప్రదింపు గమనికలను నమోదు చేసి, వైద్య కేంద్రాలు, ఆశ్రయాలు, న్యాయ సహాయ సేవలకు చేసిన సూచనలను పర్యవేక్షిస్తారు.",
    "Zero-PII Aggregate Governance": "వ్యక్తిగత గుర్తింపు సమాచారం లేని సమగ్ర నిర్వహణ",
    "Strict role separation ensures district leadership views zone capacity and completion rates without accessing individual stories.":
      "కఠినమైన పాత్రల విభజన వల్ల వ్యక్తిగత వివరాలు చూడకుండానే జిల్లా నాయకత్వం ప్రాంతీయ సామర్థ్యం, పూర్తిచేసిన శాతాలను చూస్తుంది.",
    "Unified Three-Role Ecosystem": "మూడు పాత్రల ఏకీకృత వ్యవస్థ",
    "Connects survivor comfort, counsellor continuity, and district resource planning inside one cohesive, calm interface.":
      "ఒకే ప్రశాంతమైన ఇంటర్‌ఫేస్‌లో లబ్ధిదారుల క్షేమం, కౌన్సిలర్ కొనసాగింపు, జిల్లా వనరుల ప్రణాళికను అనుసంధానిస్తుంది.",
    "Choose a stakeholder perspective to explore ManasRaksha AI. All records, charts, and notifications in this environment are synthetic demonstration data.":
      "ManasRaksha AIని పరిశీలించడానికి ఒక పాత్రను ఎంచుకోండి. ఇక్కడి రికార్డులు, చార్ట్‌లు, నోటిఫికేషన్‌లు అన్నీ నమూనా కల్పిత డేటా మాత్రమే.",
    "Human Support & Intervention": "మానవ సహాయం మరియు జోక్యం",
    "View Counsellor Workflow": "కౌన్సిలర్ విధానాన్ని చూడండి",
    "Privacy & Safety Architecture": "గోప్యత మరియు భద్రత నిర్మాణం",
    "De-Identified District Views": "గుర్తింపు తొలగించిన జిల్లా వీక్షణలు",
    "ManasRaksha AI is a trauma-informed digital well-being and early distress monitoring prototype designed to connect survivors with dignified, human-led care without invasive questioning.":
      "ManasRaksha AI అనేది సున్నితత్వాన్ని దృష్టిలో ఉంచిన డిజిటల్ క్షేమం, ప్రారంభ ఒత్తిడి పర్యవేక్షణ నమూనా. అనవసర ప్రశ్నలు లేకుండా గౌరవప్రదమైన మానవ సంరక్షణతో వ్యక్తులను కలుపుతుంది.",
    "Prototype Environment • Synthetic Demonstration Data Only": "నమూనా వాతావరణం • కల్పిత ప్రదర్శన డేటా మాత్రమే",
    "Role Selection & Demo Login": "పాత్రను ఎంచుకుని నమూనాలో సైన్ ఇన్ చేయండి",
    "How Well-being Check-ins Work": "క్షేమ నమోదులు ఎలా పనిచేస్తాయి",
    "Human-in-the-Loop Intervention": "మానవ భాగస్వామ్య జోక్యం",
    "Privacy & Anonymity Architecture": "గోప్యత మరియు అజ్ఞాత వ్యవస్థ",
    "ManasRaksha AI — Intelligent Victim Well-being and Early Distress Monitoring System.":
      "ManasRaksha AI — లబ్ధిదారుల క్షేమం మరియు ప్రారంభ ఒత్తిడి పర్యవేక్షణ వ్యవస్థ.",
    "Your profile uses an anonymous token, never your legal name in analytics.":
      "మీ ప్రొఫైల్ అజ్ఞాత టోకెన్‌ను ఉపయోగిస్తుంది; విశ్లేషణలో మీ చట్టపరమైన పేరు ఎప్పుడూ ఉపయోగించబడదు.",
    "District officer dashboards only view aggregated counts across zones.":
      "జిల్లా అధికారుల డ్యాష్‌బోర్డ్‌లు ప్రాంతాల సమగ్ర సంఖ్యలను మాత్రమే చూపుతాయి.",
    "You are never required to recount traumatic events to receive support.":
      "సహాయం పొందడానికి బాధాకర సంఘటనలను వివరించాల్సిన అవసరం లేదు.",
    "Close Registration": "నమోదును మూసివేయండి",
  },
};

interface I18nContextValue {
  language: PreferredLanguage;
  setLanguage: (language: PreferredLanguage) => void;
  t: (text: string) => string;
}

const I18nContext = React.createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const subscribe = React.useCallback((onStoreChange: () => void) => {
    window.addEventListener("storage", onStoreChange);
    window.addEventListener(LANGUAGE_CHANGE_EVENT, onStoreChange);
    return () => {
      window.removeEventListener("storage", onStoreChange);
      window.removeEventListener(LANGUAGE_CHANGE_EVENT, onStoreChange);
    };
  }, []);
  const getSnapshot = React.useCallback((): PreferredLanguage => {
    const savedLanguage = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (UI_LANGUAGES.includes(savedLanguage as PreferredLanguage)) {
      return savedLanguage as PreferredLanguage;
    }
    return "English";
  }, []);
  const language = React.useSyncExternalStore<PreferredLanguage>(
    subscribe,
    getSnapshot,
    (): PreferredLanguage => "English"
  );

  React.useEffect(() => {
    document.documentElement.lang = LANGUAGE_TAGS[language];
  }, [language]);

  const setLanguage = React.useCallback((nextLanguage: PreferredLanguage) => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
    window.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));
  }, []);

  const value = React.useMemo<I18nContextValue>(
    () => ({
      language,
      setLanguage,
      t: (text) => TRANSLATIONS[language]?.[text] ?? text,
    }),
    [language, setLanguage]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const context = React.useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within I18nProvider.");
  }
  return context;
}

export function languageLabel(language: PreferredLanguage): string {
  return LANGUAGE_LABELS[language];
}
