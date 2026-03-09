import { resolveSlug } from '~/lib/resolve.api';
import { Metadata } from 'next';

export async function generateMetadata({ params }: any): Promise<Metadata> {
    const resolved = await resolveSlug(params.slug);
    if (!resolved?.success) return { title: 'Không tìm thấy' };

    if (resolved.type === 'product') {
        return {
            title: resolved.data.Name,
            description: resolved.data.ShortDescription,
        };
    }

    if (resolved.type === 'category') {
        return {
            title: resolved.data.Name,
            description: resolved.data.Description,
        };
    }

    return { title: 'Shop' };
}

