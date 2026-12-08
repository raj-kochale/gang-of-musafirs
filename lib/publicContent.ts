import { connectDB } from "@/lib/mongodb";
import { packages as staticPackages } from "@/lib/data";
import PackageModel from "@/lib/models/Package";
import BlogPostModel from "@/lib/models/BlogPost";
import { deleteCacheKeys, getOrLoadCache } from "@/lib/redisCache";

export const PUBLIC_CONTENT_TTL_SECONDS = 300;
export const PUBLIC_PACKAGES_CACHE_KEY = "public-content:packages:v1";
export const PUBLIC_BLOG_POSTS_CACHE_KEY = "public-content:blog-posts:v1";

export type PublicBlogPost = {
    _id: string;
    slug: string;
    title: string;
    excerpt: string;
    content: string;
    coverImage: string;
    tags: string[];
    author: string;
    isPublished: boolean;
    publishedAt: string | null;
    createdAt: string;
    updatedAt: string;
};

function asIsoString(value: Date | string | undefined): string {
    if (!value) return new Date(0).toISOString();
    return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function serializeBlogPost(post: {
    _id: unknown;
    slug: string;
    title: string;
    excerpt: string;
    content: string;
    coverImage?: string;
    tags?: string[];
    author?: string;
    isPublished: boolean;
    publishedAt?: Date | string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
}): PublicBlogPost {
    return {
        ...post,
        _id: String(post._id),
        coverImage: post.coverImage ?? "",
        tags: post.tags ?? [],
        author: post.author ?? "GangOfMusafirs",
        publishedAt: post.publishedAt ? asIsoString(post.publishedAt) : null,
        createdAt: asIsoString(post.createdAt),
        updatedAt: asIsoString(post.updatedAt),
    };
}

export async function getPublicPackages() {
    return getOrLoadCache({
        key: PUBLIC_PACKAGES_CACHE_KEY,
        ttlSeconds: PUBLIC_CONTENT_TTL_SECONDS,
        load: async () => {
            try {
                const db = await connectDB();
                if (db) {
                    const packages = await PackageModel.find({}).sort({ createdAt: -1 }).lean();
                    if (packages.length > 0) {
                        return {
                            packages: packages.map((pkg) => ({
                                ...pkg,
                                _id: String(pkg._id),
                                id: String(pkg._id),
                            })),
                            source: "db" as const,
                        };
                    }
                }
            } catch (error) {
                console.error("Could not load packages from MongoDB; using static data:", error);
            }

            return { packages: staticPackages, source: "static" as const };
        },
    });
}

export async function getPublishedBlogPosts(): Promise<PublicBlogPost[]> {
    return getOrLoadCache({
        key: PUBLIC_BLOG_POSTS_CACHE_KEY,
        ttlSeconds: PUBLIC_CONTENT_TTL_SECONDS,
        load: async () => {
            const db = await connectDB();
            if (!db) return [];

            const posts = await BlogPostModel.find({ isPublished: true })
                .sort({ createdAt: -1 })
                .lean();
            return posts.map(serializeBlogPost);
        },
    });
}

export async function getPublishedBlogPost(slug: string): Promise<PublicBlogPost | null> {
    return getOrLoadCache({
        key: `public-content:blog-post:${encodeURIComponent(slug)}:v1`,
        ttlSeconds: PUBLIC_CONTENT_TTL_SECONDS,
        load: async () => {
            const db = await connectDB();
            if (!db) return null;

            const post = await BlogPostModel.findOne({ slug, isPublished: true }).lean();
            return post ? serializeBlogPost(post) : null;
        },
    });
}

export async function invalidatePublicPackages(): Promise<void> {
    await deleteCacheKeys([PUBLIC_PACKAGES_CACHE_KEY]);
}

export async function invalidatePublicBlogPosts(slugs: Array<string | undefined> = []): Promise<void> {
    const keys = [PUBLIC_BLOG_POSTS_CACHE_KEY];
    for (const slug of new Set(slugs.filter((value): value is string => Boolean(value)))) {
        keys.push(`public-content:blog-post:${encodeURIComponent(slug)}:v1`);
    }
    await deleteCacheKeys(keys);
}
