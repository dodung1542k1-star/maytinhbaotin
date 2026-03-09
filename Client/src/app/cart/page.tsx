'use client';
import React, { useState } from 'react';
import classNames from 'classnames/bind';
import styles from './Cart.module.scss';
import { useCart } from '../../components/contexts/CartContext';

const cx = classNames.bind(styles);

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

function Cart() {
    const { cartItems, updateQuantity, removeItem, clearCart } = useCart();

    const [paymentMethod, setPaymentMethod] = useState<'cod' | 'online'>('cod');
    const [fullName, setFullName] = useState('');
    const [phone, setPhone] = useState('');
    const [shippingAddress, setShippingAddress] = useState('');

    const totalAmount = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

    const isValid = fullName.trim() !== '' && phone.trim() !== '' && shippingAddress.trim() !== '' && cartItems.length > 0;

    const handleCheckout = async () => {
        // 1. Kiểm tra điều kiện trước khi đặt hàng
        if (!isValid) {
            alert('Vui lòng điền đầy đủ thông tin nhận hàng!');
            return;
        }

        const payload = {
            fullName,
            phone,
            address: shippingAddress,
            paymentMethod,
            items: cartItems.map((i) => ({
                productId: i.id,
                quantity: i.quantity,
                price: i.price,
            })),
        };

        try {
            // 2. Gửi lệnh tạo đơn hàng đến Backend
            const res = await fetch(`${API_BASE}/api/orders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Lỗi tạo đơn hàng');

            // 3. XỬ LÝ THEO PHƯƠNG THỨC THANH TOÁN

            // --- TRƯỜNG HỢP: THANH TOÁN KHI NHẬN HÀNG (COD) ---
            if (paymentMethod === 'cod') {
                // QUAN TRỌNG: Chờ xóa giỏ hàng xong xuôi trong Database
                await clearCart();

                // Hiển thị thông báo thành công
                alert(`🎉 Chúc mừng! Đơn hàng của bạn đã được tiếp nhận thành công.`);

                // Dùng replace thay vì href để không thể quay lại trang giỏ hàng lỗi
                window.location.replace('/');
                return;
            }

            // --- TRƯỜNG HỢP: THANH TOÁN ONLINE (PayOS) ---
            const payRes = await fetch(`${API_BASE}/api/orders/create`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    orderId: data.orderId,
                    items: payload.items,
                }),
            });

            const payData = await payRes.json();

            if (payData.checkoutUrl) {
                // Xóa giỏ hàng trước khi chuyển hướng sang cổng thanh toán ngân hàng
                await clearCart();

                // Chuyển hướng sang PayOS
                window.location.href = payData.checkoutUrl;
            } else {
                throw new Error('Không lấy được link thanh toán online');
            }
        } catch (err: any) {
            console.error('Lỗi đặt hàng:', err);
            alert(`Đặt hàng thất bại: ${err.message}`);
        }
    };

    return (
        <div className={cx('cart-container')}>
            <h1 className={cx('title')}>GIỎ HÀNG CỦA BẠN ({cartItems.length} sản phẩm)</h1>

            {cartItems.length === 0 ? (
                <div className={cx('empty-cart')}>
                    <p>Giỏ hàng của bạn đang trống</p>
                    <a href="/" className={cx('back-home')}>
                        TIẾP TỤC MUA SẮM
                    </a>
                </div>
            ) : (
                <div className={cx('cart-content')}>
                    <div className={cx('left-section')}>
                        <div className={cx('section-box')}>
                            <h3>Danh sách sản phẩm</h3>
                            {cartItems.map((item) => (
                                <div key={item.id} className={cx('item-card')}>
                                    <img src={item.image} alt={item.name} />
                                    <div className={cx('item-info')}>
                                        <h4>{item.name}</h4>
                                        <p className={cx('price')}>{item.price > 0 ? `${item.price.toLocaleString('vi-VN')}₫` : <span className={cx('contact-price')}>Liên hệ</span>}</p>
                                        <div className={cx('quantity-control')}>
                                            <button onClick={() => updateQuantity(item.id, -1)}>-</button>
                                            <span>{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item.id, 1)}>+</button>
                                            <button className={cx('remove-btn')} onClick={() => removeItem(item.id)}>
                                                Xóa
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className={cx('section-box')}>
                            <h3>Thông tin nhận hàng</h3>
                            <div className={cx('form-group')}>
                                <input type="text" placeholder="Họ và tên người nhận" value={fullName} onChange={(e) => setFullName(e.target.value)} className={cx('input-control')} />
                                <input type="text" placeholder="Số điện thoại" value={phone} onChange={(e) => setPhone(e.target.value)} className={cx('input-control')} />
                            </div>
                            <div className={cx('form-group')}>
                                <input type="text" placeholder="Địa chỉ giao hàng" value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)} className={cx('input-control')} />
                            </div>
                        </div>
                    </div>

                    <div className={cx('right-section')}>
                        <div className={cx('order-summary')}>
                            <h3>Tóm tắt đơn hàng</h3>

                            <div className={cx('summary-line')}>
                                <span>Tạm tính:</span>
                                <span>{totalAmount > 0 ? `${totalAmount.toLocaleString()}₫` : 'Liên hệ'}</span>
                            </div>

                            <div className={cx('total-line')}>
                                <strong>TỔNG CỘNG:</strong>
                                <span className={cx('total-price')}>{totalAmount > 0 ? `${totalAmount.toLocaleString()}₫` : 'Liên hệ'}</span>
                            </div>

                            <div className={cx('payment-methods')}>
                                <h4>Phương thức thanh toán</h4>

                                <label className={cx('method-item', { active: paymentMethod === 'cod' })}>
                                    <input type="radio" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
                                    <span>Thanh toán khi nhận hàng</span>
                                </label>

                                <label className={cx('method-item', { active: paymentMethod === 'online' })}>
                                    <input type="radio" checked={paymentMethod === 'online'} onChange={() => setPaymentMethod('online')} />
                                    <span>Thanh toán online</span>
                                </label>
                            </div>
                            <button onClick={handleCheckout} disabled={!isValid} className={cx('checkout-btn', { disabled: !isValid })}>
                                {paymentMethod === 'cod' ? 'XÁC NHẬN ĐẶT HÀNG' : 'TIẾP TỤC THANH TOÁN'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Cart;
