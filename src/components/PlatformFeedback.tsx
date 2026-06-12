/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Star, MessageSquare, Send } from 'lucide-react';
import { submitPlatformFeedback } from '../services/feedbackService';
import { useApp } from '../context/AppContext';
import { ApiError } from '../lib/api';

export const PlatformFeedback: React.FC = () => {
  const { authUser, addToast, isAuthenticated } = useApp();
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState<'general' | 'bug' | 'feature' | 'experience'>('general');
  const [comment, setComment] = useState('');
  const [name, setName] = useState(authUser?.name ?? '');
  const [email, setEmail] = useState(authUser?.email ?? '');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim().length < 10) {
      addToast('Please write at least 10 characters of feedback.', 'info');
      return;
    }
    setLoading(true);
    try {
      await submitPlatformFeedback({
        name: name.trim() || undefined,
        email: email.trim() || undefined,
        rating,
        category,
        comment: comment.trim(),
      });
      setSubmitted(true);
      addToast('Thank you for your feedback!', 'success');
      setComment('');
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : err instanceof Error ? err.message : 'Could not submit feedback', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <section className="max-w-3xl mx-auto px-6 py-8 text-center">
        <p className="text-sm text-emerald-700 font-semibold">Your feedback has been recorded. Thank you!</p>
        <button type="button" onClick={() => setSubmitted(false)} className="text-xs text-[#003d9b] mt-2 underline">
          Submit another response
        </button>
      </section>
    );
  }

  return (
    <section className="max-w-3xl mx-auto px-6 py-10">
      <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <MessageSquare className="w-5 h-5 text-[#003d9b]" />
          <h3 className="font-bold text-lg text-gray-900">Website Feedback</h3>
        </div>
        <p className="text-sm text-gray-500 mb-6">
          Help us improve MedPrecision. Your feedback is stored securely and reviewed by our team.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isAuthenticated && (
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Your name (optional)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border rounded-xl px-3 py-2 text-sm"
              />
              <input
                type="email"
                placeholder="Email (optional)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border rounded-xl px-3 py-2 text-sm"
              />
            </div>
          )}
          <div>
            <label className="text-xs font-bold text-gray-600 block mb-1">Overall experience</label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" onClick={() => setRating(n)} className="p-0.5">
                  <Star className={`w-7 h-7 ${n <= rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-gray-600 block mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as typeof category)}
              className="w-full border rounded-xl px-3 py-2 text-sm"
            >
              <option value="general">General feedback</option>
              <option value="experience">User experience</option>
              <option value="feature">Feature request</option>
              <option value="bug">Report a problem</option>
            </select>
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell us what works well or what we should improve..."
            className="w-full border rounded-xl p-3 text-sm min-h-[120px] resize-none"
            required
            minLength={10}
            maxLength={2000}
          />
          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 w-full py-3 bg-[#003d9b] text-white rounded-xl font-bold text-sm disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            {loading ? 'Sending...' : 'Submit Feedback'}
          </button>
        </form>
      </div>
    </section>
  );
};
