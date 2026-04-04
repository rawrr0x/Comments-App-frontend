import { useState, useRef } from 'react';
import { api } from '../../common/api';
import { useAuth } from '../../context/useAuth';
import { sanitizeHtml, validateTagsClosed } from '../../common/utils/sanitize';
import { ALLOWED_IMAGE_TYPES, MAX_TXT_SIZE } from '../../common/constants';
import { resizeImage } from '../../common/utils/resizeImage';

const ALLOWED_TXT_TYPES = ['text/plain'];
const ALLOWED_FILE_TYPES = [...ALLOWED_IMAGE_TYPES, ...ALLOWED_TXT_TYPES];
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
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validate = (): string => {
    if (text.trim().length === 0) return 'Text is required';
    if (text.length > MAX_TEXT) return `Max ${MAX_TEXT} characters`;
    if (!validateTagsClosed(text)) return 'HTML tags are not properly closed';
    return '';
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      setError('Only jpeg, gif, png, txt are allowed');
      return;
    }

    if (ALLOWED_TXT_TYPES.includes(file.type) && file.size > MAX_TXT_SIZE) {
      setError('Text file must be less than 100KB');
      return;
    }

    setError('');
    setImageFile(file);
    setImagePreview(
      ALLOWED_IMAGE_TYPES.includes(file.type) ? URL.createObjectURL(file) : null,
    );
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      setError(err);
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      let imageUrl: string | null = null;

      if (imageFile) {
        const blob = ALLOWED_IMAGE_TYPES.includes(imageFile.type)
          ? await resizeImage(imageFile)
          : imageFile;
        const formData = new FormData();
        formData.append('file', blob, imageFile.name);
        const result = await api.upload<{ url: string }>('/files', formData);
        imageUrl = result.url;
      }

      await api.post('/comments', {
        email: user!.email,
        name: user!.name,
        text: sanitizeHtml(text),
        parentId: parentId ?? null,
        fileUrl: imageUrl,
      });

      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to post comment');
    } finally {
      setIsSubmitting(false);
    }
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

        <div className={styles.fileRow}>
          <label className={styles.fileLabel}>
            Attach file
            <input
              ref={fileInputRef}
              type="file"
              accept={ALLOWED_FILE_TYPES.join(',')}
              className={styles.fileInput}
              onChange={handleFileChange}
            />
          </label>

          {imageFile && (
            <div className={styles.imagePreview}>
              {imagePreview ? (
                <img src={imagePreview} alt="" className={styles.previewThumb} />
              ) : (
                <span className={styles.fileName}>{imageFile.name}</span>
              )}
              <button
                type="button"
                className={styles.removeImage}
                onClick={handleRemoveImage}
              >
                ×
              </button>
            </div>
          )}
        </div>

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
