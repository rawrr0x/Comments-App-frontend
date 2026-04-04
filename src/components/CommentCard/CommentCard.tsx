import { useState } from 'react';
import { api } from '../../common/api';
import type { ParentComment } from '../../common/interfaces/comment.interface';
import type { User } from '../../common/interfaces/user.interface';
import type { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { sanitizeHtml } from '../../common/utils/sanitize';
import CommentForm from '../CommentForm/CommentForm';
import Lightbox from '../Lightbox/Lightbox';
import TextViewer from '../TextViewer/TextViewer';
import styles from './CommentCard.module.css';

const API_BASE_URL = import.meta.env.VITE_API_URL as string;

function isImageUrl(url: string) {
  return /\.(jpe?g|gif|png)$/i.test(url);
}

interface CommentCardProps {
  comment: ParentComment;
  user: User | undefined;
  usersCache: Record<number, User>;
  loadUser: (id: number) => void;
}

function CommentCard({ comment, user, usersCache, loadUser }: CommentCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [replies, setReplies] = useState<ParentComment[]>([]);
  const [isLoadingReplies, setIsLoadingReplies] = useState(false);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [textViewerSrc, setTextViewerSrc] = useState<string | null>(null);

  const avatar = user?.name?.charAt(0).toUpperCase() ?? '?';

  const formattedDate = new Date(comment.createdAt).toLocaleString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const fileUrl = comment.fileUrl ? `${API_BASE_URL}${comment.fileUrl}` : null;

  const fetchReplies = () => {
    setIsLoadingReplies(true);
    api
      .get<PaginatedResponse<ParentComment>>(`/comments/${comment.id}/replies`)
      .then((res) => {
        setReplies(res.data);
        res.data.forEach((r) => loadUser(r.userId));
      })
      .finally(() => setIsLoadingReplies(false));
  };

  const handleToggleReplies = () => {
    if (!expanded && replies.length === 0) {
      fetchReplies();
    }
    setExpanded((prev) => !prev);
  };

  const handleReplySuccess = () => {
    setShowReplyForm(false);
    setExpanded(true);
    setReplies([]);
    fetchReplies();
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.avatar}>{avatar}</div>
        <div className={styles.meta}>
          <span className={styles.name}>{user?.name ?? '...'}</span>
          <span className={styles.email}>{user?.email ?? ''}</span>
        </div>
        <span className={styles.date}>{formattedDate}</span>
      </div>

      <div
        className={styles.body}
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(comment.text) }}
      />

      {fileUrl && isImageUrl(fileUrl) && (
        <div className={styles.imageWrap}>
          <img
            src={fileUrl}
            alt=""
            className={styles.image}
            onClick={() => setLightboxSrc(fileUrl)}
          />
        </div>
      )}

      {fileUrl && !isImageUrl(fileUrl) && (
        <button
          className={styles.fileBtn}
          onClick={() => setTextViewerSrc(fileUrl)}
        >
          📄 {fileUrl.split('/').pop()}
        </button>
      )}

      <div className={styles.actions}>
        {comment.repliesCount > 0 && (
          <button
            className={styles.repliesBtn}
            onClick={handleToggleReplies}
            disabled={isLoadingReplies}
          >
            {isLoadingReplies
              ? 'Loading...'
              : expanded
              ? `Hide replies (${comment.repliesCount})`
              : `Show replies (${comment.repliesCount})`}
          </button>
        )}
        <button
          className={styles.replyBtn}
          onClick={() => setShowReplyForm((p) => !p)}
        >
          {showReplyForm ? 'Cancel' : 'Reply'}
        </button>
      </div>

      {showReplyForm && (
        <div className={styles.replyFormWrap}>
          <CommentForm
            parentId={comment.id}
            onSuccess={handleReplySuccess}
            onCancel={() => setShowReplyForm(false)}
          />
        </div>
      )}

      {expanded && replies.length > 0 && (
        <div className={styles.replies}>
          {replies.map((reply) => (
            <CommentCard
              key={reply.id}
              comment={reply}
              user={usersCache[reply.userId]}
              usersCache={usersCache}
              loadUser={loadUser}
            />
          ))}
        </div>
      )}

      {lightboxSrc && (
        <Lightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />
      )}

      {textViewerSrc && (
        <TextViewer src={textViewerSrc} onClose={() => setTextViewerSrc(null)} />
      )}
    </div>
  );
}

export default CommentCard;
