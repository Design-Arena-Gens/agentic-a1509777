'use client';

import { useState, useRef, useEffect } from 'react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function Home() {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [transcript, setTranscript] = useState('');
  const [status, setStatus] = useState('Ready to start');
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      synthRef.current = window.speechSynthesis;

      // Initialize Web Speech API
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onresult = (event: any) => {
          let interimTranscript = '';
          let finalTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript + ' ';
            } else {
              interimTranscript += transcript;
            }
          }

          if (finalTranscript) {
            setTranscript(finalTranscript);
            handleUserSpeech(finalTranscript.trim());
          } else {
            setTranscript(interimTranscript);
          }
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          setStatus(`Error: ${event.error}`);
        };

        recognitionRef.current.onend = () => {
          if (isListening) {
            recognitionRef.current.start();
          }
        };
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const handleUserSpeech = async (text: string) => {
    if (!text || text.length < 3) return;

    const userMessage: Message = {
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setStatus('Processing...');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: messages }),
      });

      const data = await response.json();

      const assistantMessage: Message = {
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
      speak(data.response);
    } catch (error) {
      console.error('Error:', error);
      setStatus('Error processing request');
    }
  };

  const speak = (text: string) => {
    if (synthRef.current) {
      synthRef.current.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      utterance.onstart = () => {
        setIsSpeaking(true);
        setStatus('Speaking...');
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        setStatus(isListening ? 'Listening...' : 'Ready');
      };

      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event);
        setIsSpeaking(false);
        setStatus('Error speaking');
      };

      synthRef.current.speak(utterance);
    }
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      setStatus('Stopped');
    } else {
      recognitionRef.current.start();
      setIsListening(true);
      setStatus('Listening...');
      setTranscript('');
    }
  };

  const clearConversation = () => {
    setMessages([]);
    setTranscript('');
    setStatus('Ready to start');
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    setIsSpeaking(false);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 pt-8">
          <h1 className="text-4xl font-bold text-wishfin-primary mb-2">
            Wishfin AI Sales Assistant
          </h1>
          <p className="text-gray-600">
            Voice-powered sales assistant for wishfin.com
          </p>
        </div>

        {/* Status Card */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={`w-4 h-4 rounded-full ${
                isListening ? 'bg-green-500 animate-pulse' :
                isSpeaking ? 'bg-blue-500 animate-pulse' :
                'bg-gray-400'
              }`}></div>
              <span className="text-lg font-semibold text-gray-700">
                Status: {status}
              </span>
            </div>
            <button
              onClick={clearConversation}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-sm font-medium transition-colors"
            >
              Clear
            </button>
          </div>

          {/* Control Button */}
          <button
            onClick={toggleListening}
            disabled={isSpeaking}
            className={`w-full py-4 rounded-xl font-semibold text-lg transition-all transform hover:scale-105 active:scale-95 ${
              isListening
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-wishfin-primary hover:bg-wishfin-secondary text-white'
            } ${isSpeaking ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isListening ? '🎤 Stop Listening' : '🎤 Start Voice Call'}
          </button>

          {/* Live Transcript */}
          {transcript && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Live transcript:</p>
              <p className="text-gray-800">{transcript}</p>
            </div>
          )}
        </div>

        {/* Conversation History */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Conversation History
          </h2>

          <div className="space-y-4 max-h-96 overflow-y-auto">
            {messages.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <p>No conversation yet. Click "Start Voice Call" to begin.</p>
                <div className="mt-4 text-left bg-blue-50 p-4 rounded-lg">
                  <p className="font-semibold text-blue-900 mb-2">Sales Topics I Can Help With:</p>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Personal loans and loan options</li>
                    <li>• Credit cards and their benefits</li>
                    <li>• Investment products</li>
                    <li>• Insurance solutions</li>
                    <li>• Account information and status</li>
                    <li>• General financial inquiries</li>
                  </ul>
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-lg ${
                    msg.role === 'user'
                      ? 'bg-blue-100 ml-8'
                      : 'bg-gray-100 mr-8'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-semibold text-sm">
                      {msg.role === 'user' ? '👤 Customer' : '🤖 AI Assistant'}
                    </span>
                    <span className="text-xs text-gray-500">
                      {msg.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-gray-800">{msg.content}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Features */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-2xl mb-2">🎯</div>
            <h3 className="font-semibold mb-1">Sales Focused</h3>
            <p className="text-sm text-gray-600">
              Trained on Wishfin products and services
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-2xl mb-2">🗣️</div>
            <h3 className="font-semibold mb-1">Voice Enabled</h3>
            <p className="text-sm text-gray-600">
              Natural voice conversations
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-2xl mb-2">⚡</div>
            <h3 className="font-semibold mb-1">Real-time</h3>
            <p className="text-sm text-gray-600">
              Instant responses and processing
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
