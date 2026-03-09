'use client';
import { useEffect } from 'react';

declare global {
    interface Window {
        FB: any;
        fbAsyncInit: any;
    }
}

interface Props {
    url: string;
    postId?: string | number;
}

export default function FacebookComments({ url, postId }: Props) {
    useEffect(() => {
        window.fbAsyncInit = function () {
            window.FB.init({
                appId: 'YOUR_APP_ID_CUA_BAN', // Thay ID App của bạn vào đây
                xfbml: true,
                version: 'v19.0',
                status: true,
                cookie: true,
            });

            // Lắng nghe sự kiện người dùng bình luận
            window.FB.Event.subscribe('comment.create', function (response: any) {
                // Chỉ gọi getAuthResponse khi trang là HTTPS
                if (window.location.protocol === 'https:') {
                    const authResponse = window.FB.getAuthResponse();
                    if (authResponse) {
                        handleSyncUser(authResponse.accessToken);
                    }
                } else {
                    console.error('Facebook yêu cầu HTTPS để lấy Token. Vui lòng dùng https://localhost hoặc Ngrok.');
                    // Bạn có thể hiển thị một thông báo cho chính mình ở đây
                    alert('Tính năng đồng bộ User chỉ chạy trên HTTPS!');
                }
            });
        };

        // Load SDK
        if (!document.getElementById('facebook-jssdk')) {
            const script = document.createElement('script');
            script.id = 'facebook-jssdk';
            script.src = 'https://connect.facebook.net/vi_VN/sdk.js';
            script.async = true;
            script.defer = true;
            document.body.appendChild(script);
        } else if (window.FB) {
            window.FB.XFBML.parse();
        }
    }, [url]);

    const handleSyncUser = async (accessToken: string) => {
        try {
            // 1. Lấy thông tin từ FB
            const fbRes = await fetch(`https://graph.facebook.com/me?fields=id,name,email,picture&access_token=${accessToken}`);
            const userData = await fbRes.json();

            // 2. Gửi về Server của bạn
            await fetch('http://localhost:8080/api/post/sync-comment', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    postId: postId,
                    fbUserId: userData.id,
                    fullName: userData.name,
                    email: userData.email,
                    avatar: userData.picture?.data?.url,
                    commentText: 'Đã bình luận trên Facebook',
                }),
            });
            console.log('Đã đồng bộ user!');
        } catch (err) {
            console.error('Lỗi sync:', err);
        }
    };

    return (
        <>
            <div id="fb-root"></div>
            <div className="fb-comments" data-href={url} data-width="100%" data-numposts="5"></div>
        </>
    );
}
