'use client';
import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image'; // Dùng Image của Next.js
import classNames from 'classnames/bind';
import styles from './Main.module.scss';
import { useCart } from '../../contexts/CartContext';
import Toast from '~/utils/Toast/Toast';

const cx = classNames.bind(styles);
const AUTO_TIME = 4000;
const API_BASE = process.env.NEXT_PUBLIC_API_URL;

const CategorySlider = ({ category }: { category: any }) => {
    const products = category.products || [];
    const total = products.length;
    
    const [index, setIndex] = useState(0);
    const [showToast, setShowToast] = useState(false);
    const [itemsPerView, setItemsPerView] = useState(5); // Mặc định 5 cho PC

    // --- SỬA LỖI MOBILE: Tự động tính số lượng item hiển thị ---
    useEffect(() => {
        const updateItemsView = () => {
            if (window.innerWidth < 768) setItemsPerView(2); // Mobile hiện 2 sản phẩm
            else if (window.innerWidth < 1024) setItemsPerView(3); // Tablet hiện 3
            else setItemsPerView(5); // PC hiện 5
        };
        updateItemsView();
        window.addEventListener('resize', updateItemsView);
        return () => window.removeEventListener('resize', updateItemsView);
    }, []);

    const next = () => setIndex((i) => (total > 0 ? (i + 1) % total : 0));
    const prev = () => setIndex((i) => (total > 0 ? (i - 1 + total) % total : 0));

    useEffect(() => {
        if (total <= itemsPerView) return;
        const timer = setInterval(next, AUTO_TIME);
        return () => clearInterval(timer);
    }, [total, itemsPerView]);

    const displayProducts = useMemo(() => {
        return total > itemsPerView ? products.concat(products.slice(0, itemsPerView)) : products;
    }, [products, total, itemsPerView]);

    const { addToCart } = useCart();

    return (
        <section className={cx('block')}>
            <div className={cx('block-header')}>
                <div className={cx('header-left-group')}>
                    <ul className={cx('tabs')}>
                        <div className={cx('ava')}></div>
                        <li className={cx('active')}>{category.Name?.toUpperCase() || 'DANH MỤC'}</li>
                    </ul>
                </div>
                <Link className={cx('view-all')} href={`/${category.Slug || ''}`}>
                    XEM TẤT CẢ »
                </Link>
            </div>

            <div className={cx('slider-wrapper')}>
                <div
                    className={cx('slider-track')}
                    style={{
                        transform: `translateX(-${index * (100 / itemsPerView)}%)`,
                        transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                >
                    {displayProducts.map((p: any, i: number) => {
                        const imgPath = p.imageUrl ? `${API_BASE}${p.imageUrl}` : '/images/default-image.png';
                        const currentPrice = p.price ?? p.Price ?? 0;
                        const oldPrice = p.oldPrice ?? p.OldPrice ?? 0;
                        const productLink = `/${p.Slug || p.slug}`;

                        return (
                            <article 
                                className={cx('product')} 
                                key={`${p.id || p.Id}-${i}`}
                                style={{ flex: `0 0 ${100 / itemsPerView}%` }} // ÉP CỨNG ĐỘ RỘNG
                            >
                                <Link href={productLink} className={cx('card-link')}>
                                    <div className={cx('card-content')}>
                                        <div className={cx('image-container')}>
                                            <img
                                                src={imgPath}
                                                alt={p.name || p.Name}
                                                className={cx('product-img')}
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src = '/images/default-image.png';
                                                }}
                                            />
                                        </div>
                                        <p className={cx('name')}>{p.name || p.Name}</p>
                                        <div className={cx('rating')}>★★★★★</div>
                                        <div className={cx('price-info')}>
                                            <div className={cx('price-block')}>
                                                {currentPrice > 0 ? (
                                                    <>
                                                        <span className={cx('current-price')}>{currentPrice.toLocaleString()}đ</span>
                                                        {oldPrice > 0 && <span className={cx('old-price')}>{oldPrice.toLocaleString()}đ</span>}
                                                    </>
                                                ) : (
                                                    <span className={cx('current-price', 'contact-price')}>Liên hệ</span>
                                                )}
                                            </div>
                                        </div>

                                        <div className={cx('footer-action')}>
                                            <span className={cx('status')}>Còn hàng</span>
                                            <button
                                                className={cx('add-to-cart')}
                                                onClick={async (e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    await addToCart({
                                                        id: p.Id || p.id,
                                                        name: p.Name || p.name,
                                                        price: currentPrice,
                                                        image: imgPath,
                                                        quantity: 1,
                                                    });
                                                    setShowToast(true);
                                                }}
                                            >
                                                <div className={cx('cart-icon')}>🛒</div>
                                            </button>
                                        </div>
                                    </div>
                                </Link>
                            </article>
                        );
                    })}
                </div>

                {total > itemsPerView && (
                    <div className={cx('nav-buttons')}>
                        <button className={cx('nav', 'prev')} onClick={prev}>‹</button>
                        <button className={cx('nav', 'next')} onClick={next}>›</button>
                    </div>
                )}
            </div>
            <Toast message="Đã thêm sản phẩm vào giỏ hàng" visible={showToast} onClose={() => setShowToast(false)} />
        </section>
    );
};

export default CategorySlider;