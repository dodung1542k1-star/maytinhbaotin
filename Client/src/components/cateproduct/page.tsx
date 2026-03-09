'use client';
import Image from 'next/image';
import Link from 'next/link';
import classNames from 'classnames/bind';
import styles from './cateproduct.module.scss';
import baneright from '~/assets/img/ảnh-1.jpg';
import banelfet from '~/assets/img/ảnh.jpg';
import FilterModal from './FilterModal/FilterModal';
import { useEffect, useState } from 'react';
import { useCart } from '../contexts/CartContext';
import Toast from '~/utils/Toast/Toast';

const cx = classNames.bind(styles);
const API_BASE = process.env.NEXT_PUBLIC_API_URL;

function CateProduct({ categoryData, slug }: { categoryData: any; slug: string }) {
    const { addToCart } = useCart();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showToast, setShowToast] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [isOpen, setIsOpen] = useState(false);

    const pageSize = 40;
    const adminMin = categoryData?.PriceFrom ?? 0;
    const adminMax = categoryData?.PriceTo ?? 100000000;

    // QUAN TRỌNG: Khởi tạo là null để không lọc ngay khi load trang
    const [priceRange, setPriceRange] = useState<{ min: number | null; max: number | null }>({
        min: null,
        max: null,
    });

    // Reset bộ lọc khi đổi danh mục (slug thay đổi)
    useEffect(() => {
        setPriceRange({ min: null, max: null });
        setCurrentPage(1);
    }, [slug]);

    useEffect(() => {
        if (!slug || slug === 'undefined') return;

        const fetchProducts = async () => {
            setLoading(true);
            try {
                // Xây dựng URL động
                let apiUrl = `${API_BASE}/api/products/category/s/${slug}?page=${currentPage}&pageSize=${pageSize}`;

                // Chỉ thêm params nếu người dùng đã chủ động chọn lọc (khác null)
                if (priceRange.min !== null && priceRange.max !== null) {
                    apiUrl += `&minPrice=${priceRange.min}&maxPrice=${priceRange.max}`;
                }

                const response = await fetch(apiUrl);
                const res = await response.json();

                if (res.success) {
                    setProducts(res.data || []);
                    setTotalPages(res.pagination?.totalPages || 1);
                }
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } catch (err) {
                console.error('Lỗi fetch sản phẩm:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [slug, currentPage, priceRange]);

    const handleApplyFilter = (min: number, max: number) => {
        setPriceRange({ min, max });
        setCurrentPage(1);
    };

    const handleClearFilter = () => {
        setPriceRange({ min: null, max: null });
        setCurrentPage(1);
    };

    return (
        <div className={cx('wrapper')}>
            <div className={cx('container')}>
                <div className={cx('banner')}>
                    <Image src={banelfet} alt="Banner left" priority />
                    <Image src={baneright} alt="Banner right" priority />
                </div>

                <div className={cx('filter-breadcrumb')}>
                    <h5>Trang chủ / {categoryData?.Name || 'Danh mục'}</h5>
                </div>

                <div className={cx('filter-container')}>
                    <div className={cx('product-monny')}>
                        <button className={cx('btn-filter', { active: isOpen || priceRange.min !== null })} onClick={() => setIsOpen(!isOpen)}>
                            <span className={cx('filter-icon')}>≡</span>
                            {priceRange.min !== null ? 'Đang áp dụng lọc' : 'Bộ Lọc'}
                        </button>
                        {priceRange.min !== null && (
                            <button className={cx('btn-clear-quick')} onClick={handleClearFilter}>
                                Xóa lọc
                            </button>
                        )}
                    </div>

                    {isOpen && <FilterModal configMin={adminMin} configMax={adminMax} initialMin={priceRange.min} initialMax={priceRange.max} onClose={() => setIsOpen(false)} onApply={handleApplyFilter} />}
                </div>

                <div className={cx('product-grid', { 'is-loading': loading })}>
                    {loading ? (
                        <div className={cx('loading-overlay')}>Đang tải sản phẩm...</div>
                    ) : products.length > 0 ? (
                        products.map((p: any, index: number) => (
                            <div key={`${p.Id}-${index}`} className={cx('product-card')}>
                                <Link href={`/${p.Slug}`} className={cx('product-link')}>
                                    <div className={cx('image-box')}>
                                        <img
                                            src={p.ImageUrl?.startsWith('http') ? p.ImageUrl : `${API_BASE}/${p.ImageUrl}`}
                                            alt={p.Name}
                                            onError={(e) => {
                                                (e.target as HTMLImageElement).src = 'https://via.placeholder.com/200x200?text=No+Image';
                                            }}
                                        />
                                    </div>
                                    <p className={cx('name')}>{p.Name}</p>
                                    <div className={cx('rating')}>★★★★★</div>
                                    <div className={cx('price-info')}>
                                        <span className={cx('current-price')}>{p.Price > 0 ? `${p.Price.toLocaleString()}đ` : 'Liên hệ'}</span>
                                        {p.OldPrice > 0 && <span className={cx('old-price')}>{p.OldPrice.toLocaleString()}đ</span>}
                                    </div>
                                </Link>
                                <div className={cx('footer-action')}>
                                    <span className={cx('status')}>Còn hàng</span>
                                    <button
                                        className={cx('add-to-cart')}
                                        onClick={async (e) => {
                                            e.preventDefault();
                                            await addToCart({ id: p.Id, name: p.Name, price: p.Price, image: p.ImageUrl, quantity: 1 });
                                            setShowToast(true);
                                        }}
                                    >
                                        <div className={cx('cart-icon')}>🛒</div>
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className={cx('no-product-container')}>
                            <h5 className={cx('no-product')}>Hiện Tại Không Có Sản Phẩm Nào </h5>
                        </div>
                    )}
                </div>

                {totalPages > 1 && (
                    <div className={cx('pagination')}>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                            <button key={page} className={cx('page-btn', { active: currentPage === page })} onClick={() => setCurrentPage(page)}>
                                {page}
                            </button>
                        ))}
                    </div>
                )}
            </div>
            <Toast message="Đã thêm sản phẩm vào giỏ hàng" visible={showToast} onClose={() => setShowToast(false)} />
        </div>
    );
}

export default CateProduct;
