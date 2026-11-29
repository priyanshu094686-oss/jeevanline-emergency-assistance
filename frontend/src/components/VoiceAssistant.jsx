import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Trash2,
  ArrowRight,
  AlertCircle,
  Sparkles
} from 'lucide-react';
import { LANGUAGES, SAMPLE_PHRASES, UI_TEXT } from '../data/translations';

export default function VoiceAssistant({
  language,
  onChangeLanguage,
  messages,
  transcript,
  classification,
  onProcessInput,
  onClearConversation,
  onProceedLocation
}) {
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [micError, setMicError] = useState('');
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [manualText, setManualText] = useState('');
  const [interimText, setInterimText] = useState('');

  const recognitionRef = useRef(null);
  const t = UI_TEXT[language] || UI_TEXT['en-IN'];

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
    }
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakText = (text) => {
    if (!ttsEnabled || !('speechSynthesis' in window) || !text) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language;
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch {
      // TTS optional fallback
    }
  };

  const handleUserText = (text) => {
    const cleaned = text.trim();
    if (!cleaned) return;
    const reply = onProcessInput(cleaned);
    if (reply) {
      speakText(reply);
    }
  };

  const startListening = () => {
    setMicError('');
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      setMicError('Browser speech recognition is not supported here. Please use the text input below.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = language;
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setInterimText('');
      };

      recognition.onresult = (event) => {
        let interim = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const piece = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += piece;
          } else {
            interim += piece;
          }
        }
        setInterimText(interim);
        if (finalTranscript.trim()) {
          setInterimText('');
          handleUserText(finalTranscript);
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        setInterimText('');
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicError('Microphone permission was denied. You can still type your emergency below.');
        } else if (event.error === 'no-speech') {
          setMicError('No speech detected. Please tap the mic again or type your message.');
        } else {
          setMicError(`Voice input error (${event.error}). Use manual text input below.`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setMicError('Could not start microphone. Please use the manual text input below.');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualText.trim()) return;
    handleUserText(manualText);
    setManualText('');
  };

  return (
    <div className="space-y-5">
      {/* Header & Language / TTS Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Voice Emergency Assistant</h1>
          <p className="text-xs text-slate-500">
            Speak in English, Hindi, Hinglish, or Punjabi. Local keyword classification is active.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => onChangeLanguage(lang.code)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                language === lang.code
                  ? 'bg-red-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {lang.short}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setTtsEnabled((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            title="Toggle spoken assistant replies"
          >
            {ttsEnabled ? <Volume2 className="h-4 w-4 text-emerald-600" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
            <span>{ttsEnabled ? 'Voice On' : 'Muted'}</span>
          </button>
        </div>
      </div>

      {/* Microphone Control Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <button
          type="button"
          onClick={isListening ? stopListening : startListening}
          className={`mx-auto flex h-24 w-24 items-center justify-center rounded-full text-white shadow-lg transition ${
            isListening
              ? 'animate-pulse bg-slate-900 ring-8 ring-red-200'
              : 'bg-red-600 hover:bg-red-700'
          }`}
          aria-label={isListening ? 'Stop recording' : 'Start recording'}
        >
          {isListening ? <MicOff className="h-10 w-10" /> : <Mic className="h-10 w-10" />}
        </button>

        <p className="mt-3 text-sm font-bold text-slate-900">
          {isListening ? 'Listening... Tap to Stop' : 'Tap Microphone to Speak'}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {speechSupported
            ? 'Works best in Chrome / Edge. Speaks back using browser Text-to-Speech.'
            : 'Web Speech API unavailable in this browser. Use text input below.'}
        </p>

        {interimText && (
          <div className="mx-auto mt-3 max-w-md rounded-xl bg-slate-100 px-3 py-2 text-sm italic text-slate-700">
            &ldquo;{interimText}&rdquo;
          </div>
        )}

        {micError && (
          <div className="mx-auto mt-3 flex max-w-lg items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-left text-xs text-amber-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{micError}</span>
          </div>
        )}
      </div>

      {/* Classification Banner (Screen 3 integration) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-red-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Local Keyword Classification
            </span>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
            Rule-based prototype (No external AI API)
          </span>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="text-[11px] font-semibold text-slate-500">Detected Type</div>
            <div className="mt-0.5 text-sm font-bold text-slate-900">
              {classification.incidentType}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="text-[11px] font-semibold text-slate-500">Severity Estimate</div>
            <div
              className={`mt-0.5 text-sm font-bold ${
                classification.severity === 'Critical'
                  ? 'text-red-700'
                  : classification.severity === 'High'
                  ? 'text-orange-700'
                  : 'text-amber-700'
              }`}
            >
              {classification.severity}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="text-[11px] font-semibold text-slate-500">Matched Keywords</div>
            <div className="mt-0.5 truncate text-xs font-medium text-slate-700">
              {classification.matchedKeywords.length > 0
                ? classification.matchedKeywords.join(', ')
                : 'Waiting for clear details'}
            </div>
          </div>
        </div>
      </div>

      {/* Live Conversation & Transcript */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Live Transcript & Assistant</h2>
          <button
            type="button"
            onClick={onClearConversation}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>

        <div className="max-h-64 space-y-2.5 overflow-y-auto rounded-xl bg-slate-50 p-3">
          {messages.length === 0 ? (
            <p className="text-xs text-slate-500">{t.voicePromptStart}</p>
          ) : (
            messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm ${
                    msg.role === 'user'
                      ? 'bg-red-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  <div className="text-[10px] font-semibold uppercase opacity-75">
                    {msg.role === 'user' ? 'You' : 'JeevanLine Assistant'}
                  </div>
                  <div>{msg.text}</div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Manual Text Input Fallback */}
        <form onSubmit={handleManualSubmit} className="mt-3 flex gap-2">
          <input
            type="text"
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            placeholder="Type emergency message if mic is unavailable (e.g. Mera accident ho gaya hai)..."
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-red-500 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <Send className="h-4 w-4" />
            <span>Send</span>
          </button>
        </form>

        {/* Quick Sample Phrases for Demo/Testing */}
        <div className="mt-3">
          <div className="mb-1.5 text-[11px] font-semibold text-slate-500">
            Quick Test Phrases (tap to simulate speech):
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_PHRASES.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleUserText(p.text)}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Next Step CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="text-xs text-slate-600">
          Combined transcript:{' '}
          <span className="font-semibold text-slate-900">
            {transcript ? `"${transcript}"` : 'None yet'}
          </span>
        </div>
        <button
          type="button"
          onClick={onProceedLocation}
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700"
        >
          <span>Next: Add Location</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
