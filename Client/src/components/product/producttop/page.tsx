'use client';
import { useState, useEffect } from 'react';
import classNames from 'classnames/bind';
import styles from './ProductTop.module.scss';
import { useRouter } from 'next/navigation';
import { useCart } from '../../contexts/CartContext';
import Toast from '~/utils/Toast/Toast';

const cx = classNames.bind(styles);

interface ProductProps {
    product: {
        Id: number;
        Name: string;
        Price: number;
        OldPrice?: number;
        ShortDescription?: string;
        DiscountDescription?: string;
        ImageUrl?: string;
        Images?: string[];
    };
}
const API_BASE = process.env.NEXT_PUBLIC_API_URL;

function ProductTop({ product }: ProductProps) {
    const [isMounted, setIsMounted] = useState(false);
    const [zoom, setZoom] = useState(false);
    const [current, setCurrent] = useState(0);
    const [expanded, setExpanded] = useState(false);
    const [showFullSpecs, setShowFullSpecs] = useState(false);
    const router = useRouter();
    const { addToCart } = useCart();
    const [qty, setQty] = useState(1);
    const [showToast, setShowToast] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        setCurrent(0);
    }, [product?.Id]);

    if (!product) return null;

    const listImages = product.Images && product.Images.length > 0 ? product.Images : [product.ImageUrl || `${API_BASE}/images/default-product.png`];

    const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
        const target = e.currentTarget;
        const fallback = `${API_BASE}/images/default-product.png`;
        if (target.src !== fallback) {
            target.src = fallback;
        }
    };

    const prev = (e: React.MouseEvent) => {
        e.stopPropagation();
        setCurrent((prev) => (prev === 0 ? listImages.length - 1 : prev - 1));
    };

    const next = (e: React.MouseEvent) => {
        e.stopPropagation();
        setCurrent((prev) => (prev === listImages.length - 1 ? 0 : prev + 1));
    };

    const descriptionItems: string[] = product.ShortDescription ? product.ShortDescription.split('\n').filter((item) => item.trim() !== '') : ['Sản phẩm chính hãng', 'Bảo hành 24 tháng', 'Giao hàng toàn quốc'];

    const visibleItems = expanded ? descriptionItems : descriptionItems.slice(0, 4);

    return (
        <div className={cx('product-container')}>
            {/* LEFT SECTION: Hình ảnh & Thông số */}
            <div className={cx('left-section')}>
                <div className={cx('main-image')} onClick={() => setZoom(true)}>
                    <img src={listImages[current]} alt={product.Name} onError={handleImageError} />
                    <span className={cx('zoom-text')}>🔍 Phóng to hình sản phẩm</span>
                </div>

                {listImages.length > 1 && (
                    <div className={cx('thumbnail-list')}>
                        {listImages.map((img, index) => (
                            <div
                                key={index}
                                className={cx('thumb-item', { active: current === index })}
                                onClick={() => setCurrent(index)}
                            >
                                <img src={img} alt={`thumb-${index}`} onError={handleImageError} />
                            </div>
                        ))}
                    </div>
                )}

                <div className={cx('specs-section')}>
                    <div className={cx('specs-header')}>
                        <h2>THÔNG SỐ KỸ THUẬT</h2>
                    </div>
                    <table className={cx('specs-table')}>
                        <tbody>
                            <tr>
                                <td className={cx('label')}>Sản phẩm</td>
                                <td>{product.Name}</td>
                            </tr>
                            <tr>
                                <td className={cx('label')}>Mã sản phẩm</td>
                                <td>{product.Id}</td>
                            </tr>
                            <tr>
                                <td className={cx('label')}>Tình trạng</td>
                                <td style={{ color: '#27ae60', fontWeight: 'bold' }}>Còn hàng</td>
                            </tr>
                            {showFullSpecs && (
                                <>
                                    <tr>
                                        <td className={cx('label')}>Bảo hành</td>
                                        <td>36 tháng (Chính hãng)</td>
                                    </tr>
                                    <tr>
                                        <td className={cx('label')}>Giao diện</td>
                                        <td>USB, Bluetooth, Wireless</td>
                                    </tr>
                                    <tr>
                                        <td className={cx('label')}>VAT</td>
                                        <td>Đã bao gồm thuế</td>
                                    </tr>
                                </>
                            )}
                        </tbody>
                    </table>

                    <div className={cx('view-more-specs')}>
                        <button className={cx('view-more-link')} onClick={() => setShowFullSpecs(!showFullSpecs)}>
                            {showFullSpecs ? '↑ THU GỌN THÔNG SỐ' : 'XEM THÊM THÔNG SỐ ❯'}
                        </button>
                    </div>
                </div>
            </div>

            {/* CENTER SECTION: Tên, Giá, Action */}
            <div className={cx('center')}>
                <h1 className={cx('title')}>{product.Name}</h1>
                <div className={cx('rating')}>
                    ⭐ 5/5 <span>(12 đánh giá)</span> | <span>Đánh giá sản phẩm này</span>
                </div>

                <div className={cx('desc-wrapper')}>
                    <div className={cx('desc-checkmarks')}>
                        {visibleItems.map((item, index) => {
                            const cleanText = item
                                .replace(/<[^>]*>/g, '')
                                .replace(/&nbsp;/g, ' ')
                                .replace(/^\s+|\s+$/g, '')
                                .trim();
                            if (!cleanText) return null;
                            return (
                                <div key={index} className={cx('checkmark-item')}>
                                    {cleanText}
                                </div>
                            );
                        })}
                    </div>
                    {descriptionItems.length > 4 && (
                        <button className={cx('toggle-desc')} onClick={() => setExpanded(!expanded)}>
                            {expanded ? '↑ Thu gọn' : 'Xem thêm thông tin'}
                        </button>
                    )}
                </div>

                <div className={cx('price-section')}>
                    {isMounted && product.OldPrice && product.OldPrice > 0 && product.OldPrice !== product.Price ? (
                        <div className={cx('old-price-row')}>
                            <span className={cx('label')}>Giá niêm yết:</span>
                            <span className={cx('old-price-text')}>{product.OldPrice.toLocaleString('vi-VN')}đ</span>
                        </div>
                    ) : null}

                    <div className={cx('promo-price-row')}>
                        <span className={cx('label')}>Giá khuyến mại:</span>
                        <div className={cx('promo-price')}>
                            <span className={cx('big-price')}>{isMounted ? (product.Price > 0 ? product.Price.toLocaleString('vi-VN') : 'Liên hệ') : '...'}đ</span>
                            <span className={cx('vat-note')}>[Giá đã có VAT]</span>
                        </div>
                    </div>
                    {product.DiscountDescription && (
                        <div className={cx('warranty')} dangerouslySetInnerHTML={{ __html: product.DiscountDescription }} />
                    )}
                </div>

                <div className={cx('action-section')}>
                    <div className={cx('quantity-input')}>
                        <input type="number" value={qty} onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))} min={1} />
                    </div>
                    <button
                        className={cx('buy-now-btn')}
                        onClick={async () => {
                            await addToCart({
                                id: product.Id,
                                name: product.Name,
                                price: product.Price,
                                image: product.ImageUrl,
                                quantity: qty,
                            });
                            router.push('/cart');
                        }}
                    >
                        ĐẶT MUA NGAY
                        <span className={cx('buy-now-sub')}>Nhanh chóng, thuận tiện</span>
                    </button>
                </div>

                <div className={cx('bottom-buttons')}>
                    <button className={cx('installment-btn')}>
                        MUA TRẢ GÓP
                        <span className={cx('installment-sub')}>Thẻ tín dụng, Visa, Master</span>
                    </button>
                    <button
                        className={cx('add-to-cart-btn')}
                        onClick={async () => {
                            await addToCart({
                                id: product.Id,
                                name: product.Name,
                                price: product.Price,
                                image: product.ImageUrl,
                                quantity: qty,
                            });
                            setShowToast(true);
                        }}
                    >
                        CHO VÀO GIỎ
                        <span className={cx('add-to-cart-sub')}>Mua tiếp sản phẩm khác</span>
                    </button>
                </div>
            </div>

            {/* RIGHT SECTION: Chính sách & Hotline */}
            <div className={cx('right')}>
                <div className={cx('policy')}>
                    <h3>CHÍNH SÁCH MUA HÀNG</h3>
                    <ul>
                        <li>🛡️ Bảo hành chính hãng</li>
                        <li>🔄 Đổi mới trong 30 ngày</li>
                        <li>💳 Trả góp 0% lãi suất</li>
                        <li>🚚 Giao hàng toàn quốc</li>
                    </ul>
                </div>
                <div className={cx('hotline')}>
                    <h3>HOTLINE HỖ TRỢ</h3>
                    <p>📞 0333.666.982</p>
                    <p>📞 0323.111.118</p>
                </div>
            </div>

            {/* ZOOM MODAL */}
            {zoom && (
                <div className={cx('zoom-overlay')} onClick={() => setZoom(false)}>
                    <button className={cx('zoom-nav', 'left')} onClick={prev}>❮</button>
                    <div className={cx('zoom-content')}>
                        <img src={listImages[current]} alt="zoom" onError={handleImageError} />
                        <div className={cx('counter')}>{current + 1} / {listImages.length}</div>
                    </div>
                    <button className={cx('zoom-nav', 'right')} onClick={next}>❯</button>
                </div>
            )}
            <Toast message="Đã thêm sản phẩm vào giỏ hàng" visible={showToast} onClose={() => setShowToast(false)} />
        </div>
    );
}

export default ProductTop;