'use client';
import { useState } from 'react';
import axios from 'axios';
import classNames from 'classnames/bind';
import styles from './warrantyseach.module.scss';

const cx = classNames.bind(styles);

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

// Định nghĩa kiểu dữ liệu trả về từ API
interface WarrantyData {
    id: number;
    customer_name: string;
    phone_number: string;
    serial_number: string;
    warranty_code: string;
    product_name: string;
    purchase_date: string;
    expiry_date: string;
    status: string;
    note: string;
}

function WarrantySeach() {
    const [searchType, setSearchType] = useState('phone'); // phone | serial | code
    const [searchValue, setSearchValue] = useState('');
    const [result, setResult] = useState<WarrantyData[] | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSearch = async () => {
        if (!searchValue.trim()) {
            setError('Vui lòng nhập thông tin cần tra cứu!');
            return;
        }

        setLoading(true);
        setError('');
        setResult(null);

        try {
            // Thay port 8080 hoặc 5000 tùy theo server của bạn
            const response = await axios.get(`${API_BASE}/api/warranty/search`, {
                params: {
                    type: searchType,
                    value: searchValue,
                },
            });

            if (response.data.success && response.data.data.length > 0) {
                setResult(response.data.data);
            } else {
                setError('Không tìm thấy thông tin bảo hành phù hợp.');
            }
        } catch (err) {
            setError('Có lỗi xảy ra khi kết nối đến máy chủ.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={cx('wrapper')}>
            <h1 className={cx('title')}>Tra Cứu Thông Tin Bảo Hành</h1>

            {/* Options */}
            <div className={cx('options')}>
                <label className={cx('option')}>
                    <input type="radio" name="searchType" checked={searchType === 'phone'} onChange={() => setSearchType('phone')} />
                    <span>Tra theo số điện thoại</span>
                </label>

                <label className={cx('option')}>
                    <input type="radio" name="searchType" checked={searchType === 'serial'} onChange={() => setSearchType('serial')} />
                    <span>Tra theo mã Serial sản phẩm</span>
                </label>

                <label className={cx('option')}>
                    <input type="radio" name="searchType" checked={searchType === 'code'} onChange={() => setSearchType('code')} />
                    <span>Tra theo mã số phiếu bảo hành</span>
                </label>
            </div>

            {/* Search box */}
            <div className={cx('searchBox')}>
                <input type="text" placeholder="Nhập thông tin cần tra cứu..." className={cx('input')} value={searchValue} onChange={(e) => setSearchValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()} />
                <button className={cx('btn')} onClick={handleSearch} disabled={loading}>
                    {loading ? 'ĐANG KIỂM TRA...' : 'KIỂM TRA'}
                </button>

                {error && <p className={cx('error-msg')}>{error}</p>}

                <div className={cx('hotline')}>
                    Tổng đài hỗ trợ bảo hành (8h30 - 21h):
                    <strong> 0933.666.982</strong>
                </div>
            </div>

            {/* Hiển thị kết quả tra cứu */}
            {result && (
                <div className={cx('resultSection')}>
                    <h2 className={cx('resultTitle')}>KẾT QUẢ TRA CỨU</h2>
                    <div className={cx('resultGrid')}>
                        {result.map((item) => (
                            <div key={item.id} className={cx('resultCard')}>
                                <div className={cx('resultRow')}>
                                    <span>Khách hàng:</span> <strong>{item.customer_name}</strong>
                                </div>
                                <div className={cx('resultRow')}>
                                    <span>Sản phẩm:</span> <strong>{item.product_name}</strong>
                                </div>
                                <div className={cx('resultRow')}>
                                    <span>Ngày mua:</span> <strong>{new Date(item.purchase_date).toLocaleDateString('vi-VN')}</strong>
                                </div>
                                <div className={cx('resultRow')}>
                                    <span>Hết hạn:</span> <strong>{new Date(item.expiry_date).toLocaleDateString('vi-VN')}</strong>
                                </div>
                                <div className={cx('resultRow')}>
                                    <span>Trạng thái:</span>
                                    <span className={cx('statusTag', { expired: new Date(item.expiry_date) < new Date() })}>{item.status}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default WarrantySeach;
