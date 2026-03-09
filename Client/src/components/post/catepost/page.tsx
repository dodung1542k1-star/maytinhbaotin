'use client';
import Image from 'next/image';
import Link from 'next/link';
import styles from './catepost.module.scss';
import classNames from 'classnames/bind';
import { useState } from 'react';

const cx = classNames.bind(styles);
const API_BASE = process.env.NEXT_PUBLIC_API_URL;

function CatePost({ posts = [], category }: any) {
    // 1. Khởi tạo số lượng hiển thị ban đầu là 9
    const [visible, setVisible] = useState(9);

    const formatImageUrl = (url: string) => {
        if (!url) return '/no-image.png';
        return url.startsWith('http') ? url : `${API_BASE}${url}`;
    };

    // 2. Cắt danh sách bài viết: chỉ lấy từ bài 0 đến bài thứ 'visible'
    const visiblePosts = posts.slice(0, visible);

    // 3. Hàm xử lý khi bấm "Xem thêm"
    const handleLoadMore = () => {
        setVisible((prev) => prev + 9); // Cộng thêm đúng 9 bài mỗi lần bấm
    };

    return (
        <section className={cx('wrapper')}>
            <div className={cx('container')}>
                {/* SEO: H1 cho tiêu đề danh mục */}
                <h1 className={cx('pageTitle')}>
                    {category?.name || category?.Name || 'Tin tức'}
                </h1>

                <div className={cx('newsGrid')}>
                    {visiblePosts.length > 0 ? (
                        visiblePosts.map((post: any) => (
                            <Link
                                href={`/${post.slug}`}
                                key={post.id}
                                className={cx('newsItemLink')}
                                title={post.title}
                            >
                                {/* SEO: Thẻ article giúp Google hiểu đây là một thực thể bài viết độc lập */}
                                <article className={cx('newsItem')}>
                                    <div className={cx('thumb')}>
                                        <Image 
                                            src={formatImageUrl(post.imageUrl)} 
                                            alt={post.title} 
                                            fill 
                                            className={cx('img')} 
                                            unoptimized
                                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                        />
                                    </div>
                                    {/* SEO: H2 cho tiêu đề bài viết con */}
                                    <h2 className={cx('newsTitle')}>{post.title}</h2>
                                    
                                    <div className={cx('meta')}>
                                        {/* SEO: Thẻ time với thuộc tính dateTime để bot dễ đọc */}
                                        <time dateTime={post.createdOn}>
                                            {post.createdOn ? new Date(post.createdOn).toLocaleDateString('vi-VN') : ''}
                                        </time>
                                        <span className={cx('views')}>👁 {post.viewCount || 0}</span>
                                    </div>
                                </article>
                            </Link>
                        ))
                    ) : (
                        <p className={cx('empty')}>Không có bài viết nào.</p>
                    )}
                </div>

                {/* 4. Chỉ hiện nút khi tổng số bài lớn hơn số lượng đang hiển thị */}
                {posts.length > visible && (
                    <div className={cx('loadMore')}>
                        <button 
                            onClick={handleLoadMore}
                            aria-label="Xem thêm 9 bài viết tiếp theo"
                        >
                            Xem thêm
                        </button>
                    </div>
                )}
            </div>
        </section>
    );
}

export default CatePost;