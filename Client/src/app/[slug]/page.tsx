import { Metadata } from 'next';
import { notFound } from 'next/navigation';

// Import APIs
import { resolveSlug, getProductDetail } from '~/lib/resolve.api';
import { getPostsByCategory, getPostDetail, getTopicDetail } from '~/lib/post.api';

// Import Components
import ProductPage from '~/components/product/page';
import CateProduct from '~/components/cateproduct/page';
import CatePost from '~/components/post/catepost/page';
import PostDetail from '~/components/post/postdetail/page';
import PostFooter from '~/app/postfooter/page';

type Props = {
    params: Promise<{ slug: string }>;
};
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    try {
        const resolved = await resolveSlug(slug);
        if (resolved && resolved.data) {
            return {
                title: resolved.data.MetaTitle || resolved.data.Name,
                description: resolved.data.MetaDescription || resolved.data.ShortDescription || resolved.data.Description,
            };
        }
    } catch (e) {}

    const topic = await getTopicDetail(slug).catch(() => null);
    if (topic) return { title: topic.MetaTitle || topic.Title, description: topic.MetaDescription };

    const post = await getPostDetail(slug).catch(() => null);
    if (post) return { title: post.MetaTitle || post.Title, description: post.MetaDescription };

    const postCategory = await getPostsByCategory(slug).catch(() => null);
    if (postCategory?.category) return { title: postCategory.category.MetaTitle || postCategory.category.Name };

    return { title: 'Trang không tìm thấy' };
}

// --- Hàm Page chính ---
export default async function DynamicPage({ params }: Props) {
    const { slug } = await params;

    // 1. Kiểm tra Sản phẩm & Danh mục sản phẩm (Resolve Slug)
    try {
        const resolved = await resolveSlug(slug);
        if (resolved?.data) {
            if (resolved.type === 'product') {
                const detail = await getProductDetail(slug).catch(() => null);
                return <ProductPage product={detail || resolved.data} />;
            }
            if (resolved.type === 'category') {
                return <CateProduct categoryData={resolved.data} slug={slug} />;
            }
        }
    } catch (error) {
        console.error('Resolve error:', error);
    }

    // 2. Kiểm tra TRANG TĨNH (Topic/Chính sách)
    const topicDetail = await getTopicDetail(slug).catch(() => null);
    if (topicDetail) {
        return <PostFooter data={topicDetail} />;
    }

    // 3. Kiểm tra BÀI VIẾT CHI TIẾT
    const postDetail = await getPostDetail(slug).catch(() => null);
    if (postDetail) {
        return <PostDetail post={postDetail} />;
    }

    // 4. Kiểm tra DANH MỤC BÀI VIẾT
    const postCategory = await getPostsByCategory(slug).catch(() => null);
    if (postCategory && postCategory.category) {
        return <CatePost posts={postCategory.posts || []} category={postCategory.category} slug={slug} />;
    }

    // Không khớp bất kỳ loại nào
    notFound();
}
