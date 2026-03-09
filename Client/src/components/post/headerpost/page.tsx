'use client';
import styles from './headerpost.module.scss';
import classNames from 'classnames/bind';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import anh from '../../../assets/img/0002712_slider-1.webp';

const cx = classNames.bind(styles);

interface Post {
    id: number;
    title: string;
    slug: string;
    createdOn: string;
    imageUrl: string | null;
}
const API_BASE = process.env.NEXT_PUBLIC_API_URL;

function PostHeader() {
    const [posts, setPosts] = useState<Post[]>([]);

    useEffect(() => {
        fetch(`${API_BASE}/api/posts/latest?limit=4`)
            .then((res) => res.json())
            .then((data) => {
                if (data?.success && Array.isArray(data.data)) {
                    setPosts(data.data);
                } else {
                    setPosts([]);
                }
            })
            .catch(() => setPosts([]));
    }, []);

    if (posts.length === 0) return null;

    const mainPost = posts[0];
    const subPosts = posts.slice(1, 4);

    const formatImage = (url?: string | null) => (url ? `${API_BASE}${url}` : '/images/default.jpg');

    return (
        <div className={cx('headerPost')}>
            {/* LEFT */}
            <div className={cx('left')}>
                {/* ===== TIN TO ===== */}
                <Link href={`/${mainPost.slug}`} className={cx('mainPost')}>
                    <img src={formatImage(mainPost.imageUrl)} alt={mainPost.title} />
                    <div className={cx('overlay')}>
                        <span className={cx('badge')}>TIN MỚI NHẤT</span>
                        <h2>{mainPost.title}</h2>
                    </div>
                </Link>

                {/* ===== 3 TIN NHỎ ===== */}
                <div className={cx('subPosts')}>
                    {subPosts.map((post) => (
                        <Link href={`/${post.slug}`} key={post.id} className={cx('subPostItem')}>
                            <img src={formatImage(post.imageUrl)} alt={post.title} />
                            <div>
                                <h4>{post.title}</h4>
                                <span>{new Date(post.createdOn).toLocaleDateString('vi-VN')}</span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* RIGHT (GIỮ NGUYÊN GIAO DIỆN CŨ) */}
            <div className={cx('right')}>
                <h3 className={cx('title')}>Góc Thanh lý</h3>
                <div className={cx('postItem')}>
                    <Image src={anh} alt="" />
                    <div className={cx('info')}>
                        <h4>Nhận ngay bộ quà tặng độc quyền Mercedes AMG MSI</h4>
                        <span>18-10-2025 · 310 lượt xem</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default PostHeader;
