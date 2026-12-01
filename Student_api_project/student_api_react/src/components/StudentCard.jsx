import { formatDate, formatYearLabel } from '../utils/studentHelpers';
import { EyeIcon, PencilIcon, TrashIcon } from './Icons';
import StudentAvatar from './StudentAvatar';

export default function StudentCard({ student, onView, onEdit, onDelete }) {
  return (
    <article className="student-card">
      <div className="student-card__header">
        <StudentAvatar
          name={student.name}
          src={student.profile_image}
          size="lg"
        />
        <div className="student-card__identity">
          <h3 className="student-card__name" title={student.name}>
            {student.name}
          </h3>
          <p className="student-card__course" title={student.course}>
            {student.course}
          </p>
        </div>
        <span className={`year-badge year-badge--${student.year}`}>
          {formatYearLabel(student.year)}
        </span>
      </div>

      <dl className="student-card__meta">
        <div>
          <dt>Student ID</dt>
          <dd className="mono" title={student._id}>
            {student._id ? `...${student._id.slice(-6)}` : '—'}
          </dd>
        </div>
        <div>
          <dt>Added</dt>
          <dd>{formatDate(student.createdAt)}</dd>
        </div>
      </dl>

      <div className="student-card__actions">
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => onView(student)}
        >
          <EyeIcon size={15} />
          <span>Details</span>
        </button>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => onEdit(student)}
        >
          <PencilIcon size={15} />
          <span>Edit</span>
        </button>
        <button
          type="button"
          className="btn btn--danger-ghost btn--sm"
          onClick={() => onDelete(student)}
          aria-label={`Delete ${student.name}`}
        >
          <TrashIcon size={15} />
          <span>Delete</span>
        </button>
      </div>
    </article>
  );
}
