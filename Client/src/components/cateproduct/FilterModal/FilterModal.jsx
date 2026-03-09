'use client';
import React, { useState, useEffect } from 'react';
import classNames from 'classnames/bind';
import styles from './FilterModal.module.scss';

const cx = classNames.bind(styles);

function FilterModal({ onClose, onApply, configMin = 0, configMax = 1000000, initialMin, initialMax }) {
    // Ưu tiên lấy giá trị đang lọc hiện tại (initial), nếu không có mới dùng config mặc định
    const [minPrice, setMinPrice] = useState(() => Math.round(Number(initialMin ?? configMin)));
    const [maxPrice, setMaxPrice] = useState(() => Math.round(Number(initialMax ?? configMax)));

    useEffect(() => {
        setMinPrice(Math.round(Number(initialMin ?? configMin)));
        setMaxPrice(Math.round(Number(initialMax ?? configMax)));
    }, [configMin, configMax, initialMin, initialMax]);

    const formatPrice = (value) => value.toLocaleString('vi-VN') + ' đ';
    const range = configMax - configMin > 0 ? configMax - configMin : 1;

    return (
        <div className={cx('filter-container')}>
            <div className={cx('filter-dropdown')}>
                <div className={cx('filter-grid')}>
                    <div className={cx('filter-group', 'price-group')}>
                        <h4>LỌC THEO GIÁ BÁN</h4>
                        <div className={cx('price-slider-container')}>
                            <div className={cx('slider-track')}>
                                <div
                                    className={cx('slider-progress')}
                                    style={{
                                        left: `${((minPrice - configMin) / range) * 100}%`,
                                        width: `${((maxPrice - minPrice) / range) * 100}%`,
                                    }}
                                />
                                <input
                                    type="range"
                                    min={configMin}
                                    max={configMax}
                                    step="1000" 
                                    value={minPrice}
                                    onChange={(e) => {
                                        const value = parseInt(e.target.value);
                                        if (value <= maxPrice) setMinPrice(value);
                                    }}
                                    className={cx('slider-input', 'min-slider')}
                                />
                                <input
                                    type="range"
                                    min={configMin}
                                    max={configMax}
                                    step="1000"
                                    value={maxPrice}
                                    onChange={(e) => {
                                        const value = parseInt(e.target.value);
                                        if (value >= minPrice) setMaxPrice(value);
                                    }}
                                    className={cx('slider-input', 'max-slider')}
                                />
                            </div>
                            <div className={cx('price-labels')}>
                                <div className={cx('label-box')}>
                                    <span>Từ:</span> <strong>{formatPrice(minPrice)}</strong>
                                </div>
                                <div className={cx('label-box')}>
                                    <span>Đến:</span> <strong>{formatPrice(maxPrice)}</strong>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className={cx('filter-footer')}>
                    <button className={cx('btn-reset')} onClick={() => {
                        setMinPrice(configMin);
                        setMaxPrice(configMax);
                    }}>Đặt lại</button>
                    <button className={cx('btn-submit')} onClick={() => {
                        onApply(minPrice, maxPrice);
                        onClose();
                    }}>Xem kết quả</button>
                </div>
            </div>
        </div>
    );
}

export default FilterModal;