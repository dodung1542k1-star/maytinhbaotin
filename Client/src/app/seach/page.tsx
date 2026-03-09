'use client';
import Image from 'next/image';
import Link from 'next/link';
import classNames from 'classnames/bind';
import styles from './seach.module.scss';
import baneright from '~/assets/img/ảnh-1.jpg';
import banelfet from '~/assets/img/ảnh.jpg';
import FilterModal from '~/components/cateproduct/FilterModal/FilterModal';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useCart } from '~/components/contexts/CartContext';
import Toast from '~/utils/Toast/Toast';

const cx = classNames.bind(styles);

// 1. CẬP NHẬT TYPE: Khớp hoàn toàn với JSON chữ thường từ Backend
type Product = {
    id: number;
    name: string;
    price: number;
    image: string;
    oldPrice?: number;
    slug: string;
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

function Seach() {
    const { addToCart } = useCart();
    const [isOpen, setIsOpen] = useState(false);
    const [products, setProducts] = useState<Product[]>([]);
    const [showToast, setShowToast] = useState(false);
    const [loading, setLoading] = useState(false);

    const searchParams = useSearchParams();
    const keyword = searchParams.get('q');

    const handleApplyFilter = (min: number, max: number) => {
        setIsOpen(false);
    };

    useEffect(() => {
        if (!keyword) return;

        setLoading(true);
        // 2. SỬA ENDPOINT: Bỏ /product để khớp với route /api/search đã test
        fetch(`${API_BASE}/api/search?q=${encodeURIComponent(keyword)}`)
            .then((res) => {
                if (!res.ok) throw new Error('Network response was not ok');
                return res.json();
            })
            .then((data) => {
                if (data.success) {
                    setProducts(data.data);
                } else {
                    setProducts([]);
                }
            })
            .catch((err) => {
                console.error('Lỗi Fetch:', err);
                setProducts([]);
            })
            .finally(() => setLoading(false));
    }, [keyword]);

    return (
        <div className={cx('wrapper')}>
            <div className={cx('container')}>
                <div className={cx('banner')}>
                    <Image src={banelfet} alt="Banner left" priority />
                    <Image src={baneright} alt="Banner right" priority />
                </div>

                <div className={cx('filter-container')}>
                    <div className={cx('product-monny')}>
                        <button className={cx('btn-filter', { active: isOpen })} onClick={() => setIsOpen(!isOpen)}>
                            <span className={cx('filter-icon')}>≡</span> Bộ Lọc
                        </button>
                    </div>
                    {isOpen && (
                        <FilterModal
                            onClose={() => setIsOpen(false)}
                            onApply={handleApplyFilter}
                            initialMin={0} // Thêm dòng này
                            initialMax={10000} // Thêm dòng này (ví dụ 100 triệu)
                        />
                    )}
                </div>

                <div className={cx('result')}>
                    <h2 className={cx('search-title')}>
                        Kết quả tìm kiếm: <span>{keyword}</span>
                    </h2>

                    {loading ? (
                        <p className={cx('loading')}>Đang tải sản phẩm...</p>
                    ) : (
                        <div className={cx('product-grid')}>
                            {products.map((item) => {
                                // 3. SỬA TRUY CẬP KEY: Dùng item.id, item.image, item.name (chữ thường)
                                const fullImgUrl = item.image || 'https://via.placeholder.com/200x200?text=No+Image';

                                return (
                                    <div key={item.id} className={cx('product-card')}>
                                        <Link href={`/${item.slug}`} className={cx('product-link')}>
                                            <div className={cx('product-image')}>
                                                <img
                                                    src={fullImgUrl}
                                                    alt={item.name}
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).src = 'https://via.placeholder.com/200x200?text=No+Image';
                                                    }}
                                                />
                                            </div>

                                            <div className={cx('product-name')}>{item.name}</div>
                                            <div className={cx('rating')}>★★★★☆</div>

                                            <div className={cx('price-group')}>
                                                <span className={cx('current-price')}>{item.price?.toLocaleString()}đ</span>
                                                {item.oldPrice && item.oldPrice > 0 && <span className={cx('old-price')}>{item.oldPrice.toLocaleString()}đ</span>}
                                            </div>
                                        </Link>

                                        <div className={cx('footer-action')}>
                                            <div className={cx('stock')}>✓ Còn hàng</div>
                                            <button
                                                className={cx('cart-btn')}
                                                onClick={async (e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    await addToCart({
                                                        id: item.id,
                                                        name: item.name,
                                                        price: item.price,
                                                        image: item.image,
                                                        quantity: 1,
                                                    });
                                                    setShowToast(true);
                                                }}
                                            >
                                                🛒
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {!loading && products.length === 0 && <p className={cx('no-result')}>Không tìm thấy sản phẩm cho từ khóa "{keyword}".</p>}
                </div>
            </div>

            <Toast message="Đã thêm sản phẩm vào giỏ hàng" visible={showToast} onClose={() => setShowToast(false)} />
        </div>
    );
}

export default Seach;
