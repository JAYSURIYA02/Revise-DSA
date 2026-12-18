import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Navbar from './components/Navbar.jsx';
import StatsCards from './components/StatsCards.jsx';
import ProblemsTable from './components/ProblemsTable.jsx';
import ProblemModal from './components/ProblemModal.jsx';
import DeleteConfirmModal from './components/DeleteConfirmModal.jsx';
import {
  addProblem,
  deleteProblem,
  fetchProblems,
  markProblemRevised,
  selectAllProblems,
  selectProblemsError,
  selectProblemsStatus,
  updateProblem,
  updateProblemConfidence,
} from './features/problems/problemsSlice.js';
import { isDueOrOverdue } from './utils/dateUtils.js';

export default function App() {
  const dispatch = useDispatch();
  const problems = useSelector(selectAllProblems);
  const status = useSelector(selectProblemsStatus);
  const error = useSelector(selectProblemsError);

  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'pending' | 'high'
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProblem, setEditingProblem] = useState(null);
  const [modalError, setModalError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [problemToDelete, setProblemToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [busyProblemId, setBusyProblemId] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchProblems());
    }
  }, [status, dispatch]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  function showToast(message, type = 'success') {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3000);
  }

  const stats = useMemo(() => {
    let pendingCount = 0;
    let highConfidenceCount = 0;

    for (const problem of problems) {
      if (isDueOrOverdue(problem.next_revision_date)) {
        pendingCount += 1;
      }
      if (problem.confidence === 'High') {
        highConfidenceCount += 1;
      }
    }

    return {
      totalCount: problems.length,
      pendingCount,
      highConfidenceCount,
    };
  }, [problems]);

  const filteredProblems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return problems.filter((problem) => {
      if (activeFilter === 'pending' && !isDueOrOverdue(problem.next_revision_date)) {
        return false;
      }
      if (activeFilter === 'high' && problem.confidence !== 'High') {
        return false;
      }
      if (query) {
        const matchesName = problem.name.toLowerCase().includes(query);
        const matchesTopic = problem.topic.toLowerCase().includes(query);
        return matchesName || matchesTopic;
      }
      return true;
    });
  }, [problems, activeFilter, searchQuery]);

  function openAddModal() {
    setEditingProblem(null);
    setModalError(null);
    setModalOpen(true);
  }

  function openEditModal(problem) {
    setEditingProblem(problem);
    setModalError(null);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingProblem(null);
    setModalError(null);
  }

  async function handleModalSubmit(formData) {
    setIsSubmitting(true);
    setModalError(null);
    try {
      if (editingProblem) {
        await dispatch(
          updateProblem({ id: editingProblem.id, data: formData })
        ).unwrap();
        showToast(`Updated "${formData.name}".`);
      } else {
        await dispatch(addProblem(formData)).unwrap();
        showToast(`Added "${formData.name}".`);
      }
      closeModal();
    } catch (err) {
      setModalError(err || 'Could not save problem. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleMarkRevised(problem) {
    setBusyProblemId(problem.id);
    try {
      const updated = await dispatch(markProblemRevised(problem.id)).unwrap();
      showToast(
        `Marked "${updated.name}" revised. Next review: ${updated.next_revision_date}.`
      );
    } catch (err) {
      showToast(err || 'Could not mark problem as revised.', 'error');
    } finally {
      setBusyProblemId(null);
    }
  }

  async function handleConfidenceChange(id, confidence) {
    setBusyProblemId(id);
    try {
      const updated = await dispatch(
        updateProblemConfidence({ id, confidence })
      ).unwrap();
      showToast(
        `Confidence set to ${updated.confidence}. Next review: ${updated.next_revision_date}.`
      );
    } catch (err) {
      showToast(err || 'Could not update confidence.', 'error');
    } finally {
      setBusyProblemId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!problemToDelete) return;
    setIsDeleting(true);
    try {
      await dispatch(deleteProblem(problemToDelete.id)).unwrap();
      showToast(`Deleted "${problemToDelete.name}".`);
      setProblemToDelete(null);
    } catch (err) {
      showToast(err || 'Could not delete problem.', 'error');
    } finally {
      setIsDeleting(false);
    }
  }

  function handleClearFilters() {
    setActiveFilter('all');
    setSearchQuery('');
  }

  return (
    <div className="app-shell" id="top">
      <Navbar
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        totalCount={stats.totalCount}
        pendingCount={stats.pendingCount}
        onAddClick={openAddModal}
      />

      <main className="container main-content">
        <div className="page-header">
          <div>
            <h1>Revision Dashboard</h1>
            <p className="page-subtitle">
              Track solved LeetCode problems and revise them on schedule: Low (1d) · Medium (3d) · High (7d)
            </p>
          </div>
        </div>

        <StatsCards
          totalCount={stats.totalCount}
          pendingCount={stats.pendingCount}
          highConfidenceCount={stats.highConfidenceCount}
          activeFilter={activeFilter}
          onSelectFilter={setActiveFilter}
        />

        {status === 'loading' && problems.length === 0 ? (
          <section className="panel state-panel" aria-live="polite">
            <div className="spinner" aria-hidden="true" />
            <p>Loading your problems...</p>
          </section>
        ) : status === 'failed' ? (
          <section className="panel state-panel" role="alert">
            <h3>Could not load problems</h3>
            <p className="error-text">{error}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => dispatch(fetchProblems())}
            >
              Retry Connection
            </button>
          </section>
        ) : (
          <ProblemsTable
            problems={filteredProblems}
            totalProblemsCount={stats.totalCount}
            activeFilter={activeFilter}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onClearFilters={handleClearFilters}
            onAddClick={openAddModal}
            onEdit={openEditModal}
            onDelete={setProblemToDelete}
            onMarkRevised={handleMarkRevised}
            onConfidenceChange={handleConfidenceChange}
            busyProblemId={busyProblemId}
          />
        )}
      </main>

      {modalOpen && (
        <ProblemModal
          key={editingProblem?.id ?? 'new'}
          editingProblem={editingProblem}
          onClose={closeModal}
          onSubmit={handleModalSubmit}
          isSubmitting={isSubmitting}
          serverError={modalError}
        />
      )}

      {problemToDelete && (
        <DeleteConfirmModal
          problem={problemToDelete}
          onCancel={() => setProblemToDelete(null)}
          onConfirm={handleConfirmDelete}
          isDeleting={isDeleting}
        />
      )}

      {toast && (
        <div
          className={`toast ${toast.type === 'error' ? 'toast-error' : 'toast-success'}`}
          role="status"
          aria-live="polite"
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
