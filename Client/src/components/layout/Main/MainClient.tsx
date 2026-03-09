'use client';
import  { useEffect, useState } from 'react';
import CategorySlider from './CategorySlider';

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

const MainClient = () => {
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHomeData = async () => {
            try {
                const response = await fetch(`${API_BASE}/api/home/categories-products`);
                const result = await response.json();

                if (result.success) {
                    if (result.data.length > 0 && result.data[0].products?.length > 0) {
                        const firstProduct = result.data[0].products[0];
                    } else {
                        console.warn('⚠️ Không tìm thấy sản phẩm nào trong các danh mục.');
                    }

                    setCategories(result.data);
                }
            } catch (error) {
                console.error('❌ Lỗi kết nối API:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchHomeData();
    }, []);
    if (loading) return <div>Đang tải dữ liệu trang chủ...</div>;

    return (
        <main>
            {categories.map((cat) => (
                <CategorySlider key={cat.Id} category={cat} />
            ))}
        </main>
    );
};

export default MainClient;
