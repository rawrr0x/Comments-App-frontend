import { useState, useRef } from 'react';
import { api } from '../../common/api';
import { useAuth } from '../../context/useAuth';
import { sanitizeHtml, validateTagsClosed } from '../../common/utils/sanitize';
import HtmlToolbar from '../HtmlToolbar/HtmlToolbar';
import styles from './CommentForm.module.css';

const MAX_TEXT = 500;

interface CommentFormProps {
  parentId?: number | null;
  onSuccess: () => void;
  onCancel: () => void;
}

function CommentForm({ parentId, onSuccess, onCancel }: CommentFormProps) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const validate = (): string => {
    if (text.trim().length === 0) return 'Text is required';
    if (text.length > MAX_TEXT) return `Max ${MAX_TEXT} characters`;
    if (!validateTagsClosed(text)) return 'HTML tags are not properly closed';
    return '';
  };

  const handleSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      setError(err);
      return;
    }

    setIsSubmitting(true);
    setError('');

    api
      .post('/comments', {
        email: user!.email,
        name: user!.name,
        text: sanitizeHtml(text),
        parentId: parentId ?? null,
      })
      .then(() => {
        onSuccess();
      })
      .catch((err: Error) => {
        setError(err.message || 'Failed to post comment');
      })
      .finally(() => setIsSubmitting(false));
  };

  const remaining = MAX_TEXT - text.length;

  return (
    <div className={styles.wrap}>
      <div className={styles.userInfo}>
        <span className={styles.userName}>{user?.name}</span>
        <span className={styles.userEmail}>{user?.email}</span>
      </div>

      <form onSubmit={handleSubmit}>
        <HtmlToolbar textareaRef={textareaRef} value={text} onChange={setText} />

        {preview ? (
          <div
            className={styles.preview}
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(text) }}
          />
        ) : (
          <textarea
            ref={textareaRef}
            className={styles.textarea}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write your comment..."
            rows={5}
          />
        )}

        <div className={styles.footer}>
          <div className={styles.footerLeft}>
            <span
              className={`${styles.counter} ${remaining < 0 ? styles.counterOver : ''}`}
            >
              {remaining}
            </span>
            <button
              type="button"
              className={styles.previewBtn}
              onClick={() => setPreview((p) => !p)}
            >
              {preview ? 'Edit' : 'Preview'}
            </button>
          </div>

          <div className={styles.footerRight}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={onCancel}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.submitBtn}
              disabled={isSubmitting || remaining < 0}
            >
              {isSubmitting ? 'Sending...' : 'Submit'}
            </button>
          </div>
        </div>

        {error && <p className={styles.error}>{error}</p>}
      </form>
    </div>
  );
}

export default CommentForm;
