import type { User } from './user.interface';

export interface Comment {
  id: number;
  text: string;
  userId: number;
  parentId: number | null;
  createdAt: string;
  updatedAt: string;
  user: User;
  replies: Comment[];
}
