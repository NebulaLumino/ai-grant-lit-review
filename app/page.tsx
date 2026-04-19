'use client';
import { useState } from 'react';

const FIELDS = {
  fields: [
    { name: 'grantAgency', label: 'Funding Agency', type: 'textarea',
      placeholder: 'e.g., NIH R01, NSF CAREER, DOE, Foundation for...' },
    { name: 'researchArea', label: 'Research Area', type: 'textarea',
      placeholder: 'Broad research area and specific aims...' },
    { name: 'priorWork', label: 'Prior Work / Existing Research', type: 'textarea',
      placeholder: 'Describe relevant prior work, key publications, existing literature...' },
    { name: 'gapStatement', label: 'Gap Statement / Need', type: 'textarea',
      placeholder: 'What scientific or practical gap does this grant address? Why is it important?...' },
  ]
};

const SYSTEM_PROMPT = `You are an expert grant writer and research strategist. Write a comprehensive literature review and prior art section for grant applications. Structure: Introduction to the Research Domain, Summary of State of the Field, Key Prior Work (organized by approach/contribution), Identified Gaps in Existing Research, How This Proposal Addresses the Gap, and Alignment with Funder Priorities. Cite key researchers and publications.`;

export default function Home() {
  const [form, setForm] = useState<Record<string, string>>({});
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (name: string, value: string) => {
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const buildPrompt = () => {
    return Object.entries(form)
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setOutput('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: buildPrompt(), systemPrompt: SYSTEM_PROMPT }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setOutput(data.content);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderField = (field: { name: string; label: string; type: string; placeholder: string; options?: string }) => {
    if (field.type === 'textarea') {
      return (
        <textarea
          key={field.name}
          name={field.name}
          placeholder={field.placeholder}
          value={form[field.name] || ''}
          onChange={e => handleChange(field.name, e.target.value)}
          rows={4}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
        />
      );
    }
    if (field.type === 'select') {
      return (
        <select
          key={field.name}
          name={field.name}
          value={form[field.name] || ''}
          onChange={e => handleChange(field.name, e.target.value)}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          <option value="">Select...</option>
          {field.options!.split(',').map(opt => (
            <option key={opt.trim()} value={opt.trim()}>{opt.trim()}</option>
          ))}
        </select>
      );
    }
    return (
      <input
        key={field.name}
        type={field.type || 'text'}
        name={field.name}
        placeholder={field.placeholder}
        value={form[field.name] || ''}
        onChange={e => handleChange(field.name, e.target.value)}
        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
      />
    );
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-gray-100 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-purple-400 mb-2">Grant Literature Review</h1>
          <p className="text-gray-400">AI-powered research tool powered by DeepSeek</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="bg-gray-900/80 border border-gray-800 rounded-xl p-6 space-y-5">
            {FIELDS.fields.map(field => (
              <div key={field.name}>
                <label className="block text-sm font-medium text-gray-300 mb-2">{field.label}</label>
                {renderField(field)}
              </div>
            ))}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-500 disabled:bg-purple-800 text-white font-semibold py-3 rounded-lg transition-colors duration-200"
          >
            {loading ? 'Generating...' : 'Generate'}
          </button>
        </form>
        {error && (
          <div className="mt-4 p-4 bg-red-900/30 border border-red-800 rounded-lg text-red-300 text-sm">{error}</div>
        )}
        {output && (
          <div className="mt-6">
            <div className="bg-gray-900/80 border border-gray-800 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-purple-400 mb-3">Generated Output</h2>
              <div className="prose prose-invert prose-sm max-w-none text-gray-300 whitespace-pre-wrap">{output}</div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
