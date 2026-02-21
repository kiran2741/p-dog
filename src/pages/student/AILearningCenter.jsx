import { useState } from 'react';
import ChatbotTab from '../../components/student/ai-learning/ChatbotTab';
import SpeakWithAITab from '../../components/student/ai-learning/SpeakWithAITab';
import WritingAssessmentTab from '../../components/student/ai-learning/WritingAssessmentTab';

const tabs = [
  { id: 'chatbot', label: 'Chatbot', icon: '💬' },
  { id: 'speak', label: 'Speak with AI', icon: '🎤' },
  { id: 'writing', label: 'Writing Assessment', icon: '✍️' },
];

const AILearningCenter = () => {
  const [activeTab, setActiveTab] = useState('chatbot');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'chatbot':
        return <ChatbotTab />;
      case 'speak':
        return <SpeakWithAITab />;
      case 'writing':
        return <WritingAssessmentTab />;
      default:
        return <ChatbotTab />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <span className="text-4xl">🤖</span>
            AI Learning Center
          </h1>
          <p className="text-gray-600 mt-1">
            Practice with our AI-powered tools to accelerate your learning
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-100 to-teal-100 rounded-full">
          <span className="text-green-500 animate-pulse">●</span>
          <span className="text-sm font-medium text-gray-700">AI Assistant Online</span>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="flex">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-6 py-4 text-center font-medium transition-all relative ${
                  activeTab === tab.id
                    ? 'text-emerald-600 bg-emerald-50'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                }`}
              >
                <span className="flex items-center justify-center gap-2">
                  <span className="text-xl">{tab.icon}</span>
                  <span>{tab.label}</span>
                </span>
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600" />
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">{renderTabContent()}</div>
      </div>
    </div>
  );
};

export default AILearningCenter;
