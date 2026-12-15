import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function ShopProductsPage() {
  const [products, setProducts] = useState<Array<{
    id: number;
    name: string;
    sku: string;
    price: number;
    image: string;
    stock: number;
    category: string;
  }>>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        // TODO F10/F11: Replace with actual API call: GET /products/shop
        // const res = await apiGet('/products/shop');
        // Mock data:
        const mockProducts = [
          {
            id: 1,
            name: 'Áo thun cotton Organic',
            sku: 'SKU-001',
            price: 150000,
            image: '/assets/figma/product-1.svg',
            stock: 45,
            category: 'Áo thun',
          },
          {
            id: 2,
            name: 'Quần jeans slim fit',
            sku: 'SKU-002',
            price: 250000,
            image: '/assets/figma/product-2.svg',
            stock: 30,
            category: 'Quần jeans',
          },
          {
            id: 3,
            name: 'Quần short thể thao',
            sku: 'SKU-003',
            price: 180000,
            image: '/assets/figma/product-3.svg',
            stock: 60,
            category: 'Thể thao',
          },
          {
            id: 4,
            name: 'Áo khoác den nam',
            sku: 'SKU-004',
            price: 450000,
            image: '/assets/figma/product-4.svg',
            stock: 15,
            category: 'Áo khoác',
          },
          {
            id: 5,
            name: 'Túi xách da',
            sku: 'SKU-005',
            price: 320000,
            image: '/assets/figma/product-5.svg',
            stock: 20,
            category: 'Phụ kiện',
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
    <section className="shop-products-page">
      <div className="shop-products-container">
        <h1>Sản phẩm của shop</h1>

        <div className="products-toolbar">
          <Link to="/shop/products/register" className="btn-add-product">
            Thêm sản phẩm mới
          </Link>
          <div className="products-count">
            {products.length} sản phẩm
          </div>
        </div>

        <div className="products-grid">
          {products.length === 0 && (
            <p>Chưa có sản phẩm nào</p>
          )}
          {products.map((product) => (
            <div key={product.id} className="product-card">
              <div className="product-image-wrapper">
                <img
                  src={product.image}
                  alt={product.name}
                  className="product-card-image"
                />
              </div>
              <div className="product-info">
                <h3 className="product-card-name">{product.name}</h3>
                <p className="product-card-sku">SKU: {product.sku}</p>
                <p className="product-card-category">{product.category}</p>
                <div className="product-card-stock">
                  {product.stock > 0 ? 'Còn hàng' : 'Hết hàng'}
                </div>
                <p className="product-card-price">
                  {product.price.toLocaleString('vi-VN')} ₫
                </p>
              </div>
              <Link
                to={`/shop/products/${product.id}`}
                className="product-card-link"
              >
                Xem chi tiết
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}