import { useState } from 'react';

const SpeakWithAITab = () => {
  const [recordingState, setRecordingState] = useState('idle'); // idle, recording, transcribing, complete
  const [transcribedText, setTranscribedText] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [conversationHistory, setConversationHistory] = useState([]);
  const [recordingTime, setRecordingTime] = useState(0);

  const simulatedTranscripts = [
    "Hello, I would like to practice my English conversation skills.",
    "Can you help me improve my pronunciation?",
    "What are some common phrases used in business meetings?",
    "How do I introduce myself in a formal setting?",
    "I want to learn more vocabulary about traveling.",
  ];

  const simulatedResponses = [
    {
      transcript: "Hello, I would like to practice my English conversation skills.",
      response: "Of course! I'd be happy to help you practice. Let's start with a simple conversation. Tell me about your day today. What did you do this morning? Try to use complete sentences and I'll help you with any corrections.",
    },
    {
      transcript: "Can you help me improve my pronunciation?",
      response: "Absolutely! Pronunciation is key to clear communication. Here are some tips: 1) Listen to native speakers regularly, 2) Practice tongue twisters, 3) Record yourself and compare with native audio. Let's start - try saying: 'The thirty-three thieves thought they thrilled the throne.'",
    },
    {
      transcript: "What are some common phrases used in business meetings?",
      response: "Great question! Here are essential business meeting phrases:\n\n• 'Let's get started' - to begin\n• 'Moving on to the next point...' - transitions\n• 'Could you elaborate on that?' - asking for details\n• 'To summarize...' - wrapping up\n• 'Are there any questions?' - closing\n\nWould you like to practice using these in a mock meeting?",
    },
  ];

  const startRecording = () => {
    setRecordingState('recording');
    setRecordingTime(0);
    setTranscribedText('');
    setAiResponse('');

    // Simulate recording timer
    const timer = setInterval(() => {
      setRecordingTime((prev) => prev + 1);
    }, 1000);

    // Auto-stop after 5 seconds for demo
    setTimeout(() => {
      clearInterval(timer);
      stopRecording();
    }, 5000);
  };

  const stopRecording = async () => {
    setRecordingState('transcribing');

    // Simulate transcription delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const randomTranscript = simulatedTranscripts[Math.floor(Math.random() * simulatedTranscripts.length)];
    setTranscribedText(randomTranscript);
    setRecordingState('complete');

    // Simulate AI response delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const matchedResponse = simulatedResponses.find((r) => r.transcript === randomTranscript);
    const response = matchedResponse?.response || 
      "That's a great point! Your pronunciation is improving. Keep practicing and try to speak more slowly and clearly. Remember to emphasize the stressed syllables in longer words. Would you like to try another phrase?";
    
    setAiResponse(response);

    // Add to conversation history
    setConversationHistory((prev) => [
      ...prev,
      { type: 'user', text: randomTranscript },
      { type: 'ai', text: response },
    ]);
  };

  const resetConversation = () => {
    setRecordingState('idle');
    setTranscribedText('');
    setAiResponse('');
    setRecordingTime(0);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header Info */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 mb-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-2xl">
            🎤
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-800">Speak with AI</h3>
            <p className="text-sm text-gray-600 mt-1">
              Practice your speaking skills by having a conversation with our AI. 
              Click the microphone to start recording, and receive instant feedback on your pronunciation and grammar.
            </p>
          </div>
        </div>
      </div>

      {/* Recording Interface */}
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-center mb-6">
        {/* Microphone Button */}
        <div className="mb-6">
          <button
            onClick={recordingState === 'idle' ? startRecording : undefined}
            disabled={recordingState !== 'idle'}
            className={`w-32 h-32 rounded-full flex items-center justify-center transition-all ${
              recordingState === 'recording'
                ? 'bg-red-500 animate-pulse'
                : recordingState === 'transcribing'
                ? 'bg-yellow-500'
                : recordingState === 'complete'
                ? 'bg-green-500'
                : 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 cursor-pointer'
            }`}
          >
            {recordingState === 'recording' ? (
              <div className="text-white">
                <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="6" />
                </svg>
              </div>
            ) : recordingState === 'transcribing' ? (
              <div className="text-white">
                <svg className="w-12 h-12 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              </div>
            ) : recordingState === 'complete' ? (
              <span className="text-white text-5xl">✓</span>
            ) : (
              <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15c-.08-.49-.49-.85-.98-.85-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.91 5.78V20c0 .55.45 1 1 1s1-.45 1-1v-2.08c3.02-.43 5.42-2.78 5.91-5.78.1-.6-.39-1.14-1-1.14z" />
              </svg>
            )}
          </button>
        </div>

        {/* Status Text */}
        <div className="mb-4">
          {recordingState === 'idle' && (
            <p className="text-gray-600">Click the microphone to start speaking</p>
          )}
          {recordingState === 'recording' && (
            <div>
              <p className="text-red-600 font-semibold text-lg">Recording... {formatTime(recordingTime)}</p>
              <p className="text-gray-500 text-sm mt-1">Speak clearly into your microphone</p>
              {/* Audio Visualizer */}
              <div className="flex items-center justify-center gap-1 mt-4">
                {[...Array(12)].map((_, i) => (
                  <div
                    key={i}
                    className="w-1 bg-red-500 rounded-full animate-pulse"
                    style={{
                      height: `${Math.random() * 30 + 10}px`,
                      animationDelay: `${i * 100}ms`,
                    }}
                  />
                ))}
              </div>
            </div>
          )}
          {recordingState === 'transcribing' && (
            <div>
              <p className="text-yellow-600 font-semibold text-lg">Transcribing...</p>
              <p className="text-gray-500 text-sm mt-1">Converting your speech to text</p>
              <div className="flex justify-center gap-1 mt-4">
                <span className="w-2 h-2 bg-yellow-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-yellow-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-yellow-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
          {recordingState === 'complete' && (
            <p className="text-green-600 font-semibold text-lg">Complete!</p>
          )}
        </div>
      </div>

      {/* Transcribed Text */}
      {transcribedText && (
        <div className="bg-emerald-50 rounded-xl p-6 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-emerald-600">🗣️</span>
            <h4 className="font-semibold text-emerald-800">Your Speech:</h4>
          </div>
          <p className="text-gray-700 italic">"{transcribedText}"</p>
        </div>
      )}

      {/* AI Response */}
      {aiResponse && (
        <div className="bg-gradient-to-r from-teal-50 to-emerald-50 rounded-xl p-6 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-8 h-8 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full flex items-center justify-center text-white text-sm">
              🤖
            </span>
            <h4 className="font-semibold text-emerald-800">AI Response:</h4>
          </div>
          <p className="text-gray-700 whitespace-pre-line">{aiResponse}</p>
        </div>
      )}

      {/* Action Buttons */}
      {recordingState === 'complete' && (
        <div className="flex gap-4 justify-center">
          <button
            onClick={resetConversation}
            className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-medium transition-colors"
          >
            Clear
          </button>
          <button
            onClick={() => {
              setRecordingState('idle');
              setRecordingTime(0);
            }}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors shadow-md"
          >
            🎤 Speak Again
          </button>
        </div>
      )}

      {/* Conversation History */}
      {conversationHistory.length > 0 && (
        <div className="mt-8">
          <h4 className="font-semibold text-gray-800 mb-4">Conversation History</h4>
          <div className="space-y-3 max-h-60 overflow-y-auto">
            {conversationHistory.map((item, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg ${
                  item.type === 'user' ? 'bg-emerald-50 ml-8' : 'bg-gray-50 mr-8'
                }`}
              >
                <p className={`text-xs font-medium mb-1 ${
                  item.type === 'user' ? 'text-emerald-600' : 'text-teal-600'
                }`}>
                  {item.type === 'user' ? '🗣️ You' : '🤖 AI'}
                </p>
                <p className="text-sm text-gray-700">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SpeakWithAITab;
