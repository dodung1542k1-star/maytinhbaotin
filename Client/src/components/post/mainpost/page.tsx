'use client';
import styles from './mainpost.module.scss';
import Image from 'next/image';
import classNames from 'classnames/bind';
import { useEffect, useState } from 'react';
import Link from 'next/link';

const cx = classNames.bind(styles);

interface Post {
    id: number;
    title: string;
    shortDescription: string;
    slug: string;
    createdOn: string;
    imageUrl: string;
}

interface Category {
    id: number;
    name: string;
    slug: string;
    posts: Post[];
}
const API_BASE = process.env.NEXT_PUBLIC_API_URL;

function Mainpost() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(`${API_BASE}/api/all-categories-posts`);
                const result = await response.json();
                if (result.success) setCategories(result.data);
            } catch (error) {
                console.error('Lỗi fetch:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const formatImageUrl = (url: string) => {
        if (!url) return '/images/default.jpg';
        return url.startsWith('http') ? url : `${API_BASE}${url}`;
    };

    if (loading) return <div className={cx('loading')}>Đang tải tin tức...</div>;

    return (
        <section className={cx('container')}>
            {categories.map((cat) => {
                if (!cat.posts || cat.posts.length === 0) return null;

                const firstPost = cat.posts[0];
                const otherPosts = cat.posts.slice(1, 5);

                return (
                    <article key={cat.id} className={cx('waper')}>
                        {/* Title danh mục dùng H2 */}
                        <h2 className={cx('title')}>
                            <Link href={`/${cat.slug}`} title={cat.name}>
                                {cat.name}
                            </Link>
                        </h2>
                        <div className={cx('headerPost')}>
                            {/* TIN CHÍNH */}
                            <div className={cx('mainPost')}>
                                <Link href={`/${firstPost.slug}`} title={firstPost.title}>
                                    <div className={cx('imageContainer')}>
                                        <Image src={formatImageUrl(firstPost.imageUrl)} alt={firstPost.title} fill className={cx('img')} unoptimized />
                                    </div>
                                    <div className={cx('overlay')}>
                                        {/* Tiêu đề bài viết chính dùng H3 */}
                                        <h3>{firstPost.title}</h3>
                                        <p>{firstPost.shortDescription}</p>
                                    </div>
                                </Link>
                            </div>

                            {/* TIN PHỤ */}
                            <div className={cx('subPosts')}>
                                {otherPosts.map((post) => (
                                    <Link href={`/${post.slug}`} key={post.id} className={cx('subPostItem')} title={post.title}>
                                        <div className={cx('subImg')}>
                                            <Image src={formatImageUrl(post.imageUrl)} alt={post.title} width={150} height={100} style={{ objectFit: 'cover' }} unoptimized />
                                        </div>
                                        <div className={cx('info')}>
                                            {/* Tiêu đề tin phụ dùng H4 */}
                                            <h4 className={cx('titlee')}>{post.title}</h4>
                                            <time dateTime={post.createdOn}>{new Date(post.createdOn).toLocaleDateString('vi-VN')}</time>
                                        </div>
                                    </Link>
                                ))}

                                <Link href={`/${cat.slug}`} className={cx('btnMore')} title={`Xem thêm ${cat.name}`}>
                                    Xem thêm
                                </Link>
                            </div>
                        </div>
                    </article>
                );
            })}
        </section>
    );
}

export default Mainpost;
