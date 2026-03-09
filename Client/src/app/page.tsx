import Footer from '~/components/layout/Foofer/Foofer';
import Header from '~/components/layout/Header/Header';
import Main from '~/components/layout/Main/page';
import Slider from '~/components/layout/Sidebar/Sider';
import classNames from 'classnames/bind';
import styles from './Home.module.scss';
const cx = classNames.bind(styles);
export default function Home() {
    return (
        <div>
            <Header />
            <div className={cx('container')}>
                <Slider />
                <div className={cx('sidebar')}>
                    <Main />
                </div>
            </div>
            <Footer />
        </div>
    );
}
