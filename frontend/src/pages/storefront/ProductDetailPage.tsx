import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import './ProductDetailPage.css';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<{
    id: number;
    name: string;
    price: number;
    image: string;
    sku: string;
    description: string;
    colors: string[];
    sizeOptions: string[];
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        // TODO F20: Replace with actual API call: GET /products/:id
        // const res = await apiGet(`/products/${id}`);
        // Mock data:
        const mockProduct = {
          id: Number(id) || 1,
          name: 'Áo thun cotton Organic',
          price: 150000,
          image: '/assets/figma/product-1.svg',
          sku: 'SKU-001',
          description: 'Áo thun cotton 100%, thoáng khí, màu sắc bền vững.',
          colors: ['Trắng', 'Den', 'Xám'],
          sizeOptions: ['S', 'M', 'L', 'XL'],
        };
        setProduct(mockProduct);
        setError(null);
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : 'Lấy thông tin sản phẩm thất bại'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) {
    return <div><p>Đang tải sản phẩm...</p></div>;
  }

  if (error) {
    return <div><p style={{ color: 'red' }}>{error}</p></div>;
  }

  if (!product) {
    return <div><p>Sản phẩm không tìm thấy</p></div>;
  }

  return (
    <section className="product-detail-page">
      <div className="product-detail-container">
        <div className="product-detail-images">
          <img
            src={product.image}
            alt={product.name}
            className="product-detail-main-image"
          />
          <div className="product-detail-thumbnails">
            {product.colors.map((color, index) => (
              <div
                key={index}
                className="product-detail-thumbnail"
                style={{ backgroundColor: getColorHex(color) }}
              />
            ))}
          </div>
        </div>

        <div className="product-detail-info">
          <h1 className="product-detail-name">{product.name}</h1>
          <p className="product-detail-sku">SKU: {product.sku}</p>
          <p className="product-detail-description">
            {product.description}
          </p>

          <div className="product-detail-colors">
            <h4>Màu</h4>
            {product.colors.map((color, index) => (
              <span
                key={index}
                className="product-detail-color-swatch"
                style={{ backgroundColor: getColorHex(color) }}
              >
                {color}
              </span>
            ))}
          </div>

          <div className="product-detail-sizes">
            <h4>Kích cỡ</h4>
            {product.sizeOptions.map((size) => (
              <span key={size} className="product-detail-size-badge">{size}</span>
            ))}
          </div>

          <div className="product-detail-price">
            <span>{product.price.toLocaleString('vi-VN')} ₫</span>
          </div>

          <button
            className="product-detail-add-btn"
            onClick={() => alert('Đã thêm vào giỏ hàng')}
          >
            Thêm vào giỏ
          </button>

          <Link to="/" className="product-detail-back-link">
            ← Quay lại sản phẩm
          </Link>
        </div>
      </div>
    </section>
  );
}

function getColorHex(color: string): string {
  const colorMap: Record<string, string> = {
    Trắng: '#ffffff',
    Den: '#2c3e50',
    Xám: '#6c757d',
    'Đỏ': '#e74c3c',
    'Xanh': '#2ecc71',
  };
  return colorMap[color] || '#cccccc';
}