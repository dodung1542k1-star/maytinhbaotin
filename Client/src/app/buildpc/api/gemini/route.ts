import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { parts, totalPrice } = await req.json();
        
        // 1. Kiểm tra API Key
        const apiKey = process.env.GEMINI_API_KEY; 
        if (!apiKey) {
            return NextResponse.json({ advice: "Chưa cấu hình API Key trong file .env.local!" }, { status: 500 });
        }

        /**
         * 2. Cấu hình Model:
         * Dựa trên ảnh của bạn, model mới nhất là 'gemini-3-flash-preview'.
         * Chúng ta sẽ ưu tiên nó, nếu không được sẽ dùng 'gemini-1.5-flash'.
         */
        const modelName = "gemini-3-flash-preview"; 
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: `Bạn là chuyên gia build PC. Linh kiện: ${parts}. Tổng giá: ${totalPrice.toLocaleString()} VNĐ. Hãy nhận xét ngắn gọn độ tương thích và hiệu năng bằng tiếng Việt.`
                    }]
                }]
            })
        });

        const data = await response.json();

        // 3. Xử lý các mã lỗi phổ biến
        if (!response.ok) {
            console.error("Chi tiết lỗi từ Google:", data);
            
            // Lỗi quá tải (Rate Limit)
            if (response.status === 429) {
                return NextResponse.json({ 
                    advice: "Hệ thống AI đang bận (quá nhiều yêu cầu). Bạn vui lòng đợi khoảng 1 phút rồi thử lại nhé!" 
                }, { status: 429 });
            }

            // Lỗi không tìm thấy model
            if (response.status === 404) {
                return NextResponse.json({ 
                    advice: "Model 'gemini-3-flash-preview' chưa khả dụng với Key này. Hãy thử đổi modelName thành 'gemini-1.5-flash' trong code." 
                }, { status: 404 });
            }

            return NextResponse.json({ 
                advice: `Lỗi AI: ${data.error?.message || "Không xác định"}` 
            }, { status: response.status });
        }

        // 4. Trả kết quả thành công
        if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
            const aiText = data.candidates[0].content.parts[0].text;
            return NextResponse.json({ advice: aiText });
        } else {
            return NextResponse.json({ advice: "AI không có phản hồi phù hợp cho cấu hình này." });
        }

    } catch (error: any) {
        console.error("LỖI HỆ THỐNG:", error.message);
        return NextResponse.json({ advice: "Lỗi Server: " + error.message }, { status: 500 });
    }
}