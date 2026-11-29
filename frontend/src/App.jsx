import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import HomeDashboard from './components/HomeDashboard';
import VoiceAssistant from './components/VoiceAssistant';
import LocationScreen from './components/LocationScreen';
import EmergencyReport from './components/EmergencyReport';
import ContactsScreen from './components/ContactsScreen';
import AlertStatusScreen from './components/AlertStatusScreen';
import ResponderDashboard from './components/ResponderDashboard';
import { LANGUAGES, UI_TEXT } from './data/translations';
import {
  classifyEmergency,
  detectMissingInfo,
  getAssistantReply
} from './utils/classifier';
import {
  loadLanguage,
  saveLanguage,
  loadContacts,
  saveContacts,
  loadIncidents,
  saveIncidents,
  loadDraftReport,
  saveDraftReport
} from './utils/storage';
import {
  fetchHealth,
  fetchContacts,
  createContactApi,
  updateContactApi,
  deleteContactApi,
  fetchIncidents,
  createIncidentApi,
  updateIncidentStatusApi,
  createDemoAlertApi
} from './utils/api';

const EMPTY_LOCATION = {
  available: false,
  latitude: null,
  longitude: null,
  accuracy: null,
  address: '',
  source: 'none'
};

export default function App() {
  const [activeScreen, setActiveScreen] = useState('home');
  const [language, setLanguage] = useState(loadLanguage);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [backendConnected, setBackendConnected] = useState(false);

  const [contacts, setContacts] = useState(loadContacts);
  const [incidents, setIncidents] = useState(loadIncidents);
  const [location, setLocation] = useState(EMPTY_LOCATION);
  const [messages, setMessages] = useState([]);
  const [transcript, setTranscript] = useState('');
  const [classification, setClassification] = useState({
    incidentType: 'Other Emergency',
    severity: 'Medium',
    confidence: 'low',
    matchedKeywords: [],
    needsClarification: true
  });
  const [draftReport, setDraftReport] = useState(loadDraftReport);
  const [latestAlert, setLatestAlert] = useState(null);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    // Sync with backend if available (gracefully falls back to localStorage)
    fetchHealth()
      .then(() => {
        setBackendConnected(true);
        return Promise.all([fetchContacts(), fetchIncidents()]);
      })
      .then(([cData, iData]) => {
        if (Array.isArray(cData?.contacts)) {
          setContacts(cData.contacts);
          saveContacts(cData.contacts);
        }
        if (Array.isArray(iData?.incidents)) {
          setIncidents(iData.incidents);
          saveIncidents(iData.incidents);
        }
      })
      .catch(() => {
        setBackendConnected(false);
      });

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const handleChangeLanguage = (langCode) => {
    setLanguage(langCode);
    saveLanguage(langCode);
  };

  const syncDraftFromState = (text, cls, loc) => {
    const langLabel = LANGUAGES.find((l) => l.code === language)?.label || language;
    const nextDraft = {
      id: draftReport?.id || `INC-${Math.floor(1000 + Math.random() * 9000)}`,
      incidentType: cls.incidentType,
      description: text,
      language,
      languageLabel: langLabel,
      location: loc,
      severity: cls.severity,
      missingInfo: detectMissingInfo({ description: text, location: loc }),
      alertStatus: 'Waiting for Confirmation',
      createdAt: draftReport?.createdAt || new Date().toISOString()
    };
    setDraftReport(nextDraft);
    saveDraftReport(nextDraft);
  };

  const handleProcessInput = (userText) => {
    const combined = transcript ? `${transcript} ${userText}` : userText;
    const nextClass = classifyEmergency(combined);
    const { reply } = getAssistantReply({
      text: combined,
      lang: language,
      classification: nextClass,
      location
    });

    setTranscript(combined);
    setClassification(nextClass);
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: userText },
      { role: 'assistant', text: reply }
    ]);

    syncDraftFromState(combined, nextClass, location);
    return reply;
  };

  const handleClearConversation = () => {
    setMessages([]);
    setTranscript('');
    setClassification({
      incidentType: 'Other Emergency',
      severity: 'Medium',
      confidence: 'low',
      matchedKeywords: [],
      needsClarification: true
    });
    setDraftReport(null);
    saveDraftReport(null);
  };

  const handleStartVoice = ({ sos }) => {
    const t = UI_TEXT[language] || UI_TEXT['en-IN'];
    if (sos && messages.length === 0) {
      setMessages([{ role: 'assistant', text: t.voicePromptStart }]);
    }
    setActiveScreen('voice');
  };

  const handleQuickCategory = (shortcut) => {
    setActiveScreen('voice');
    handleProcessInput(shortcut.sample);
  };

  const handleUpdateLocation = (nextLoc) => {
    setLocation(nextLoc);
    if (draftReport) {
      const updated = {
        ...draftReport,
        location: nextLoc,
        missingInfo: detectMissingInfo({ description: draftReport.description, location: nextLoc })
      };
      setDraftReport(updated);
      saveDraftReport(updated);
    }
  };

  const handleProceedReport = () => {
    if (!draftReport) {
      syncDraftFromState(transcript || 'Emergency assistance requested', classification, location);
    }
    setActiveScreen('report');
  };

  const handleUpdateDraft = (patch) => {
    if (!draftReport) return;
    const updated = { ...draftReport, ...patch };
    setDraftReport(updated);
    saveDraftReport(updated);
  };

  const handleCancelReport = () => {
    setDraftReport(null);
    saveDraftReport(null);
    setActiveScreen('home');
  };

  const handleConfirmSend = async () => {
    if (!draftReport) return;
    const notifiedNames = contacts.filter((c) => c.notify).map((c) => c.name);
    const offline = !isOnline;

    const finalIncident = {
      ...draftReport,
      notifiedContacts: notifiedNames,
      alertStatus: offline ? 'Saved on this device – not sent' : 'Demo Alert Sent',
      responderStatus: 'Pending',
      updatedAt: new Date().toISOString(),
      simulated: true
    };

    if (!offline) {
      try {
        await createIncidentApi(finalIncident);
        await createDemoAlertApi({
          incidentId: finalIncident.id,
          contacts: notifiedNames
        });
        setBackendConnected(true);
      } catch {
        finalIncident.alertStatus = 'Saved on this device – not sent';
      }
    }

    const updatedIncidents = [finalIncident, ...incidents];
    setIncidents(updatedIncidents);
    saveIncidents(updatedIncidents);
    setLatestAlert(finalIncident);
    setDraftReport(null);
    saveDraftReport(null);
    setActiveScreen('status');
  };

  const handleAddContact = async (newContact) => {
    let saved = { id: `c-${Date.now()}`, ...newContact };
    try {
      const res = await createContactApi(newContact);
      if (res?.contact) saved = res.contact;
    } catch {
      // local fallback
    }
    const next = [...contacts, saved];
    setContacts(next);
    saveContacts(next);
  };

  const handleUpdateContact = async (id, updates) => {
    const next = contacts.map((c) => (c.id === id ? { ...c, ...updates } : c));
    setContacts(next);
    saveContacts(next);
    try {
      await updateContactApi(id, updates);
    } catch {
      // local fallback
    }
  };

  const handleDeleteContact = async (id) => {
    const next = contacts.filter((c) => c.id !== id);
    setContacts(next);
    saveContacts(next);
    try {
      await deleteContactApi(id);
    } catch {
      // local fallback
    }
  };

  const handleUpdateIncidentStatus = async (id, responderStatus) => {
    const next = incidents.map((inc) =>
      inc.id === id ? { ...inc, responderStatus, updatedAt: new Date().toISOString() } : inc
    );
    setIncidents(next);
    saveIncidents(next);
    try {
      await updateIncidentStatusApi(id, responderStatus);
    } catch {
      // local fallback
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar
        activeScreen={activeScreen}
        onNavigate={setActiveScreen}
        isOnline={isOnline}
        backendConnected={backendConnected}
      />

      <main className="mx-auto max-w-5xl px-4 py-6">
        {activeScreen === 'home' && (
          <HomeDashboard
            language={language}
            onChangeLanguage={handleChangeLanguage}
            location={location}
            contacts={contacts}
            onStartVoice={handleStartVoice}
            onQuickCategory={handleQuickCategory}
            onNavigate={setActiveScreen}
          />
        )}

        {activeScreen === 'voice' && (
          <VoiceAssistant
            language={language}
            onChangeLanguage={handleChangeLanguage}
            messages={messages}
            transcript={transcript}
            classification={classification}
            onProcessInput={handleProcessInput}
            onClearConversation={handleClearConversation}
            onProceedLocation={() => setActiveScreen('location')}
          />
        )}

        {activeScreen === 'location' && (
          <LocationScreen
            location={location}
            onUpdateLocation={handleUpdateLocation}
            onProceedReport={handleProceedReport}
            isOnline={isOnline}
          />
        )}

        {activeScreen === 'report' && (
          <EmergencyReport
            draftReport={draftReport}
            contacts={contacts}
            onUpdateDraft={handleUpdateDraft}
            onConfirmSend={handleConfirmSend}
            onCancelReport={handleCancelReport}
            onGoLocation={() => setActiveScreen('location')}
          />
        )}

        {activeScreen === 'contacts' && (
          <ContactsScreen
            contacts={contacts}
            onAddContact={handleAddContact}
            onUpdateContact={handleUpdateContact}
            onDeleteContact={handleDeleteContact}
          />
        )}

        {activeScreen === 'status' && (
          <AlertStatusScreen latestAlert={latestAlert} onNavigate={setActiveScreen} />
        )}

        {activeScreen === 'responder' && (
          <ResponderDashboard
            incidents={incidents}
            onUpdateIncidentStatus={handleUpdateIncidentStatus}
          />
        )}
      </main>
    </div>
  );
}
