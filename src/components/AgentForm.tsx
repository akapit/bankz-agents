import React, { useState, useEffect } from 'react';
import type { RunRequest } from '../types/agent';

type AgentFormProps = {
  onSubmit: (request: RunRequest) => void;
  isRunning: boolean;
};

const STORAGE_KEY = 'agent-form-values';

const CONFERENCES = [
  { id: 'techconf-2024', name: 'TechConf 2024' },
  { id: 'devops-summit', name: 'DevOps Summit' },
  { id: 'ai-expo', name: 'AI Expo' },
  { id: 'startup-fest', name: 'Startup Fest' },
];

const DEFAULT_TEMPLATE = `Hi {firstName},

Thanks for attending {conference}! We hope you enjoyed the sessions.

Best regards,
The {company} Team`;

export function AgentForm({ onSubmit, isRunning }: AgentFormProps) {
  const [conferenceId, setConferenceId] = useState('');
  const [messageTemplate, setMessageTemplate] = useState(DEFAULT_TEMPLATE);
  const [dryRun, setDryRun] = useState(true);
  const [rateLimitPerMinute, setRateLimitPerMinute] = useState(120);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const values = JSON.parse(saved);
        setConferenceId(values.conferenceId || '');
        setMessageTemplate(values.messageTemplate || DEFAULT_TEMPLATE);
        setDryRun(values.dryRun ?? true);
        setRateLimitPerMinute(values.rateLimitPerMinute || 120);
      } catch {
        // Ignore parse errors
      }
    }
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ conferenceId, messageTemplate, dryRun, rateLimitPerMinute })
    );
  }, [conferenceId, messageTemplate, dryRun, rateLimitPerMinute]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!conferenceId || !messageTemplate.trim()) return;

    onSubmit({
      conferenceId,
      messageTemplate,
      dryRun,
      rateLimitPerMinute,
    });
  };

  const isValid = conferenceId && messageTemplate.trim();
  const charCount = messageTemplate.length;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Agent Runner</h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Conference Select */}
        <div>
          <label htmlFor="conference" className="block text-sm font-medium text-gray-700 mb-1">
            Conference
          </label>
          <select
            id="conference"
            value={conferenceId}
            onChange={(e) => setConferenceId(e.target.value)}
            disabled={isRunning}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
            required
          >
            <option value="">Select a conference...</option>
            {CONFERENCES.map(conf => (
              <option key={conf.id} value={conf.id}>
                {conf.name}
              </option>
            ))}
          </select>
        </div>

        {/* Message Template */}
        <div>
          <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
            Message Template
          </label>
          <textarea
            id="message"
            value={messageTemplate}
            onChange={(e) => setMessageTemplate(e.target.value)}
            disabled={isRunning}
            rows={6}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 font-mono text-sm resize-y"
            required
            placeholder="Enter your message template..."
          />
          <div className="mt-2 flex items-start justify-between text-xs text-gray-500">
            <div>
              <p className="font-medium mb-1">Available variables:</p>
              <p className="space-x-2">
                <code className="bg-gray-100 px-1.5 py-0.5 rounded">{'{firstName}'}</code>
                <code className="bg-gray-100 px-1.5 py-0.5 rounded">{'{company}'}</code>
                <code className="bg-gray-100 px-1.5 py-0.5 rounded">{'{conference}'}</code>
              </p>
            </div>
            <span className="text-gray-400">{charCount} chars</span>
          </div>
        </div>

        {/* Dry Run Toggle */}
        <div className="flex items-center">
          <input
            type="checkbox"
            id="dryRun"
            checked={dryRun}
            onChange={(e) => setDryRun(e.target.checked)}
            disabled={isRunning}
            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          />
          <label htmlFor="dryRun" className="ml-2 text-sm text-gray-700">
            Dry run (don't actually send messages)
          </label>
        </div>

        {/* Rate Limit */}
        <div>
          <label htmlFor="rateLimit" className="block text-sm font-medium text-gray-700 mb-1">
            Rate Limit (messages per minute)
          </label>
          <input
            type="number"
            id="rateLimit"
            value={rateLimitPerMinute}
            onChange={(e) => setRateLimitPerMinute(Number(e.target.value))}
            disabled={isRunning}
            min={1}
            max={1000}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
            required
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!isValid || isRunning}
          className="w-full px-4 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          {isRunning ? 'Running...' : 'Run Agent'}
        </button>
      </form>
    </div>
  );
}
