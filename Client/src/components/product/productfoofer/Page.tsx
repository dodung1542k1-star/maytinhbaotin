'use client';
import React, { useState, useEffect } from 'react';
import classNames from 'classnames/bind';
import Link from 'next/link'; // 1. Thêm import Link
import styles from './ProductBottom.module.scss';

const cx = classNames.bind(styles);

const ITEMS_PER_VIEW = 5;
const AUTO_TIME = 4000;
const API_BASE = process.env.NEXT_PUBLIC_API_URL;

export default function ProductBottom({ product }: { product: any }) {
    const [activeTab, setActiveTab] = useState('similar');
    const [index, setIndex] = useState(0);
    const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchProducts = async () => {
            const catId = product?.CategoryId;
            if (!catId) return;

            try {
                setLoading(true);
                // Thêm v=${Date.now()} để chống cache như đã thảo luận ở trên
                const res = await fetch(`${API_BASE}/api/product?categoryId=${catId}&v=${Date.now()}`);
                const json = await res.json();

                if (json.success) {
                    const filtered = json.data.filter((item: any) => item.Id !== product.Id);
                    setRelatedProducts(filtered);
                }
            } catch (error) {
                console.error('Lỗi fetch sản phẩm liên quan:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [product, activeTab]);

    const total = relatedProducts.length;
    const maxIndex = Math.max(0, total - ITEMS_PER_VIEW);

    const next = () => setIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    const prev = () => setIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));

    useEffect(() => {
        if (total <= ITEMS_PER_VIEW) return;
        const timer = setInterval(next, AUTO_TIME);
        return () => clearInterval(timer);
    }, [index, total]);

    useEffect(() => {
        setIndex(0);
    }, [activeTab]);

    if (loading) return <div className={cx('loading')}>Đang tải sản phẩm...</div>;
    if (relatedProducts.length === 0) return null;

    return (
        <div className={cx('bottom-content')}>
            <div className={cx('tabs-header')}>
                <button className={cx({ active: activeTab === 'similar' })} onClick={() => setActiveTab('similar')}>
                    SẢN PHẨM TƯƠNG TỰ
                </button>
            </div>

            <div className={cx('slider-wrapper')}>
                {total > ITEMS_PER_VIEW && (
                    <button className={cx('nav-btn', 'prev')} onClick={prev}>❮</button>
                )}

                <div className={cx('slider-container')}>
                    <div
                        className={cx('product-list')}
                        style={{
                            transform: `translateX(-${index * (100 / ITEMS_PER_VIEW)}%)`,
                            transition: 'transform 0.5s ease-in-out',
                        }}
                    >
                        {relatedProducts.map((item) => (
                            <div key={item.Id} className={cx('product-item')}>
                                <div className={cx('product-card')}>
                                    {/* 2. Bao bọc ảnh bằng Link */}
                                    <Link href={`/${item.ProductSlug}`} className={cx('img-link')}>
                                        <div className={cx('img-wrap')}>
                                            <img src={item.ImageUrl} alt={item.Name} />
                                        </div>
                                    </Link>

                                    <div className={cx('info-wrap')}>
                                        <div className={cx('rating')}>
                                            ★★★★★ <span>(5)</span>
                                        </div>

                                        {/* 3. Bao bọc tên bằng Link */}
                                        <Link href={`/${item.ProductSlug}`}>
                                            <h3 className={cx('name')}>{item.Name}</h3>
                                        </Link>

                                        <p className={cx('specs')}></p>
                                        <div className={cx('price-row')}>
                                            <span className={cx('current-price')}>
                                                {item.Price?.toLocaleString()}₫
                                            </span>
                                        </div>
                                        <div className={cx('action-row')}>
                                            <span className={cx('status')}>✓ Còn hàng</span>
                                            <button className={cx('cart-btn')}>🛒</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {total > ITEMS_PER_VIEW && (
                    <button className={cx('nav-btn', 'next')} onClick={next}>❯</button>
                )}
            </div>
        </div>
    );
}