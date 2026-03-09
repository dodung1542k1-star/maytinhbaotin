import ProductBottom from './productfoofer/Page';
import ProductMain from './productmain/page';
import ProductTop from './producttop/page';
import styles from './productpage.module.scss';
import classNames from 'classnames/bind';

const cx = classNames.bind(styles);

interface ProductPageProps {
    product: any;
}

export default function ProductPage({ product }: ProductPageProps) {
    return (
        <div className={cx('product-detail')}>
            <ProductTop product={product} />
            <div className={cx('product-description')}>
                <ProductMain product={product} />
                <ProductBottom product={product} />
            </div>
        </div>
    );
}
