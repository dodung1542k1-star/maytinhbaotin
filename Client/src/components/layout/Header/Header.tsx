'use client';
import Image from 'next/image';
import classNames from 'classnames/bind';
import styles from './Header.module.scss';
import logo from '~/assets/img/0002711_logo.webp';
import Link from 'next/link';
import { useCart } from '../../contexts/CartContext';
import { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';

const cx = classNames.bind(styles);

type Product = {
    id: number;
    name: string;
    price: number;
    image: string;
    oldPrice?: number;
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

// ===== HELPER: Tạo slug nếu backend thiếu =====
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

// ===== RECURSIVE SUB MENU ITEM (dùng chung cho cả desktop & mobile) =====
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

function Header() {
    const { cartItems } = useCart();
    const totalQty = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    const router = useRouter();
    const searchParams = useSearchParams();
    const pathname = usePathname();

    const [keyword, setKeyword] = useState('');
    const [suggestions, setSuggestions] = useState<Product[]>([]);
    const [showSuggest, setShowSuggest] = useState(false);
    const boxRef = useRef<HTMLDivElement>(null);

    // Mobile states
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);
    const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

    // Categories (dùng chung cho desktop & mobile)
    const [categories, setCategories] = useState<Category[]>([]);

    // Desktop menu state
    const [isOpenMenu, setIsOpenMenu] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Fetch categories một lần duy nhất
    useEffect(() => {
        fetch(`${API_BASE}/api/categories/tree`)
            .then((res) => res.json())
            .then((res) => {
                console.log('Category Data:', res.data);
                setCategories(res.data || []);
            })
            .catch((err) => console.error('Lỗi fetch categories:', err));
    }, []);

    // 1. Tìm kiếm
    const handleSearch = (value?: string) => {
        const q = value || keyword;
        if (!q.trim()) return;

        setShowSuggest(false);
        setSuggestions([]);
        setIsMobileSearchOpen(false);
        router.push(`/seach?q=${encodeURIComponent(q)}`);
    };

    const handleEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') handleSearch();
    };

    // 2. Gợi ý tìm kiếm
    useEffect(() => {
        if (!keyword.trim() || !showSuggest) {
            setSuggestions([]);
            return;
        }
        const timer = setTimeout(() => {
            fetch(`${API_BASE}/api/search?q=${encodeURIComponent(keyword)}`)
                .then((res) => res.json())
                .then((data) => {
                    if (data.success) setSuggestions(data.data);
                })
                .catch(() => setSuggestions([]));
        }, 300);

        return () => clearTimeout(timer);
    }, [keyword, showSuggest]);

    // 3. Reset khi chuyển trang
    useEffect(() => {
        setIsMobileMenuOpen(false);
        setIsMobileCartOpen(false);
        setShowSuggest(false);
        setSuggestions([]);

        const q = searchParams.get('q');
        if (q) setKeyword(q);
    }, [pathname, searchParams]);

    // Click ngoài đóng suggest
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
                setShowSuggest(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const toggleMenu = () => setIsOpenMenu(!isOpenMenu);
    const isHomePage = pathname === '/';

    return (
        <header className={cx('wrapper')}>
            {/* --- MOBILE HEADER --- */}
            <div className={cx('mobileHeader')}>
                <div className={cx('mobileLeft')} onClick={() => setIsMobileMenuOpen(true)}>
                    <i className="fa-solid fa-bars"></i>
                </div>

                <div className={cx('mobileLogo')}>
                    <Link href="/">
                        <Image src={logo} alt="Logo" width={50} height={40} />
                    </Link>
                </div>

                <div className={cx('mobileRight')}>
                    <i className="fa-solid fa-magnifying-glass" onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}></i>
                    <div className={cx('mobileCartIcon')} onClick={() => setIsMobileCartOpen(true)}>
                        <i className="fa-solid fa-cart-shopping"></i>
                        {totalQty > 0 && <span className={cx('badge')}>{totalQty}</span>}
                    </div>
                </div>
            </div>

            {/* Mobile Search Toggle */}
            {isMobileSearchOpen && (
                <div className={cx('mobileSearchInput')}>
                    <input type="text" placeholder="Tìm sản phẩm..." value={keyword} onChange={(e) => setKeyword(e.target.value)} onKeyDown={handleEnter} />
                    <button onClick={() => handleSearch()}>Tìm</button>
                </div>
            )}

            {/* OVERLAY */}
            {(isMobileMenuOpen || isMobileCartOpen) && (
                <div
                    className={cx('overlay')}
                    onClick={() => {
                        setIsMobileMenuOpen(false);
                        setIsMobileCartOpen(false);
                    }}
                />
            )}

            {/* --- MOBILE SIDE MENU (DANH MỤC) --- */}
            <div className={cx('sideMenu', { open: isMobileMenuOpen })}>
                <div className={cx('sideHeader')}>
                    <span>DANH MỤC</span>
                    <i className="fa-solid fa-xmark" onClick={() => setIsMobileMenuOpen(false)}></i>
                </div>
                <div className={cx('sideContent')}>
                    <ul className={cx('mobile-category-list')}>
                        {categories.map((cat) => {
                            const parentSlug = cat.slug || createSlug(cat.name);
                            const hasChildren = cat.children && cat.children.length > 0;

                            return (
                                <li key={cat.id} className={cx('mobile-category-item')}>
                                    <Link href={`/${parentSlug}`} onClick={() => setIsMobileMenuOpen(false)}>
                                        {cat.name}
                                    </Link>

                                    {/* Chỉ hiện mũi tên nếu có con, nhưng KHÔNG render submenu ngay */}
                                    {hasChildren && (
                                        <span
                                            className={cx('arrow')}
                                            onClick={(e) => {
                                                e.preventDefault(); // ngăn click link cha
                                                e.stopPropagation();
                                            }}
                                        >
                                            ›
                                        </span>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>

            {/* --- SIDE CART --- */}
            <div className={cx('sideCart', { open: isMobileCartOpen })}>
                <div className={cx('sideHeader')}>
                    <span>GIỎ HÀNG CỦA BẠN</span>
                    <i className="fa-solid fa-xmark" onClick={() => setIsMobileCartOpen(false)}></i>
                </div>
                <div className={cx('sideContent')}>
                    {cartItems.length > 0 ? (
                        <>
                            <div className={cx('miniCartList')}>
                                {cartItems.map((item) => (
                                    <div key={item.id} className={cx('miniCartItem')}>
                                        <span>
                                            {item.name} (x{item.quantity})
                                        </span>
                                    </div>
                                ))}
                            </div>
                            <Link href="/cart" className={cx('viewCartBtn')} onClick={() => setIsMobileCartOpen(false)}>
                                Xem Giỏ Hàng
                            </Link>
                        </>
                    ) : (
                        <p style={{ padding: '20px' }}>Giỏ hàng trống</p>
                    )}
                </div>
            </div>

            {/* --- DESKTOP LAYOUT --- */}
            <div className={cx('wrapper-from', 'desktopOnly')}>
                <div className={cx('topBar')}>
                    <div className={cx('left')}>
                        <i className={cx('dotIcon')}></i>
                        <span className={cx('marqueeText')}>Bảo Tín Computer - Số 11 Đường Sơn Đồng - Thôn Ngã Tư - Sơn Đồng - Hà Nội</span>
                    </div>
                    <div className={cx('right')}>
                        <a href="/">
                            <i className="fa-solid fa-location-dot"></i> Hệ Thống Showroom
                        </a>
                        <a href="/post">
                            <i className="fa-solid fa-check"></i> Tin Tức
                        </a>
                        <a href="/warrantysearch">
                            <i className="fa-regular fa-square-check"></i> Tra Cứu Bảo Hành
                        </a>
                        <a href="/contact">
                            <i className="fa-solid fa-phone"></i> Liên Hệ
                        </a>
                    </div>
                </div>

                <div className={cx('searchBar')}>
                    <div className={cx('logo')}>
                        <Link href="/">
                            <Image src={logo} alt="Logo" />
                        </Link>
                    </div>

                    <div ref={boxRef} className={cx('searchBox')}>
                        <input
                            className={cx('searchInput')}
                            placeholder="Tìm sản phẩm..."
                            value={keyword}
                            onChange={(e) => {
                                setKeyword(e.target.value);
                                setShowSuggest(true);
                            }}
                            onKeyDown={handleEnter}
                            onFocus={() => {
                                if (keyword.trim()) setShowSuggest(true);
                            }}
                        />
                        <button className={cx('searchBtn')} onClick={() => handleSearch()}>
                            <i className="fa-solid fa-magnifying-glass"></i>
                        </button>

                        {showSuggest && suggestions.length > 0 && (
                            <div className={cx('suggestBox')}>
                                {suggestions.map((item) => (
                                    <div
                                        key={item.id}
                                        className={cx('suggestItem')}
                                        onClick={() => {
                                            setKeyword(item.name);
                                            handleSearch(item.name);
                                        }}
                                    >
                                        {item.name}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className={cx('actions')}>
                        <div className={cx('actionBtn')}>
                            <i className="fa-solid fa-scale-balanced"></i>
                            <span>Chính Sách Hỗ Trợ</span>
                        </div>
                        <div className={cx('actionBtn')}>
                            <i className="fa-solid fa-phone"></i>
                            <span>Hotline</span>
                            <strong>0933.666.982</strong>
                        </div>
                        <div className={cx('iconBtn')}>
                            <i className="fa-regular fa-heart"></i>
                            <span className={cx('badge')}>0</span>
                        </div>
                        <div className={cx('iconBtn')}>
                            <Link href="/cart">
                                <i className="fa-solid fa-cart-shopping"></i>
                                {totalQty > 0 && <span className={cx('badge')}>{totalQty}</span>}
                            </Link>
                        </div>
                    </div>
                </div>

                <div className={cx('menuBar')}>
                    <div ref={menuRef} className={cx('menuLeft')}>
                        <div className={cx('menuTitle')} onClick={toggleMenu} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                            <i className="fa-solid fa-bars"></i>
                            <span style={{ marginLeft: '10px' }}>DANH MỤC SẢN PHẨM</span>
                        </div>
                        {isOpenMenu && (
                            <div className={cx('categoryDropdown', { staticMenu: isHomePage })}>
                                {/* Giữ nguyên component cũ cho desktop hover */}
                                <div
                                    className={cx('sidebar-wrapper')}
                                    onMouseLeave={() => {
                                        /* có thể thêm logic đóng nếu cần */
                                    }}
                                >
                                    <div className={cx('sidebar')}>
                                        <ul className={cx('category-list')}>
                                            {categories.map((cat) => {
                                                const parentSlug = cat.slug || createSlug(cat.name);
                                                return (
                                                    <li key={cat.id} className={cx('category-item')}>
                                                        <Link href={`/${parentSlug}`} className={cx('category-content')}>
                                                            <span>{cat.name}</span>
                                                            {cat.children && cat.children.length > 0 && <span>&gt;</span>}
                                                        </Link>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className={cx('menuRight')}>
                        <a href="#">
                            <i className="fa-solid fa-eye"></i> Sản Phẩm Đã Xem
                        </a>
                        <a href="/buildpc">
                            <i className="fa-solid fa-briefcase"></i> Build PC
                        </a>
                        <a href="#">
                            <i className="fa-solid fa-palette"></i> Phần Mềm Đồ Họa
                        </a>
                        <a href="#">
                            <i className="fa-solid fa-screwdriver-wrench"></i> Dịch Vụ Sửa Máy Tính
                        </a>
                    </div>
                </div>
            </div>
        </header>
    );
}

export default Header;
