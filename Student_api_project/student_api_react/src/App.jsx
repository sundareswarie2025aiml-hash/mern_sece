import { useCallback, useEffect, useMemo, useState } from 'react';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import FilterBar from './components/FilterBar';
import { AlertCircleIcon, RefreshIcon, UserPlusIcon } from './components/Icons';
import Navbar from './components/Navbar';
import StatsBar from './components/StatsBar';
import StudentCard from './components/StudentCard';
import StudentDetailModal from './components/StudentDetailModal';
import StudentFormModal from './components/StudentFormModal';
import StudentTable from './components/StudentTable';
import ToastContainer from './components/ToastContainer';
import {
  checkApiHealth,
  createStudent,
  deleteStudent,
  getStudents,
  updateStudent,
} from './services/studentApi';
import './App.css';

function getInitialTheme() {
  const saved = localStorage.getItem('studenthub-theme');
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [students, setStudents] = useState([]);
  const [apiStatus, setApiStatus] = useState('checking');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Filter & view state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('grid');

  // Modal & mutation state
  const [formState, setFormState] = useState({ open: false, mode: 'create', student: null });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [detailStudent, setDetailStudent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('studenthub-theme', theme);
  }, [theme]);

  const addToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const fetchDirectory = useCallback(async () => {
    const [healthRes, studentsRes] = await Promise.all([
      checkApiHealth().catch(() => null),
      getStudents(),
    ]);

    return {
      isOnline: Boolean(healthRes?.success || studentsRes?.success),
      list: Array.isArray(studentsRes?.data) ? studentsRes.data : [],
    };
  }, []);

  const loadStudents = useCallback(async () => {
    setIsLoading(true);
    setApiStatus('checking');
    setLoadError('');

    try {
      const { isOnline, list } = await fetchDirectory();
      setApiStatus(isOnline ? 'online' : 'offline');
      setStudents(list);
    } catch (error) {
      setApiStatus('offline');
      setLoadError(error.message || 'Failed to load students from backend.');
    } finally {
      setIsLoading(false);
    }
  }, [fetchDirectory]);

  useEffect(() => {
    let cancelled = false;

    fetchDirectory()
      .then(({ isOnline, list }) => {
        if (cancelled) return;
        setApiStatus(isOnline ? 'online' : 'offline');
        setStudents(list);
      })
      .catch((error) => {
        if (cancelled) return;
        setApiStatus('offline');
        setLoadError(error.message || 'Failed to load students from backend.');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [fetchDirectory]);

  const availableCourses = useMemo(() => {
    const map = new Map();
    for (const student of students) {
      const trimmed = student.course?.trim();
      if (trimmed) {
        const key = trimmed.toLowerCase();
        if (!map.has(key)) map.set(key, trimmed);
      }
    }
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [students]);

  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = students.filter((student) => {
      if (selectedYear !== 'all' && String(student.year) !== selectedYear) {
        return false;
      }

      if (
        selectedCourse !== 'all' &&
        student.course?.trim().toLowerCase() !== selectedCourse.toLowerCase()
      ) {
        return false;
      }

      if (query) {
        const matchesName = student.name?.toLowerCase().includes(query);
        const matchesCourse = student.course?.toLowerCase().includes(query);
        const matchesId = student._id?.toLowerCase().includes(query);
        return Boolean(matchesName || matchesCourse || matchesId);
      }

      return true;
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        case 'name-asc':
          return (a.name || '').localeCompare(b.name || '');
        case 'name-desc':
          return (b.name || '').localeCompare(a.name || '');
        case 'year-asc':
          return Number(a.year || 0) - Number(b.year || 0);
        case 'year-desc':
          return Number(b.year || 0) - Number(a.year || 0);
        case 'newest':
        default:
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }
    });

    return sorted;
  }, [students, searchQuery, selectedYear, selectedCourse, sortBy]);

  const openCreateModal = () => {
    setFormError('');
    setFormState({ open: true, mode: 'create', student: null });
  };

  const openEditModal = (student) => {
    setFormError('');
    setFormState({ open: true, mode: 'edit', student });
  };

  const closeFormModal = () => {
    if (formSubmitting) return;
    setFormError('');
    setFormState({ open: false, mode: 'create', student: null });
  };

  const handleFormSubmit = async (payload) => {
    setFormSubmitting(true);
    setFormError('');

    try {
      if (formState.mode === 'edit' && formState.student?._id) {
        const res = await updateStudent(formState.student._id, payload);
        const updated = res?.data;
        if (updated) {
          setStudents((prev) =>
            prev.map((item) => (item._id === updated._id ? updated : item))
          );
        } else {
          await loadStudents();
        }
        addToast(`Updated ${payload.name}'s profile.`);
      } else {
        const res = await createStudent(payload);
        const created = res?.data;
        if (created) {
          setStudents((prev) => [created, ...prev]);
        } else {
          await loadStudents();
        }
        addToast(`Added ${payload.name} to the directory.`);
      }

      setApiStatus('online');
      setFormState({ open: false, mode: 'create', student: null });
    } catch (error) {
      setFormError(error.message || 'Could not save student.');
      addToast(error.message || 'Failed to save student.', 'error');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleConfirmDelete = async (student) => {
    if (!student?._id) return;
    setIsDeleting(true);

    try {
      await deleteStudent(student._id);
      setStudents((prev) => prev.filter((item) => item._id !== student._id));
      setDeleteTarget(null);
      addToast(`Deleted ${student.name} from the directory.`);
    } catch (error) {
      addToast(error.message || 'Failed to delete student.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const renderContent = () => {
    if (isLoading && students.length === 0) {
      return (
        <div className="students-grid" aria-label="Loading students">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="skeleton-card">
              <div className="skeleton-row">
                <div className="skeleton-circle" />
                <div className="skeleton-lines">
                  <div className="skeleton-line skeleton-line--lg" />
                  <div className="skeleton-line skeleton-line--sm" />
                </div>
              </div>
              <div className="skeleton-line" />
              <div className="skeleton-line skeleton-line--md" />
            </div>
          ))}
        </div>
      );
    }

    if (loadError && students.length === 0) {
      return (
        <div className="empty-state empty-state--error">
          <div className="empty-state__icon">
            <AlertCircleIcon size={28} />
          </div>
          <h2>Backend Connection Required</h2>
          <p>{loadError}</p>
          <div className="empty-state__code">
            <code>cd student_api_node &amp;&amp; npm run dev</code>
          </div>
          <button type="button" className="btn btn--primary" onClick={loadStudents}>
            <RefreshIcon size={16} />
            <span>Retry Connection</span>
          </button>
        </div>
      );
    }

    if (students.length === 0) {
      return (
        <div className="empty-state">
          <div className="empty-state__icon">
            <UserPlusIcon size={28} />
          </div>
          <h2>No Students Enrolled Yet</h2>
          <p>
            Your MongoDB student collection is currently empty. Add your first student to test
            creating records and uploading profile photos.
          </p>
          <button type="button" className="btn btn--primary" onClick={openCreateModal}>
            <UserPlusIcon size={17} />
            <span>Add First Student</span>
          </button>
        </div>
      );
    }

    if (filteredStudents.length === 0) {
      return (
        <div className="empty-state">
          <h2>No Matching Students</h2>
          <p>Try adjusting your search query or clearing active course/year filters.</p>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              setSearchQuery('');
              setSelectedYear('all');
              setSelectedCourse('all');
            }}
          >
            Reset Filters
          </button>
        </div>
      );
    }

    if (viewMode === 'table') {
      return (
        <StudentTable
          students={filteredStudents}
          onView={setDetailStudent}
          onEdit={openEditModal}
          onDelete={setDeleteTarget}
        />
      );
    }

    return (
      <div className="students-grid">
        {filteredStudents.map((student) => (
          <StudentCard
            key={student._id}
            student={student}
            onView={setDetailStudent}
            onEdit={openEditModal}
            onDelete={setDeleteTarget}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="app-shell">
      <Navbar
        apiStatus={apiStatus}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onAddStudent={openCreateModal}
        onRetryConnection={loadStudents}
      />

      <main className="main-content">
        {loadError && students.length > 0 && (
          <div className="alert alert--error banner-alert" role="alert">
            <span>{loadError}</span>
            <button type="button" className="btn btn--ghost btn--sm" onClick={loadStudents}>
              Retry
            </button>
          </div>
        )}

        <StatsBar
          students={students}
          activeYear={selectedYear}
          onSelectYear={setSelectedYear}
        />

        <FilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedYear={selectedYear}
          onYearChange={setSelectedYear}
          selectedCourse={selectedCourse}
          onCourseChange={setSelectedCourse}
          courses={availableCourses}
          sortBy={sortBy}
          onSortChange={setSortBy}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onRefresh={loadStudents}
          isLoading={isLoading}
          filteredCount={filteredStudents.length}
          totalCount={students.length}
        />

        {renderContent()}
      </main>

      {formState.open && (
        <StudentFormModal
          key={`${formState.mode}-${formState.student?._id || 'new'}`}
          mode={formState.mode}
          initialStudent={formState.student}
          isSubmitting={formSubmitting}
          serverError={formError}
          onClose={closeFormModal}
          onSubmit={handleFormSubmit}
        />
      )}

      {detailStudent && (
        <StudentDetailModal
          key={detailStudent._id}
          student={detailStudent}
          onClose={() => setDetailStudent(null)}
          onEdit={openEditModal}
          onDelete={setDeleteTarget}
        />
      )}

      <DeleteConfirmModal
        student={deleteTarget}
        isDeleting={isDeleting}
        onClose={() => {
          if (!isDeleting) setDeleteTarget(null);
        }}
        onConfirm={handleConfirmDelete}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
