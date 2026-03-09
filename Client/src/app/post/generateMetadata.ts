import { Metadata } from 'next';
import { getPostsByCategory } from '~/lib/post.api';

type Props = {
    params: { slug: string } | Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const data = await getPostsByCategory(slug);

    // Lấy category linh hoạt theo cả 2 trường hợp cấu trúc API
    const category = data?.category || data?.data?.category;

    if (!category) {
        return { title: 'Tin tức' };
    }
    return {
        title: category.MetaTitle || category.Name,
        description: category.MetaDescription || category.Description,
    };
}