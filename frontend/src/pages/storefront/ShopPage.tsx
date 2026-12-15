import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import './ShopPage.css';

export default function ShopPage() {
  const { id } = useParams<{ id: string }>();
  const [shop, setShop] = useState<{
    id: number;
    name: string;
    description: string;
    owner: string;
    rating: number;
    image: string;
  } | null>(null);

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
    const fetchShopData = async () => {
      try {
        setLoading(true);
        // TODO F08: Replace with actual API calls
        // const shopRes = await apiGet(`/shops/${id}`);
        // const productsRes = await apiGet(`/shops/${id}/products`);
        // Mock data:
        const mockShop = {
          id: Number(id) || 1,
          name: 'Cửa hàng ABC',
          description: 'Cửa hàng cung cấp các sản phẩm chất lượng tốt',
          owner: 'Nguyễn Văn A',
          rating: 4.5,
          image: '/assets/figma/shop-image.svg',
        };
        setShop(mockShop);
        // Mock products
        const mockProducts = [
          {
            id: 1,
            name: 'Áo thun cotton',
            price: 150000,
            image: '/assets/figma/product-1.svg',
            sku: 'SKU-001',
          },
          {
            id: 2,
            name: 'Quần jeans slim',
            price: 250000,
            image: '/assets/figma/product-2.svg',
            sku: 'SKU-002',
          },
        ];
        setProducts(mockProducts);
        setError(null);
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : 'Lấy dữ liệu shop thất bại'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchShopData();
  }, [id]);

  if (loading) {
    return <div><p>Đang tải dữ liệu...</p></div>;
  }

  if (error) {
    return <div><p style={{ color: 'red' }}>{error}</p></div>;
  }

  if (!shop) {
    return <div><p>Cửa hàng không tìm thấy</p></div>;
  }

  return (
    <section className="shop-page">
      <div className="shop-page-container">
        <div className="shop-header">
          <img
            src={shop?.image || '/assets/figma/shop-image.svg'}
            alt={shop?.name}
            className="shop-header-image"
          />
          <div className="shop-header-info">
            <h1>{shop?.name}</h1>
            <p className="shop-rating">
              {shop?.rating}/5 ⭐
            </p>
            <p className="shop-owner">Nhà shop: {shop?.owner}</p>
          </div>
        </div>

        <div className="shop-description">
          <p>{shop?.description}</p>
        </div>

        <div className="shop-products">
          <h2>Sản phẩm của shop</h2>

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