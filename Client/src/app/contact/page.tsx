import classNames from 'classnames/bind';
import styles from './contact.module.scss';

const cx = classNames.bind(styles);

function ContactPage() {
    return (
        <div className={cx('wrapper')}>
            <div className={cx('map-wrapper')}>
                <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d598.9600669450383!2d105.7031096009288!3d21.04757006193965!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3134543dadb27623%3A0x81002ff7d5371b51!2zTcOheSBUw61uaCBC4bqjbyBUw61u!5e0!3m2!1sen!2s!4v1768978392507!5m2!1sen!2s"
                    width="1400px" // Đổi thành 100% để tự co giãn theo khung chứa
                    height="450"
                    style={{ border: 0 }} // Trong React/Next.js style phải là Object
                    allowFullScreen={true}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Bản đồ Bảo Tín Computer"
                ></iframe>
            </div>
            <div className={cx('container')}>
                {/* LEFT */}
                <div className={cx('left')}>
                    <h2 className={cx('title')}>Thông Tin Liên Hệ</h2>

                    <div className={cx('infoItem')}>
                        <span className={cx('icon')}>🏠</span>
                        <span>Địa chỉ: Số 11 - Ngã tư - Sơn Đồng - Hoài Đức - Hà Nội</span>
                    </div>

                    <div className={cx('infoItem')}>
                        <span className={cx('icon')}>📞</span>
                        <span>Điện thoại: 0933.666.982</span>
                    </div>

                    <div className={cx('infoItem')}>
                        <span className={cx('icon')}>✉️</span>
                        <span>Email: maytinhhtc1@gmail.com</span>
                    </div>
                </div>

                {/* RIGHT */}
                <div className={cx('right')}>
                    <h2 className={cx('title')}>Biểu Mẫu Liên Hệ</h2>

                    <div className={cx('formGroup')}>
                        <label>Họ và tên:</label>
                        <input type="text" placeholder="Nhập họ và tên của bạn." />
                    </div>

                    <div className={cx('formGroup')}>
                        <label>Email:</label>
                        <input type="email" placeholder="Nhập email của bạn." />
                    </div>

                    <div className={cx('formGroup')}>
                        <label>Tiêu đề:</label>
                        <input type="text" placeholder="Nhập vào tiêu đề." />
                    </div>

                    <div className={cx('formGroup')}>
                        <label>Yêu cầu:</label>
                        <textarea placeholder="Nhập yêu cầu của bạn." />
                    </div>

                    <button className={cx('btnSubmit')}>Gửi Đi</button>
                </div>
            </div>
        </div>
    );
}

export default ContactPage;
