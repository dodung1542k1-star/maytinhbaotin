'use client';
import Image from 'next/image';
import React, { useState, useEffect, useCallback } from 'react';
import classNames from 'classnames/bind';
import styles from './Sider.module.scss';

import slide1 from '~/assets/img/0002712_slider-1.webp';
import slide2 from '~/assets/img/0002713_slider-2.webp';
import slide3 from '~/assets/img/0002714_slider-3.webp';
import slide4 from '~/assets/img/right-1.jpg';
import slide5 from '~/assets/img/right-2.jpg';
import slide6 from '~/assets/img/right-3.jpg';
import slide7 from '~/assets/img/under-1.jpg';
import slide8 from '~/assets/img/under-2.jpg';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import Link from 'next/link';

const mainSlides = [slide1, slide2, slide3];
const cx = classNames.bind(styles);
const API_BASE = process.env.NEXT_PUBLIC_API_URL;
const AUTO_SLIDE_INTERVAL = 4000;

// ===== HELPER: Tự động tạo slug nếu database bị thiếu =====
const createSlug = (str: string) => {
    if (!str) return 'category';
    return str
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[đĐ]/g, 'd')
        .replace(/([^0-9a-z-\s])/g, '')
        .replace(/(\s+)/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '');
};

// ===== TYPE =====
interface Category {
    id: number | string;
    name: string;
    slug: string;
    children?: Category[];
}

// ===== RECURSIVE SUB MENU ITEM =====
const RecursiveMenuItem = ({ item }: { item: Category }) => {
    const hasChildren = item.children && item.children.length > 0;
    const finalSlug = item.slug || createSlug(item.name);

    return (
        <li className={cx('submenu-item')}>
            <Link href={`/${finalSlug}`} className={cx('submenu-content')}>
                <span>{item.name}</span>
                {hasChildren && <span className={cx('arrow')}>&gt;</span>}
            </Link>
            {hasChildren && (
                <ul className={cx('submenu-children')}>
                    {item.children!.map((child) => (
                        <RecursiveMenuItem key={child.id} item={child} />
                    ))}
                </ul>
            )}
        </li>
    );
};

// ===== COMPONENT =====
const Slider = () => {
    const [index, setIndex] = useState(0);
    const [categories, setCategories] = useState<Category[]>([]);
    const [isExpanded, setIsExpanded] = useState(false);
    const [activeCategory, setActiveCategory] = useState<Category | null>(null);
    const [submenuTop, setSubmenuTop] = useState(0);

    const nextSlide = useCallback(() => {
        setIndex((prev) => (prev + 1) % mainSlides.length);
    }, []);

    const prevSlide = () => {
        setIndex((prev) => (prev - 1 + mainSlides.length) % mainSlides.length);
    };

    const goToSlide = (slideIndex: number) => setIndex(slideIndex);

    useEffect(() => {
        const timer = setInterval(nextSlide, AUTO_SLIDE_INTERVAL);
        return () => clearInterval(timer);
    }, [nextSlide]);

    useEffect(() => {
        fetch(`${API_BASE}/api/categories/tree`)
            .then((res) => res.json())
            .then((res) => setCategories(res.data || []))
            .catch((err) => console.error('Lỗi fetch menu:', err));
    }, []);

    const handleEnter = (e: React.MouseEvent<HTMLLIElement>, cat: Category) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const parentRect = e.currentTarget.closest(`.${styles.sidebar}`)?.getBoundingClientRect();
        if (parentRect) {
            setSubmenuTop(rect.top - parentRect.top);
        }
        setActiveCategory(cat);
    };

    return (
        <div className={cx('main')}>
            {/* Sidebar bên trái (chỉ hiện trên desktop) */}
            <div className={cx('sidebar-wrapper')} onMouseLeave={() => setActiveCategory(null)}>
                <div className={cx('sidebar')}>
                    <div className={cx('category-list-wrapper', { expanded: isExpanded })}>
                        <ul className={cx('category-list')}>
                            {categories.map((cat) => {
                                const parentSlug = cat.slug || createSlug(cat.name);
                                return (
                                    <li key={cat.id} className={cx('category-item')} onMouseEnter={(e) => handleEnter(e, cat)}>
                                        <Link href={`/${parentSlug}`} className={cx('category-content')}>
                                            <span>{cat.name}</span>
                                            {cat.children && cat.children.length > 0 && <span>&gt;</span>}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                    <div className={cx('toggle-btn')} onClick={() => setIsExpanded(!isExpanded)}>
                        {isExpanded ? 'Thu gọn' : 'Xem thêm'}
                    </div>
                </div>

                {/* Floating submenu */}
                {activeCategory?.children && activeCategory.children.length > 0 && (
                    <div className={cx('floating-submenu')} style={{ top: submenuTop }} onMouseEnter={() => setActiveCategory(activeCategory)}>
                        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                            {activeCategory.children.map((child) => (
                                <RecursiveMenuItem key={child.id} item={child} />
                            ))}
                        </ul>
                    </div>
                )}
            </div>

            {/* MAIN CONTENT (bên phải) */}
            <div className={cx('main-content')}>
                {/* Slider chỉ hiện trên mobile */}
                <div className={cx('mobile-slider')}>
                    <div className={cx('slider-section')}>
                        <div className={cx('slider-wrapper')} style={{ transform: `translateX(-${index * 100}%)` }}>
                            {mainSlides.map((image, i) => (
                                <Image key={i} src={image} alt={`Slide ${i + 1}`} className={cx('slide-item')} priority={i === 0} />
                            ))}
                        </div>

                        <button className={cx('btn', 'prev')} onClick={prevSlide}>
                            <FontAwesomeIcon icon={faChevronLeft} />
                        </button>
                        <button className={cx('btn', 'next')} onClick={nextSlide}>
                            <FontAwesomeIcon icon={faChevronRight} />
                        </button>

                        <div className={cx('slider-dots')}>
                            {mainSlides.map((_, i) => (
                                <span key={i} className={cx('dot', { active: index === i })} onClick={() => goToSlide(i)} />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Phần desktop: slider + banner + 3 ảnh dưới */}
                <div className={cx('main-top')}>
                    <div className={cx('slider-section')}>
                        <div className={cx('slider-wrapper')} style={{ transform: `translateX(-${index * 100}%)` }}>
                            {mainSlides.map((image, i) => (
                                <Image key={i} src={image} alt={`Slide ${i + 1}`} className={cx('slide-item')} priority={i === 0} />
                            ))}
                        </div>

                        <button className={cx('btn', 'prev')} onClick={prevSlide}>
                            <FontAwesomeIcon icon={faChevronLeft} />
                        </button>
                        <button className={cx('btn', 'next')} onClick={nextSlide}>
                            <FontAwesomeIcon icon={faChevronRight} />
                        </button>

                        <div className={cx('slider-dots')}>
                            {mainSlides.map((_, i) => (
                                <span key={i} className={cx('dot', { active: index === i })} onClick={() => goToSlide(i)} />
                            ))}
                        </div>
                    </div>

                    <div className={cx('banner-right')}>
                        <Image src={slide4} alt="Banner" className={cx('banner-img')} />
                        <Image src={slide5} alt="Banner" className={cx('banner-img')} />
                    </div>
                </div>

                <div className={cx('main-bottom')}>
                    <Image src={slide6} alt="Banner" className={cx('bottom-banner')} />
                    <Image src={slide7} alt="Banner" className={cx('bottom-banner')} />
                    <Image src={slide8} alt="Banner" className={cx('bottom-banner')} />
                </div>
            </div>
        </div>
    );
};

export default Slider;
