export type Role = "BUYER" | "SELLER" | "ADMIN";

export type PostType = "BUYER" | "SELLER";

export type Category = "JASA" | "PRODUK" | "LAINNYA";

export type ShopStatus = "OPEN" | "CLOSED";

export type PostStatus = "ACTIVE" | "SOLD" | "EXPIRED" | "DELETED";

export type ChatStatus = "ACTIVE" | "NEGOTIATING" | "DEAL_CONFIRMED" | "COMPLETED" | "ARCHIVED";

export type OfferStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "COUNTERED";

export type NotificationType = "MESSAGE" | "OFFER" | "COUNTER_OFFER" | "DEAL_CONFIRMED" | "TRANSACTION_COMPLETED" | "LIKE" | "FOLLOW" | "COMMENT" | "REPOST" | "REVIEW" | "SYSTEM";

export type ReportReason = "SCAM" | "INAPPROPRIATE_CONTENT" | "SPAM" | "FAKE_ACCOUNT" | "OTHER";

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar?: string;
  bio?: string;
  role: Role;
  createdAt: Date;
}

export interface Post {
  id: string;
  userId: string;
  type: PostType;
  title: string;
  description: string;
  category: Category;
  subcategory: string;
  price?: number;
  budget?: number;
  isNegotiable: boolean;
  images: string[];
  visibility: "PUBLIC" | "FOLLOWERS";
  status: PostStatus;
  views: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatRoom {
  id: string;
  buyerId: string;
  sellerId: string;
  postId?: string;
  status: ChatStatus;
  dealPrice?: number;
  dealConfirmed: boolean;
  transactionCompleted: boolean;
  createdAt: Date;
}

export interface Message {
  id: string;
  roomId: string;
  senderId: string;
  content: string;
  type: "TEXT" | "IMAGE" | "FILE" | "VOICE";
  isRead: boolean;
  createdAt: Date;
}

export interface Offer {
  id: string;
  roomId: string;
  senderId: string;
  amount: number;
  status: OfferStatus;
  counterOfId?: string;
  createdAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  link?: string;
  createdAt: Date;
}
