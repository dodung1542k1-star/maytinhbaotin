'use client';
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import classNames from 'classnames/bind';
import styles from './modulepc.module.scss';
import { Product, ModalProps } from '../types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL;
const cx = classNames.bind(styles);

function ModalBuildPC({ activeCategory, filterCriteria, onClose, onSelect }: ModalProps) {
    const [searchText, setSearchText] = useState<string>('');
    const [products, setProducts] = useState<Product[]>([]);
    const [totalItems, setTotalItems] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(false);

    const normalizeProducts = (list: any[] = []): Product[] =>
        list.map((p) => ({
            id: p.Id ?? p.id,
            name: p.Name ?? p.name,
            image: p.ImageUrl ?? p.image ?? p.Image ?? 'https://placehold.co/100x100?text=No+Image',
            price: p.Price ?? p.price ?? 0,
            oldPrice: p.OldPrice ?? p.oldPrice ?? 0,
            slug: p.Slug ?? p.slug,
        }));

    const fetchProducts = useCallback(
        async (keyword: string = '') => {
            if (!activeCategory?.id) return;
            setLoading(true);
            try {
                // Giả định API của bạn hỗ trợ query ?socket=...
                let url = keyword.trim() 
                    ? `${API_BASE}/api/search?q=${encodeURIComponent(keyword)}&categoryId=${activeCategory.id}` 
                    : `${API_BASE}/api/products/category/${activeCategory.id}`;

                const res = await axios.get(url);
                const rawData = res.data?.data || res.data || [];
                let normalized = normalizeProducts(Array.isArray(rawData) ? rawData : []);

                // TỰ LỌC TRÊN CLIENT (Vì bạn không có trường Socket riêng trong DB)
                if (activeCategory.id === '82' && filterCriteria.socket) {
                    normalized = normalized.filter(p => 
                        p.name.toUpperCase().includes(filterCriteria.socket!.toUpperCase())
                    );
                }

                setProducts(normalized);
                setTotalItems(normalized.length);
            } catch (err) {
                setProducts([]);
            } finally {
                setLoading(false);
            }
        },
        [activeCategory, filterCriteria]
    );

    useEffect(() => {
        fetchProducts(searchText);
    }, [activeCategory, searchText, fetchProducts]);

    return (
        <div className={cx('modalOverlay')}>
            <div className={cx('modalBox')}>
                <div className={cx('modalHeader')}>
                    <h5>Chọn {activeCategory?.name}</h5>
                    {filterCriteria.socket && activeCategory?.id === '82' && (
                        <span className={cx('filterBadge')}>Đang lọc theo: {filterCriteria.socket}</span>
                    )}
                    <button className={cx('closeBtn')} onClick={onClose}>&times;</button>
                </div>
                <div className={cx('modalBody')}>
                    <input 
                        className={cx('searchInput')} 
                        placeholder="Tìm linh kiện..." 
                        value={searchText} 
                        onChange={(e) => setSearchText(e.target.value)} 
                    />
                    <div className={cx('productList')}>
                        {loading ? <p>Đang tải...</p> : products.map(p => (
                            <div key={p.id} className={cx('productItem')}>
                                <div className={cx('imgWrapper')}><img src={p.image} alt="" /></div>
                                <div className={cx('info')}>
                                    <h6>{p.name}</h6>
                                    <p className={cx('priceText')}>{p.price.toLocaleString()}đ</p>
                                </div>
                                <button className={cx('btnSelect')} onClick={() => onSelect(p)}>Chọn</button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
export default ModalBuildPC;