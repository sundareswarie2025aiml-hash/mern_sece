import { YEAR_OPTIONS } from '../utils/studentHelpers';

export default function StatsBar({ students, activeYear, onSelectYear }) {
  const totalStudents = students.length;
  const uniqueCourses = new Set(
    students.map((s) => s.course?.trim().toLowerCase()).filter(Boolean)
  ).size;
  const withPhotos = students.filter((s) => Boolean(s.profile_image)).length;

  const yearCounts = YEAR_OPTIONS.reduce((acc, yr) => {
    acc[yr] = students.filter((s) => Number(s.year) === yr).length;
    return acc;
  }, {});

  return (
    <section className="stats-grid" aria-label="Student statistics">
      <div className="stat-card">
        <span className="stat-card__label">Total Students</span>
        <strong className="stat-card__value">{totalStudents}</strong>
        <span className="stat-card__meta">Enrolled in directory</span>
      </div>

      <div className="stat-card">
        <span className="stat-card__label">Active Courses</span>
        <strong className="stat-card__value">{uniqueCourses}</strong>
        <span className="stat-card__meta">Distinct degree programs</span>
      </div>

      <div className="stat-card">
        <span className="stat-card__label">Profile Photos</span>
        <strong className="stat-card__value">{withPhotos}</strong>
        <span className="stat-card__meta">
          {totalStudents > 0
            ? `${Math.round((withPhotos / totalStudents) * 100)}% uploaded to Cloudinary`
            : 'No records yet'}
        </span>
      </div>

      <div className="stat-card stat-card--years">
        <span className="stat-card__label">By Academic Year</span>
        <div className="year-pills">
          {YEAR_OPTIONS.map((yr) => {
            const isActive = String(activeYear) === String(yr);
            return (
              <button
                key={yr}
                type="button"
                className={`year-pill ${isActive ? 'year-pill--active' : ''}`}
                onClick={() => onSelectYear(isActive ? 'all' : String(yr))}
                title={`Filter by Year ${yr}`}
              >
                <span>Y{yr}</span>
                <strong>{yearCounts[yr]}</strong>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
