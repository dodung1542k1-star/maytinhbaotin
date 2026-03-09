'use client';
import classNames from 'classnames/bind';
import React, { useEffect, useState } from 'react';
import styles from './Foofer.module.scss';
import Image from 'next/image';
import logo from '~/assets/img/lo.png';
import haha from '~/assets/img/logo-da-thong-bao-bo.png';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowsRotate, faEnvelope, faPhone, faSackDollar, faTruckFast } from '@fortawesome/free-solid-svg-icons';
import Link from 'next/link';
import { ApplePayIcon, MomoIcon, VisaIcon, VNPayIcon, ZaloPayIcon } from '~/assets/icon/icon';

const cx = classNames.bind(styles);

interface Post {
    id: number;
    title: string;
    slug?: string;
    categoryName?: string;
    createdOn: string;
    imageUrl: string | null;
}
interface Topic {
    Id: number;
    SystemName: string;
    Title: string;
    Slug: string; // Thêm trường này để nhận dữ liệu từ bảng UrlRecord
}
interface FooterData {
    column1: Topic[];
    column2: Topic[];
    column3: Topic[];
}
const API_BASE = process.env.NEXT_PUBLIC_API_URL;

const Foofer = () => {
    const [latestPosts, setLatestPosts] = useState<Post[]>([]);
    const [techPosts, setTechPosts] = useState<Post[]>([]);
    const [categoryTitle, setCategoryTitle] = useState<string>('DỊCH VỤ');
    const [topics, setTopics] = useState<Topic[]>([]);
    const [footerData, setFooterData] = useState<FooterData>({ column1: [], column2: [], column3: [] });

    // Hàm tạo Slug tự động từ Title (dùng khi API không trả về slug)
    const createSlug = (title: string) => {
        if (!title) return '';
        return title
            .toLowerCase()
            .normalize('NFD') // Tách dấu
            .replace(/[\u0300-\u036f]/g, '') // Xóa dấu
            .replace(/[đĐ]/g, 'd')
            .replace(/([^0-9a-z-\s])/g, '') // Xóa ký tự đặc biệt
            .replace(/(\s+)/g, '-') // Thay khoảng trắng bằng gạch ngang
            .replace(/-+/g, '-') // Tránh gạch ngang kép
            .replace(/^-+|-+$/g, ''); // Xóa gạch ngang đầu cuối
    };

    // 1. Lấy Bài viết mới nhất
    useEffect(() => {
        fetch(`${API_BASE}/api/posts/latest?limit=4`)
            .then((res) => res.json())
            .then((data) => {
                if (data?.success && Array.isArray(data.data)) {
                    setLatestPosts(data.data);
                }
            })
            .catch((err) => console.error('Lỗi lấy tin mới nhất:', err));
    }, []);

    // 2. Lấy Tin tức theo category và cập nhật Title
    useEffect(() => {
        fetch(`${API_BASE}/api/all-categories-posts/dich-vu-sua-may-tinh-tai-nha-hoai-duc`)
            .then((res) => res.json())
            .then((data) => {
                if (data?.success && data.data) {
                    const postArray = Array.isArray(data.data.posts) ? data.data.posts : Array.isArray(data.data) ? data.data : [];
                    setTechPosts(postArray.slice(0, 4));

                    // Cập nhật tiêu đề từ categoryName trong API bạn gửi
                    if (postArray.length > 0 && postArray[0].categoryName) {
                        setCategoryTitle(postArray[0].categoryName);
                    } else if (data.data.name) {
                        setCategoryTitle(data.data.name);
                    }
                }
            })
            .catch((err) => console.error('Lỗi lấy tin category:', err));
    }, []);
    useEffect(() => {
        fetch(`${API_BASE}/api/seo/public/menu-footer`)
            .then((res) => res.json())
            .then((data) => {
                if (data) {
                    // Lưu cả 3 cột vào state
                    setFooterData({
                        column1: Array.isArray(data.column1) ? data.column1 : [],
                        column2: Array.isArray(data.column2) ? data.column2 : [],
                        column3: Array.isArray(data.column3) ? data.column3 : [],
                    });
                }
            })
            .catch((err) => console.error('Lỗi lấy menu-footer:', err));
    }, []);
    const formatDate = (dateStr: string) => {
        const d = new Date(dateStr);
        return {
            day: d.getDate().toString().padStart(2, '0'),
            month: (d.getMonth() + 1).toString().padStart(2, '0'),
            year: d.getFullYear(),
        };
    };

    return (
        <div className={cx('container')}>
            <header className={cx('top-header')}>
                <div className={cx('newsletter')}>
                    ĐĂNG KÝ NHẬN TIN
                    <div className={cx('email-form')}>
                        <input className={cx('input-email')} type="email" placeholder="Nhập email của bạn ở đây..." />
                        <button aria-label="Gửi email">
                            <FontAwesomeIcon className={cx('btn-email')} icon={faEnvelope} />
                        </button>
                    </div>
                </div>
            </header>

            <div className={cx('new')}>
                {/* Phần 1: TIN THEO CATEGORY */}
                <section className={cx('promo-section')}>
                    <div className={cx('section-header')}>
                        <h2>{categoryTitle.toUpperCase()}</h2>
                        <Link href="/dich-vu-sua-may-tinh-tai-nha-hoai-duc" className={cx('view-more')}>
                            XEM THÊM
                        </Link>
                    </div>
                    <div className={cx('promo-grid')}>
                        {techPosts.length > 0 ? (
                            techPosts.map((item) => {
                                const { day, month, year } = formatDate(item.createdOn);
                                // Ưu tiên slug từ API -> Nếu không có tự tạo slug -> Cuối cùng dùng ID
                                const postLink = item.slug ? `/${item.slug}` : item.title ? `/${createSlug(item.title)}` : `/${item.id}`;

                                return (
                                    <Link href={postLink} key={item.id} className={cx('promo-item')}>
                                        <div className={cx('promo-image-wrapper')}>
                                            <img src={`${API_BASE}${item.imageUrl}`} alt={item.title} />
                                            <div className={cx('promo-date')}>
                                                <div>
                                                    <span className={cx('day')}>{day}.</span>
                                                    <span className={cx('month')}>{month}</span>
                                                </div>
                                                <span className={cx('year')}>{year}</span>
                                            </div>
                                        </div>
                                        <p className={cx('promo-title')}>{item.title}</p>
                                    </Link>
                                );
                            })
                        ) : (
                            <p className={cx('loading-text')}>Đang tải bài viết...</p>
                        )}
                    </div>
                </section>

                {/* Phần 2: BÀI VIẾT MỚI NHẤT */}
                <section className={cx('blog-section')}>
                    <div className={cx('section-header')}>
                        <h2>BÀI VIẾT MỚI NHẤT</h2>
                        <Link href="/post" className={cx('view-more')}>
                            XEM THÊM
                        </Link>
                    </div>

                    <div className={cx('promo-grid')}>
                        {latestPosts.length > 0 ? (
                            latestPosts.map((post) => {
                                const { day, month, year } = formatDate(post.createdOn);
                                const postLink = post.slug ? `/${post.slug}` : `/post/${post.id}`;

                                return (
                                    <Link key={post.id} href={postLink} className={cx('promo-item')}>
                                        <div className={cx('promo-image-wrapper')}>
                                            <img src={`${API_BASE}${post.imageUrl}`} alt={post.title} />
                                            <div className={cx('promo-date')}>
                                                <div>
                                                    <span className={cx('day')}>{day}.</span>
                                                    <span className={cx('month')}>{month}</span>
                                                </div>
                                                <span className={cx('year')}>{year}</span>
                                            </div>
                                        </div>
                                        <p className={cx('promo-title')}>{post.title}</p>
                                    </Link>
                                );
                            })
                        ) : (
                            <p className={cx('loading-text')}>Đang tải bài viết mới nhất...</p>
                        )}
                    </div>
                </section>
            </div>

            <div className={cx('new-text')}>
                <section className={cx('policies')}>
                    <div className={cx('policy-item')}>
                        <span className={cx('policy-icon')}>
                            <FontAwesomeIcon icon={faTruckFast} />
                        </span>
                        <div>
                            <strong>GIAO HÀNG TOÀN QUỐC</strong>
                            <p>Giao Hàng Trước Trả Tiền Sau COD</p>
                        </div>
                    </div>
                    <div className={cx('policy-item')}>
                        <span className={cx('policy-icon')}>
                            <FontAwesomeIcon icon={faArrowsRotate} />
                        </span>
                        <div>
                            <strong>ĐỔI TRẢ DỄ DÀNG</strong>
                            <p>Đổi Mới Trong 30 Ngày Đầu</p>
                        </div>
                    </div>
                    <div className={cx('policy-item')}>
                        <span className={cx('policy-icon')}>
                            <FontAwesomeIcon icon={faSackDollar} />
                        </span>
                        <div>
                            <strong>THANH TOÁN TIỆN LỢI</strong>
                            <p>Tiền Mặt, Chuyển Khoản, Trả Góp 0%</p>
                        </div>
                    </div>
                    <div className={cx('policy-item')}>
                        <span className={cx('policy-icon')}>
                            <FontAwesomeIcon icon={faPhone} />
                        </span>
                        <div>
                            <strong>HỖ TRỢ NHIỆT TÌNH</strong>
                            <p>Tư Vấn Miễn Phí 1800.632</p>
                        </div>
                    </div>
                </section>
            </div>

            <footer className={cx('footer')}>
                <div className={cx('footer-top')}>
                    <div className={cx('logo')}>
                        <Link href="/">
                            <Image src={logo} alt="Logo" />
                        </Link>
                        <ul>
                            <li>
                                VPGD & Showroom: Số 11 Ngã Tư , Sơn Đồng , Hoài Đức, Hà Nội
                                <a
                                    href="https://www.google.com/maps/place/Trung+T%C3%A2m+M%C3%A1y+T%C3%ADnh+B%E1%BA%A3o+T%C3%ADn/@21.0471656,105.7016402,
                                17z/data=!3m1!4b1!4m5!3m4!1s0x3134543dadb27623:0x81002ff7d5371b51!8m2!3d21.047184!4d105.
                                7038315?hl=vi-VN"
                                >
                                    (xem bản đồ)
                                </a>
                            </li>
                            <li>Email: maytinhhtc1@gmail.com</li>
                            <li>Thời gian mở cửa: 8h00 - 21h00 hàng ngày</li>
                        </ul>
                        <div className={cx('logo-contact')}>
                            <a href="https://web.facebook.com/banmaytinhhoaiduc?_rdc=1&_rdr#" target="_blank">
                                <i className="fab fa-facebook"></i>
                            </a>
                            <a href="https://x.com/dung_o18145" target="_blank">
                                <i className="fab fa-twitter"></i>
                            </a>
                            <a href="https://www.youtube.com/channel/UCk-H2MRikZN6USaC0cUnQQQ" target="_blank">
                                <i className="fab fa-youtube"></i>
                            </a>
                            <a href="#">
                                <i className="fa fa-users"></i>
                            </a>
                        </div>
                    </div>
                    <div className={cx('account')}>
                        <div className={cx('account-item')}>
                            <div className={cx('account-info')}>
                                <h3>TÀI KHOẢN CỦA TÔI</h3>
                                <ul>
                                    <li>Kinh doanh PC: 0933.666.982 - Mr Hùng</li>
                                    <li>Kinh doanh Laptop: 0332.111118 - Mr Tín</li>
                                    <li>Chăm sóc khách hàng: 0974.697.439</li>
                                    <li>Kỹ thuật: 0858.866.962</li>
                                </ul>
                            </div>
                            <div className={cx('contact')}>
                                <h3>LIÊN HỆ</h3>
                                <ul>
                                    {footerData.column1.map((topic) => (
                                        <li key={topic.Id}>
                                            <Link href={`/${topic.Slug || topic.Id}`}>{topic.Title}</Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                        <div className={cx('account-item-tt')}>
                            <div className={cx('account-item-tt-text')}>
                                <MomoIcon />
                                <ZaloPayIcon />
                                <ApplePayIcon />
                            </div>
                            <div>
                                <a href="http://online.gov.vn/Home/WebDetails/139271?AspxAutoDetectCookieSupport=1">
                                    <Image src={haha} alt="logo" width={200} height={70} />
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Foofer;
