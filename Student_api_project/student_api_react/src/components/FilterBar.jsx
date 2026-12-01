import { YEAR_OPTIONS } from '../utils/studentHelpers';
import { GridIcon, ListIcon, RefreshIcon, SearchIcon } from './Icons';

export default function FilterBar({
  searchQuery,
  onSearchChange,
  selectedYear,
  onYearChange,
  selectedCourse,
  onCourseChange,
  courses,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  onRefresh,
  isLoading,
  filteredCount,
  totalCount,
}) {
  const hasFilters =
    searchQuery.trim() !== '' || selectedYear !== 'all' || selectedCourse !== 'all';

  const handleClearFilters = () => {
    onSearchChange('');
    onYearChange('all');
    onCourseChange('all');
  };

  return (
    <section className="filter-bar" aria-label="Search and filter students">
      <div className="filter-bar__controls">
        <div className="search-input-wrap">
          <SearchIcon size={17} />
          <input
            type="search"
            className="input search-input"
            placeholder="Search by name, course, or ID..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search students"
          />
        </div>

        <select
          className="select"
          value={selectedCourse}
          onChange={(e) => onCourseChange(e.target.value)}
          aria-label="Filter by course"
        >
          <option value="all">All Courses</option>
          {courses.map((course) => (
            <option key={course} value={course}>
              {course}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={selectedYear}
          onChange={(e) => onYearChange(e.target.value)}
          aria-label="Filter by year"
        >
          <option value="all">All Years</option>
          {YEAR_OPTIONS.map((year) => (
            <option key={year} value={String(year)}>
              Year {year}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Sort students"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="name-asc">Name (A–Z)</option>
          <option value="name-desc">Name (Z–A)</option>
          <option value="year-asc">Year (1–4)</option>
          <option value="year-desc">Year (4–1)</option>
        </select>
      </div>

      <div className="filter-bar__meta">
        <div className="filter-bar__count">
          <span>
            Showing <strong>{filteredCount}</strong> of <strong>{totalCount}</strong>{' '}
            {totalCount === 1 ? 'student' : 'students'}
          </span>
          {hasFilters && (
            <button
              type="button"
              className="link-btn"
              onClick={handleClearFilters}
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="filter-bar__right">
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={onRefresh}
            disabled={isLoading}
            title="Refresh student list"
          >
            <RefreshIcon size={15} className={isLoading ? 'spin' : ''} />
            <span>Refresh</span>
          </button>

          <div className="view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={`view-toggle__btn ${viewMode === 'grid' ? 'view-toggle__btn--active' : ''}`}
              onClick={() => onViewModeChange('grid')}
              aria-label="Grid view"
              title="Card Grid View"
            >
              <GridIcon size={16} />
            </button>
            <button
              type="button"
              className={`view-toggle__btn ${viewMode === 'table' ? 'view-toggle__btn--active' : ''}`}
              onClick={() => onViewModeChange('table')}
              aria-label="Table view"
              title="Table View"
            >
              <ListIcon size={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
