'use client';
import React, { useEffect } from 'react';
import classNames from 'classnames/bind';
import styles from './Toast.module.scss';

const cx = classNames.bind(styles);

interface ToastProps {
  message: string;
  visible: boolean;
  onClose: () => void;
}

export default function Toast({ message, visible, onClose }: ToastProps) {
  useEffect(() => {
    if (!visible) return;

    const timer = setTimeout(onClose, 2500); // tự tắt
    return () => clearTimeout(timer);
  }, [visible, onClose]);

  return (
    <div className={cx('toast', { show: visible })}>
      <div className={cx('icon')}>🛒</div>
      <span>{message}</span>
    </div>
  );
}
