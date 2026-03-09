export default function PostFooter({ data }: { data: any }) {
    // Nếu không có data, hiển thị thông báo thay vì để crash web
    if (!data) return <div className="container p-10">Đang tải dữ liệu...</div>;

    return (
        <div className="container" style={{ padding: '50px 15px', maxWidth: '1000px', margin: '0 auto' }}>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '20px', fontWeight: 'bold' }}>{data.Title || data.title}</h1>
            <hr />
            <div style={{ marginTop: '30px', lineHeight: '1.8', fontSize: '2rem' }} dangerouslySetInnerHTML={{ __html: data.Body || data.body || '' }} />
        </div>
    );
}
