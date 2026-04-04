import type { SortConfig, SortField } from '../../common/interfaces/sort-config.interface';
import styles from './SortControls.module.css';

const FIELDS: { field: SortField; label: string }[] = [
  { field: 'name', label: 'User' },
  { field: 'email', label: 'Email' },
  { field: 'createdAt', label: 'Date' },
];

interface SortControlsProps {
  sortConfig: SortConfig;
  onChange: (config: SortConfig) => void;
}

function SortControls({ sortConfig, onChange }: SortControlsProps) {
  const handleClick = (field: SortField) => {
    if (sortConfig.field === field) {
      onChange({ field, order: sortConfig.order === 'asc' ? 'desc' : 'asc' });
    } else {
      onChange({ field, order: 'desc' });
    }
  };

  return (
    <div className={styles.controls}>
      <span className={styles.label}>Sort by:</span>
      {FIELDS.map(({ field, label }) => {
        const active = sortConfig.field === field;
        return (
          <button
            key={field}
            className={`${styles.btn} ${active ? styles.active : ''}`}
            onClick={() => handleClick(field)}
          >
            {label}
            {active && (
              <span className={styles.arrow}>
                {sortConfig.order === 'asc' ? ' ↑' : ' ↓'}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default SortControls;
