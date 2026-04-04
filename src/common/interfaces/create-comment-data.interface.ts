export interface CreateCommentData {
  email: string;
  name: string;
  text: string;
  parentId?: number | null;
}
