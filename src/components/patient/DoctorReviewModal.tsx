/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Star, X } from 'lucide-react';
import { submitAppointmentReview } from '../../services/appointmentService';
import { ApiError } from '../../lib/api';

type Props = {
  appointmentId: number;
  doctorName: string;
  open: boolean;
  onClose: () => void;
  onSubmitted: () => void;
  onToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
};

export const DoctorReviewModal: React.FC<Props> = ({
  appointmentId,
  doctorName,
  open,
  onClose,
  onSubmitted,
  onToast,
}) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await submitAppointmentReview(appointmentId, rating, comment.trim() || undefined);
      onToast('Thank you for rating Dr. ' + doctorName, 'success');
      onSubmitted();
      onClose();
      setComment('');
      setRating(5);
    } catch (err) {
      onToast(err instanceof ApiError ? err.message : err instanceof Error ? err.message : 'Could not submit review', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 relative">
        <button type="button" onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-700">
          <X className="w-5 h-5" />
        </button>
        <h3 className="font-bold text-lg text-[#003d9b] mb-1">Rate your consultation</h3>
        <p className="text-sm text-gray-500 mb-4">How was your visit with Dr. {doctorName}?</p>
        <form onSubmit={submit} className="space-y-4">
          <div className="flex gap-1 justify-center">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                className="p-1"
                aria-label={`${n} stars`}
              >
                <Star
                  className={`w-8 h-8 ${n <= rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`}
                />
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience (optional)"
            className="w-full border rounded-xl p-3 text-sm min-h-[100px] resize-none"
            maxLength={2000}
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#003d9b] text-white rounded-xl font-bold text-sm disabled:opacity-60"
          >
            {loading ? 'Submitting...' : 'Submit Review'}
          </button>
        </form>
      </div>
    </div>
  );
};
