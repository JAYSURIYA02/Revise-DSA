import { useEffect, useState } from 'react';
import { CONFIDENCE_INTERVALS } from '../utils/dateUtils.js';

const SUGGESTED_TOPICS = [
  'Arrays',
  'Strings',
  'Hash Map',
  'Two Pointers',
  'Sliding Window',
  'Binary Search',
  'Linked List',
  'Stack & Queue',
  'Trees',
  'Graphs',
  'Heap',
  'Backtracking',
  'Greedy',
  'Dynamic Programming',
  'Bit Manipulation',
  'Trie',
];

function validateForm(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = 'Problem name is required.';
  }

  const trimmedUrl = values.leetcode_url.trim();
  if (!trimmedUrl) {
    errors.leetcode_url = 'LeetCode URL is required.';
  } else {
    try {
      const parsed = new URL(trimmedUrl);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.leetcode_url = 'URL must start with http:// or https://.';
      }
    } catch {
      errors.leetcode_url = 'Enter a valid URL (e.g. https://leetcode.com/problems/two-sum/).';
    }
  }

  if (!values.topic.trim()) {
    errors.topic = 'Topic is required.';
  }

  return errors;
}

export default function ProblemModal({
  editingProblem,
  onClose,
  onSubmit,
  isSubmitting,
  serverError,
}) {
  const isEditing = Boolean(editingProblem);
  const [form, setForm] = useState({
    name: editingProblem?.name || '',
    leetcode_url: editingProblem?.leetcode_url || '',
    topic: editingProblem?.topic || '',
    difficulty: editingProblem?.difficulty || 'Medium',
    confidence: editingProblem?.confidence || 'Medium',
    notes: editingProblem?.notes || '',
  });
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSubmitting, onClose]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    const errors = validateForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    onSubmit({
      name: form.name.trim(),
      leetcode_url: form.leetcode_url.trim(),
      topic: form.topic.trim(),
      difficulty: form.difficulty,
      confidence: form.confidence,
      notes: form.notes.trim(),
    });
  }

  const intervalDays = CONFIDENCE_INTERVALS[form.confidence];
  const confidenceChanged = isEditing && form.confidence !== editingProblem.confidence;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="problem-modal-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="problem-modal-title">
              {isEditing ? 'Edit Problem' : 'Add Problem'}
            </h2>
            <p className="modal-subtitle">
              {isEditing
                ? 'Update problem details, notes, or confidence level.'
                : 'Schedule your next revision automatically based on confidence.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M18 6 6 18M6 6l12 12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <form onSubmit={handleFormSubmit} noValidate>
          <div className="modal-body">
            {serverError && (
              <div className="alert-banner alert-error" role="alert">
                {serverError}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="problem-name">Problem Name</label>
              <input
                id="problem-name"
                name="name"
                type="text"
                placeholder="e.g. Two Sum"
                value={form.name}
                onChange={handleChange}
                className={fieldErrors.name ? 'input-error' : ''}
                autoFocus
                required
              />
              {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="problem-url">LeetCode URL</label>
              <input
                id="problem-url"
                name="leetcode_url"
                type="url"
                placeholder="https://leetcode.com/problems/two-sum/"
                value={form.leetcode_url}
                onChange={handleChange}
                className={fieldErrors.leetcode_url ? 'input-error' : ''}
                required
              />
              {fieldErrors.leetcode_url && (
                <span className="field-error">{fieldErrors.leetcode_url}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="problem-topic">Topic</label>
              <input
                id="problem-topic"
                name="topic"
                type="text"
                list="dsa-topics-list"
                placeholder="e.g. Arrays, Dynamic Programming"
                value={form.topic}
                onChange={handleChange}
                className={fieldErrors.topic ? 'input-error' : ''}
                required
              />
              <datalist id="dsa-topics-list">
                {SUGGESTED_TOPICS.map((topic) => (
                  <option key={topic} value={topic} />
                ))}
              </datalist>
              {fieldErrors.topic && <span className="field-error">{fieldErrors.topic}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="problem-difficulty">Difficulty</label>
                <select
                  id="problem-difficulty"
                  name="difficulty"
                  value={form.difficulty}
                  onChange={handleChange}
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="problem-confidence">Confidence</label>
                <select
                  id="problem-confidence"
                  name="confidence"
                  value={form.confidence}
                  onChange={handleChange}
                >
                  <option value="Low">Low (1 day)</option>
                  <option value="Medium">Medium (3 days)</option>
                  <option value="High">High (7 days)</option>
                </select>
              </div>
            </div>

            <p className="schedule-hint">
              {!isEditing || confidenceChanged
                ? `Next revision will be scheduled ${intervalDays} ${
                    intervalDays === 1 ? 'day' : 'days'
                  } from today.`
                : `Existing schedule kept (${editingProblem.next_revision_date}). Change confidence to reschedule.`}
            </p>

            <div className="form-group">
              <label htmlFor="problem-notes">
                Personal Notes <span className="label-optional">(optional)</span>
              </label>
              <textarea
                id="problem-notes"
                name="notes"
                rows="3"
                placeholder="Key intuition, edge cases, time/space complexity..."
                value={form.notes}
                onChange={handleChange}
                maxLength={2000}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Add Problem'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
