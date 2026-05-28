import { User } from './User';
export declare class BlogPost {
    id: string;
    title: string;
    slug: string;
    excerpt: string | null;
    content: string | null;
    featuredImageUrl: string | null;
    authorName: string | null;
    authorId: string | null;
    category: string | null;
    readTimeMinutes: number | null;
    publishedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    author: User | null;
}
//# sourceMappingURL=BlogPost.d.ts.map