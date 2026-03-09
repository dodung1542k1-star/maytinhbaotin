import styles from './Post.module.scss';
import classNames from 'classnames/bind';
import MainpPost from '~/components/post/mainpost/page';
import PostHeader from '~/components/post/headerpost/page';
import Footerpost from '~/components/post/fooferpost/page';
const cx = classNames.bind(styles);
function Post() {
    return (
        <div className={cx('waper')}>
            <div className={cx('container')}>
                <PostHeader />
                <main>
                    <MainpPost />
                </main>
                <Footerpost />
            </div>
        </div>
    );
}
export default Post;
