import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { api } from '../../common/api';
import type { ParentComment } from '../../common/interfaces/comment.interface';
import type { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import type { User } from '../../common/interfaces/user.interface';
import type { SortConfig } from '../../common/interfaces/sort-config.interface';
import { DEFAULT_SORT_FIELD, DEFAULT_SORT_ORDER } from '../../common/constants';
import CommentCard from '../../components/CommentCard/CommentCard';
import CommentForm from '../../components/CommentForm/CommentForm';
import SortControls from '../../components/SortControls/SortControls';
import Pagination from '../../components/Pagination/Pagination';
import styles from './CommentsPage.module.css';

function CommentsPage() {
  const [comments, setComments] = useState<ParentComment[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    field: DEFAULT_SORT_FIELD,
    order: DEFAULT_SORT_ORDER,
  });
  const [usersCache, setUsersCache] = useState<Record<number, User>>({});
  const fetchingUsers = useRef(new Set<number>());

  const loadUser = useCallback(
    (id: number) => {
      if (usersCache[id] || fetchingUsers.current.has(id)) return;
      fetchingUsers.current.add(id);
      api
        .get<User>(`/users/${id}`)
        .then((user) => {
          setUsersCache((prev) => ({ ...prev, [user.id]: user }));
        })
        .finally(() => {
          fetchingUsers.current.delete(id);
        });
    },
    [usersCache],
  );

  useEffect(() => {
    api
      .get<PaginatedResponse<ParentComment>>(`/comments?page=${page}`)
      .then((res) => {
        setComments(res.data);
        setTotalPages(res.totalPages);
        setHasNext(res.hasNext);
        setHasPrev(res.hasPrev);
      })
      .finally(() => setIsLoading(false));
  }, [page, refreshKey]);

  useEffect(() => {
    const missing = [...new Set(comments.map((c) => c.userId))].filter(
      (id) => !usersCache[id],
    );
    missing.forEach(loadUser);
  }, [comments]);

  const sortedComments = useMemo(() => {
    return [...comments].sort((a, b) => {
      if (sortConfig.field === 'createdAt') {
        const diff =
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        return sortConfig.order === 'asc' ? diff : -diff;
      }

      const userA = usersCache[a.userId];
      const userB = usersCache[b.userId];
      const valA =
        sortConfig.field === 'name' ? (userA?.name ?? '') : (userA?.email ?? '');
      const valB =
        sortConfig.field === 'name' ? (userB?.name ?? '') : (userB?.email ?? '');

      const cmp = valA.localeCompare(valB);
      return sortConfig.order === 'asc' ? cmp : -cmp;
    });
  }, [comments, usersCache, sortConfig]);

  const handlePageChange = (next: number) => {
    setIsLoading(true);
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setIsLoading(true);
    setRefreshKey((k) => k + 1);
  };

  return (
    <main className={styles.page}>
      <div className={styles.inner}>
        <div className={styles.toolbar}>
          <SortControls sortConfig={sortConfig} onChange={setSortConfig} />
          <button
            className={styles.addBtn}
            onClick={() => setShowForm((v) => !v)}
          >
            {showForm ? 'Cancel' : '+ Add comment'}
          </button>
        </div>

        {showForm && (
          <div className={styles.formWrap}>
            <CommentForm
              onSuccess={handleFormSuccess}
              onCancel={() => setShowForm(false)}
            />
          </div>
        )}

        {isLoading ? (
          <div className={styles.loading}>Loading...</div>
        ) : comments.length === 0 ? (
          <div className={styles.empty}>No comments yet.</div>
        ) : (
          <ul className={styles.list}>
            {sortedComments.map((comment) => (
              <li key={comment.id}>
                <CommentCard
                  comment={comment}
                  user={usersCache[comment.userId]}
                  usersCache={usersCache}
                  loadUser={loadUser}
                />
              </li>
            ))}
          </ul>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          hasNext={hasNext}
          hasPrev={hasPrev}
          onPageChange={handlePageChange}
        />
      </div>
    </main>
  );
}

export default CommentsPage;
