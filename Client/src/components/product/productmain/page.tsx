'use client';
import { useState, useRef, useEffect } from 'react';
import classNames from 'classnames/bind';
import styles from './ProductMain.module.scss';
import FacebookComments from '~/components/facebookcomments/page';

const cx = classNames.bind(styles);

interface ProductMainProps {
    product: {
        Name: string;
        FullDescription?: string;
    };
}
const API_BASE = process.env.NEXT_PUBLIC_API_URL;

function ProductMain({ product }: ProductMainProps) {
    const collapsedHeight = 360; // Chiều cao thu gọn (phải khớp với CSS)
    const [contentTooShort, setContentTooShort] = useState(false);
    const contentRef = useRef<HTMLDivElement | null>(null);
    const [isExpanded, setIsExpanded] = useState(false);
    const [currentUrl, setCurrentUrl] = useState('');

    useEffect(() => {
        if (window.location.hostname === 'localhost') {
            setCurrentUrl('https://vnexpress.net/test-facebook-comment');
        } else {
            setCurrentUrl(window.location.href);
        }
    }, []);

    const toggleExpand = () => {
        setIsExpanded((prev) => !prev);
    };

    // Fix đường dẫn ảnh trong nội dung HTML (nếu là đường dẫn tương đối)
    const formatHtmlContent = (html: string) => {
        if (!html) return '';
        return html.replace(/<img([^>]+)src="(?!\s*http)([^"]+)"/g, `<img$1src="${API_BASE}$2"`);
    };

    const formattedDescription = product.FullDescription ? formatHtmlContent(product.FullDescription) : '';

    useEffect(() => {
        if (contentRef.current) {
            setContentTooShort(contentRef.current.scrollHeight <= collapsedHeight);
        }
    }, [product.FullDescription]);

    if (!product) return null;

    return (
        <>
            <div className={cx('product-main-container')}>
                <div className={cx('title')}>CHI TIẾT SẢN PHẨM</div>

                <h2 className={cx('product-name')}>{product.Name}</h2>

                <div ref={contentRef} className={cx('content', { collapsed: !isExpanded })}>
                    {formattedDescription ? <div className={cx('html-content')} dangerouslySetInnerHTML={{ __html: formattedDescription }} /> : <p>Thông tin chi tiết về sản phẩm {product.Name} đang được cập nhật...</p>}
                </div>

                <div className={cx('toggle-button-wrapper')}>
                    {!contentTooShort && (
                        <button onClick={toggleExpand} className={cx('toggle-button')}>
                            {isExpanded ? 'THU GỌN NỘI DUNG' : 'XEM THÊM NỘI DUNG'}
                        </button>
                    )}
                </div>
            </div>
        </>
    );
}

export default ProductMain;
