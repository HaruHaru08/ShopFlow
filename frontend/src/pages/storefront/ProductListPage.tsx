import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './ProductListPage.css';

export default function ProductListPage() {
  const [products, setProducts] = useState<Array<{
    id: number;
    name: string;
    price: number;
    image: string;
    sku: string;
  }>>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        // TODO F19: Replace with actual API call: GET /products
        // const res = await apiGet('/products');
        // Mock data for now:
        const mockProducts = [
          {
            id: 1,
            name: 'Áo thun cotton Organic',
            price: 150000,
            image: '/assets/figma/product-1.svg',
            sku: 'SKU-001',
          },
          {
            id: 2,
            name: 'Quần jeans slim fit',
            price: 250000,
            image: '/assets/figma/product-2.svg',
            sku: 'SKU-002',
          },
          {
            id: 3,
            name: 'Quần short thể thao',
            price: 180000,
            image: '/assets/figma/product-3.svg',
            sku: 'SKU-003',
          },
          {
            id: 4,
            name: 'Áo khoác den nam',
            price: 450000,
            image: '/assets/figma/product-4.svg',
            sku: 'SKU-004',
          },
        ];
        setProducts(mockProducts);
        setError(null);
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : 'Lấy danh sách sản phẩm thất bại'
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
    <section className="product-list-page">
      <div className="product-list-container">
        <h1>Sản phẩm</h1>

        <div className="product-grid">
          {products.length === 0 && (
            <p>Chưa có sản phẩm nào</p>
          )}
          {products.map((product) => (
            <div key={product.id} className="product-item">
              <Link
                to={`/products/${product.id}`}
                className="product-item-link"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="product-item-image"
                />
                <div className="product-item-info">
                  <h3 className="product-item-name">{product.name}</h3>
                  <p className="product-item-sku">SKU: {product.sku}</p>
                  <p className="product-item-price">
                    {product.price.toLocaleString('vi-VN')} ₫
                  </p>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}