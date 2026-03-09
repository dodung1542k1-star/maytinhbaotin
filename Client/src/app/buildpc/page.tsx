'use client';
import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import classNames from 'classnames/bind';
import styles from './build.module.scss';
import ModalBuildPC from './modulepc/page';
import { Category, Product, FilterCriteria } from './types';

const cx = classNames.bind(styles);

const CATEGORIES: Category[] = [
    { id: '101', name: 'Bộ vi xử lý (CPU)', icon: 'bi-cpu' },
    { id: '82', name: 'Bo mạch chủ (Mainboard)', icon: 'bi-motherboard' },
    { id: '77', name: 'Bộ nhớ trong (RAM)', icon: 'bi-memory' },
    { id: '88', name: 'Card đồ họa (VGA)', icon: 'bi-gpu-card' },
    { id: '93', name: 'Ổ cứng SSD', icon: 'bi-hdd-fill' },
    { id: '99', name: 'Nguồn máy tính (PSU)', icon: 'bi-lightning-charge' },
    { id: '167', name: 'Vỏ máy tính (Case)', icon: 'bi-pc-display' },
];

function BuildPC() {
    const [selectedParts, setSelectedParts] = useState<Record<string, Product>>({});
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeCategory, setActiveCategory] = useState<Category | null>(null);
    const [filterCriteria, setFilterCriteria] = useState<FilterCriteria>({});

    // ===== CHAT STATE =====
    const [messages, setMessages] = useState<{ role: 'user' | 'ai'; content: string }[]>([]);
    const [inputMessage, setInputMessage] = useState('');
    const [loadingAI, setLoadingAI] = useState(false);
    const chatEndRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loadingAI]);

    const handleSelectProduct = (product: Product) => {
        if (activeCategory) {
            setSelectedParts((prev) => ({ ...prev, [activeCategory.id]: product }));
        }
        setIsModalOpen(false);
    };

    const totalPrice = Object.values(selectedParts).reduce((acc, p) => acc + p.price, 0);

    const handleSendMessage = async () => {
        if (!inputMessage.trim()) return;

        const userMsg = inputMessage;
        setMessages((prev) => [...prev, { role: 'user', content: userMsg }]);
        setInputMessage('');
        setLoadingAI(true);

        try {
            const partsName = Object.values(selectedParts)
                .map((p) => p.name)
                .join(', ');

            const res = await axios.post('/buildpc/api/gemini', {
                message: userMsg,
                parts: partsName,
                totalPrice,
            });

            setMessages((prev) => [...prev, { role: 'ai', content: res.data.advice }]);
        } catch {
            setMessages((prev) => [...prev, { role: 'ai', content: 'AI đang bận 😅' }]);
        } finally {
            setLoadingAI(false);
        }
    };

    return (
        <div className={cx('wrapper')}>
            <h2 className="text-center mb-4">XÂY DỰNG CẤU HÌNH MÁY TÍNH</h2>

            <div className={cx('mainLayout')}>
                {/* ===== CHAT BÊN TRÁI ===== */}
                <div className={cx('chatSection')}>
                    <h5>🤖 hỏi ý kiến AI</h5>

                    <div className={cx('chatWindow')}>
                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                className={cx('chatMessage', {
                                    user: msg.role === 'user',
                                    ai: msg.role === 'ai',
                                })}
                            >
                                {msg.content}
                            </div>
                        ))}

                        {loadingAI && <div className={cx('chatMessage', 'ai')}>AI đang trả lời...</div>}

                        <div ref={chatEndRef} />
                    </div>

                    <div className={cx('chatInput')}>
                        <input type="text" placeholder="Nhập câu hỏi..." value={inputMessage} onChange={(e) => setInputMessage(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()} />
                        <button onClick={handleSendMessage}>Gửi</button>
                    </div>
                </div>

                {/* ===== BUILD TABLE BÊN PHẢI ===== */}
                <div className={cx('buildSection')}>
                    <table className={cx('buildTable')}>
                        <thead>
                            <tr>
                                <th>Linh kiện</th>
                                <th>Sản phẩm đã chọn</th>
                                <th>Giá</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {CATEGORIES.map((cat) => (
                                <tr key={cat.id}>
                                    <td>
                                        <strong>{cat.name}</strong>
                                    </td>
                                    <td>
                                        {selectedParts[cat.id] ? (
                                            <div className="d-flex align-items-center gap-2">
                                                <img src={selectedParts[cat.id].image} width="40" alt="" />
                                                <span>{selectedParts[cat.id].name}</span>
                                            </div>
                                        ) : (
                                            'Chưa chọn linh kiện'
                                        )}
                                    </td>
                                    <td>{selectedParts[cat.id]?.price.toLocaleString() || 0}đ</td>
                                    <td className={cx('actionCell')}>
                                        <button
                                            className={cx('actionBtn')}
                                            onClick={() => {
                                                setActiveCategory(cat);
                                                setIsModalOpen(true);
                                            }}
                                        >
                                            {selectedParts[cat.id] ? 'Thay đổi' : 'Chọn'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className={cx('totalBox')}>
                        Tổng tiền: <strong>{totalPrice.toLocaleString()}đ</strong>
                    </div>
                </div>
            </div>

            {isModalOpen && <ModalBuildPC activeCategory={activeCategory} filterCriteria={filterCriteria} onClose={() => setIsModalOpen(false)} onSelect={handleSelectProduct} />}
        </div>
    );
}

export default BuildPC;
