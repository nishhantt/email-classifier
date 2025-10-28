'use client';

import { useSession, signOut } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

export default function Dashboard() {
  const { data: session } = useSession();
  const [openaiKey, setOpenaiKey] = useState('');
  const [tempKey, setTempKey] = useState('');
  const [showKeyInput, setShowKeyInput] = useState(true);
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [classifying, setClassifying] = useState(false);
  const [error, setError] = useState('');
  const [emailCount, setEmailCount] = useState(15);
  const [selectedEmail, setSelectedEmail] = useState(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedKey = localStorage.getItem('openai_key');
      const savedEmails = localStorage.getItem('emails');
      
      if (savedKey) {
        setOpenaiKey(savedKey);
        setShowKeyInput(false);
      }
      if (savedEmails) {
        try {
          setEmails(JSON.parse(savedEmails));
        } catch (e) {
          console.error('Failed to parse saved emails');
        }
      }
    }
  }, []);

  const handleSaveKey = () => {
    if (tempKey.trim()) {
      localStorage.setItem('openai_key', tempKey);
      setOpenaiKey(tempKey);
      setShowKeyInput(false);
      alert('OpenAI API key saved! You can now click "Classify" to fetch and classify your emails.');
    } else {
      alert('Please enter a valid API key');
    }
  };

  const fetchAndClassify = async () => {
    if (!openaiKey) {
      setError('Please enter your OpenAI API key first');
      return;
    }

    setLoading(true);
    setClassifying(true);
    setError('');

    try {
      const response = await fetch(`/api/emails?count=${emailCount}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch emails');
      }

      const classifyResponse = await fetch('/api/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emails: data.emails,
          openaiKey,
        }),
      });

      const classifyData = await classifyResponse.json();

      if (!classifyResponse.ok) {
        throw new Error(classifyData.error || 'Failed to classify emails');
      }

      setEmails(classifyData.emails);
      localStorage.setItem('emails', JSON.stringify(classifyData.emails));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setClassifying(false);
    }
  };

  const categoryColors = {
    Important: 'text-green-600',
    Promotions: 'text-purple-600',
    Social: 'text-blue-600',
    Marketing: 'text-orange-600',
    Spam: 'text-red-600',
    General: 'text-gray-600',
  };

  if (!session) return null;

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="border-b border-gray-300 px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
              <span className="text-lg">👤</span>
            </div>
            <div>
              <div className="font-medium text-gray-900">{session.user.name || 'User'}</div>
              <div className="text-sm text-gray-600">{session.user.email}</div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {openaiKey && (
              <button
                onClick={() => {
                  if (confirm('Remove saved OpenAI API key?')) {
                    localStorage.removeItem('openai_key');
                    setOpenaiKey('');
                    setTempKey('');
                    setShowKeyInput(true);
                  }
                }}
                className="text-sm text-gray-600 hover:text-gray-900 underline"
              >
                Change API Key
              </button>
            )}
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="text-sm text-gray-600 hover:text-gray-900 underline"
            >
              Login/Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-8 py-8">
        {/* Email Count Selector and Classify Button */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-700">Select dropdown for choosing how many emails we want to classify</label>
            <select
              value={emailCount}
              onChange={(e) => setEmailCount(parseInt(e.target.value))}
              className="px-3 py-1 border border-gray-300 rounded text-sm bg-white"
            >
              {[5, 10, 15, 20, 25, 30].map(num => (
                <option key={num} value={num}>▽ {num}</option>
              ))}
            </select>
          </div>
          <button
            onClick={fetchAndClassify}
            disabled={loading || classifying || !openaiKey}
            className="px-6 py-2 bg-white border-2 border-gray-900 rounded text-sm font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading || classifying ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                {loading ? 'Fetching...' : 'Classifying...'}
              </span>
            ) : (
              'Classify'
            )}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-300 text-red-800 px-4 py-3 rounded mb-6 text-sm">
            {error}
          </div>
        )}

        {/* Email List or Detail View */}
        {selectedEmail ? (
          /* Detail View */
          <div className="space-y-4">
            <button
              onClick={() => setSelectedEmail(null)}
              className="text-sm text-blue-600 hover:underline mb-4"
            >
              ← Back to list
            </button>
            <div className="border-2 border-gray-900 rounded-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-xl font-semibold mb-2">{selectedEmail.subject}</h2>
                  <p className="text-sm text-gray-600">From: {selectedEmail.from}</p>
                  <p className="text-sm text-gray-600">Date: {selectedEmail.date}</p>
                </div>
                <span className={`font-semibold ${categoryColors[selectedEmail.category]}`}>
                  {selectedEmail.category}
                </span>
              </div>
              <div className="prose max-w-none">
                <p className="text-gray-800 whitespace-pre-wrap">{selectedEmail.body}</p>
              </div>
            </div>
          </div>
        ) : (
          /* Email List */
          <div className="space-y-4">
            {emails.length > 0 ? (
              emails.map((email) => (
                <div
                  key={email.id}
                  onClick={() => setSelectedEmail(email)}
                  className="border-2 border-gray-900 rounded-lg p-4 cursor-pointer hover:bg-gray-50 transition"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-gray-900">{email.from.split('<')[0].trim()}</h3>
                        {email.category && (
                          <span className={`text-sm font-semibold ${categoryColors[email.category]}`}>
                            {email.category}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-700">
                        {email.snippet?.substring(0, 150) || 'No preview available'}...
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-16 text-gray-500">
                <p className="mb-4">No emails loaded yet</p>
                <p className="text-sm">Enter your OpenAI API key below and click "Classify"</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Fixed Bottom API Key Input */}
      {showKeyInput && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-gray-900 p-6 shadow-lg">
          <div className="max-w-2xl mx-auto">
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Enter OpenAI API Key (Get it from platform.openai.com/api-keys)
            </label>
            <div className="flex gap-3">
              <input
                type="password"
                value={tempKey}
                onChange={(e) => setTempKey(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleSaveKey();
                  }
                }}
                placeholder="sk-..."
                className="flex-1 px-4 py-2 border-2 border-gray-900 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
              />
              <button
                onClick={handleSaveKey}
                disabled={!tempKey.trim()}
                className="px-6 py-2 bg-gray-900 text-white rounded font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save Key
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Your API key is stored locally in your browser only
            </p>
          </div>
        </div>
      )}
    </div>
  );
}