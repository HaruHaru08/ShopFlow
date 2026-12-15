import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './HomePage.css';

export default function HomePage() {
  const [products, setProducts] = useState<Array<{ id: number; name: string; price: number; image: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        // TODO F18: Replace with actual GET /products API call
        // const res = await apiGet('/products');
        // For now, mock data structure:
        const mockProducts = [
          { id: 1, name: 'Áo thun cotton', price: 150000, image: '/assets/figma/product-1.svg' },
          { id: 2, name: 'Quần jeans slim', price: 250000, image: '/assets/figma/product-2.svg' },
          { id: 3, name: 'Giày sneaker', price: 350000, image: '/assets/figma/product-3.svg' },
        ];
        setProducts(mockProducts);
        setError(null);
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : 'Lấy sản phẩm thất bại'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  if (loading) {
    return <div><p>Đang tải sản phẩm...</p></div>;
  }

  if (error) {
    return <div><p style={{ color: 'red' }}>{error}</p></div>;
  }

  return (
    <section className="home-page">
      <div className="home-container">
        <h1>ShopFlow</h1>
        <p>Cửa hàng trực tuyến hàng đầu</p>

        <div className="home-products">
          {products.length === 0 && (
            <p>Chưa có sản phẩm nào</p>
          )}
          {products.map((product) => (
            <div key={product.id} className="product-card">
              <img
                src={product.image}
                alt={product.name}
                className="product-image"
              />
              <div className="product-info">
                <h3 className="product-name">{product.name}</h3>
                <p className="product-price">{product.price.toLocaleString(
                  'vi-VN'
                )} ₫</p>
              </div>
              <Link to={`/products/${product.id}`} className="product-link">
                Xem chi tiết
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}