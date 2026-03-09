'use client';
import FacebookComments from '~/components/facebookcomments/page';
import styles from './postdetail.module.scss';
import classNames from 'classnames/bind';
import { useEffect, useState } from 'react';

const cx = classNames.bind(styles);

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

export default function PostDetailComponent({ post }: { post: any }) {
    const [currentUrl, setCurrentUrl] = useState('');
    if (!post) return null;

    let formattedContent = post.content || post.Content || '';

    // Fix link ảnh trong nội dung
    formattedContent = formattedContent.replace(/src="\/images\//g, `src="${API_BASE}/images/`);

    useEffect(() => {
        if (window.location.hostname === 'localhost') {
            setCurrentUrl('https://vnexpress.net/test-facebook-comment');
        } else {
            setCurrentUrl(window.location.href);
        }
    }, []);
    const publishDate = post.createdOn ? new Date(post.createdOn).toISOString() : '';
    const postId = post.id || post.Id;
    return (
        <article className={cx('wrapper')} itemScope itemType="https://schema.org/BlogPosting">
            <div className={cx('container')}>
                {/* 2. Tiêu đề chính (H1) - Cực kỳ quan trọng cho SEO */}
                <h1 className={cx('title')} itemProp="headline">
                    {post.title || post.Title}
                </h1>

                {/* 3. Thông tin ngày tháng và tác giả */}
                <div className={cx('topMeta')}>
                    <meta itemProp="dateModified" content={publishDate} />
                    <span itemProp="author" itemScope itemType="https://schema.org/Person">
                        <meta itemProp="name" content="Bảo Tín Computer" />
                    </span>
                </div>

                {/* 4. Sapo (Mô tả ngắn) - Chứa từ khóa chính */}
                {post.shortDescription && (
                    <div className={cx('sapo')} itemProp="description">
                        {post.shortDescription}
                    </div>
                )}
                {/* 6. Nội dung chính - Dùng đúng thuộc tính articleBody */}
                <div className={cx('bodyContent')} itemProp="articleBody" dangerouslySetInnerHTML={{ __html: formattedContent }} />

                <footer className={cx('footerMeta')}>
                    <p>
                        Bản quyền thuộc về: <strong>Bảo Tín Computer</strong>
                    </p>
                    <nav className={cx('breadcrumb')}>
                        <span itemProp="articleSection">{post.category?.name || 'Tin tức'}</span>
                        <time dateTime={publishDate} itemProp="datePublished">
                            📅 {post.createdOn ? new Date(post.createdOn).toLocaleDateString('vi-VN') : ''}
                        </time>
                    </nav>
                </footer>
                <div className={cx('facebook-comments-wrapper')}>
                    {currentUrl && (
                        <FacebookComments
                            url={currentUrl}
                            postId={postId} // THÊM DÒNG NÀY
                        />
                    )}
                </div>
            </div>
        </article>
    );
}
