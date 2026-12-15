import { useState, useEffect } from 'react';
import './ShopReportsPage.css';

type RevenueStat = {
  month: string;
  revenue: number;
  orders: number;
  profit: number;
};

type TopProduct = {
  id: number;
  name: string;
  category: string;
  sold: number;
  revenue: number;
};

type CommissionStat = {
  totalCommission: number;
  pendingCommission: number;
  paidCommission: number;
  commissionRate: number;
};

export default function ShopReportsPage() {
  const [revenueStats, setRevenueStats] = useState<RevenueStat[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [commission, setCommission] = useState<CommissionStat>({
    totalCommission: 0,
    pendingCommission: 0,
    paidCommission: 0,
    commissionRate: 10,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'revenue' | 'products' | 'commission'>('revenue');

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        // TODO F39/F41/F42: Replace with actual API calls:
        // GET /shop/reports/revenue, GET /shop/reports/top-products, GET /shop/reports/commission
        // const res = await apiGet('/shop/reports/revenue');
        // Mock data:
        setRevenueStats([
          { month: '01/2024', revenue: 45000000, orders: 120, profit: 13500000 },
          { month: '02/2024', revenue: 52000000, orders: 145, profit: 15600000 },
          { month: '03/2024', revenue: 48000000, orders: 130, profit: 14400000 },
          { month: '04/2024', revenue: 61000000, orders: 170, profit: 18300000 },
          { month: '05/2024', revenue: 58000000, orders: 160, profit: 17400000 },
          { month: '06/2024', revenue: 72000000, orders: 200, profit: 21600000 },
        ]);
        setTopProducts([
          { id: 1, name: 'Áo thun cotton Organic', category: 'Áo thun', sold: 240, revenue: 36000000 },
          { id: 2, name: 'Quần jeans slim fit', category: 'Quần jeans', sold: 180, revenue: 45000000 },
          { id: 3, name: 'Quần short thể thao', category: 'Thể thao', sold: 150, revenue: 27000000 },
          { id: 4, name: 'Áo khoác den nam', category: 'Áo khoác', sold: 90, revenue: 40500000 },
          { id: 5, name: 'Túi xách da', category: 'Phụ kiện', sold: 60, revenue: 19200000 },
        ]);
        setCommission({
          totalCommission: 15600000,
          pendingCommission: 4200000,
          paidCommission: 11400000,
          commissionRate: 10,
        });
        setError(null);
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : 'Lấy dữ liệu báo cáo thất bại'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const totalRevenue = revenueStats.reduce((sum, r) => sum + r.revenue, 0);
  const totalOrders = revenueStats.reduce((sum, r) => sum + r.orders, 0);
  const totalProfit = revenueStats.reduce((sum, r) => sum + r.profit, 0);

  if (loading) {
    return <div className="shop-reports-loading">Đang tải báo cáo...</div>;
  }

  if (error) {
    return <div className="shop-reports-error">{error}</div>;
  }

  return (
    <section className="shop-reports-page">
      <div className="shop-reports-container">
        <div className="shop-reports-header">
          <h1>Báo cáo (F39/F41/F42)</h1>
          <p className="shop-reports-subtitle">
            Theo dõi doanh thu, sản phẩm bán chạy và hoa hồng của shop
          </p>
        </div>

        {/* Tabs */}
        <div className="shop-reports-tabs">
          <button
            type="button"
            className={`shop-reports-tab ${activeTab === 'revenue' ? 'active' : ''}`}
            onClick={() => setActiveTab('revenue')}
          >
            Doanh thu (F42)
          </button>
          <button
            type="button"
            className={`shop-reports-tab ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            Sản phẩm bán chạy (F41)
          </button>
          <button
            type="button"
            className={`shop-reports-tab ${activeTab === 'commission' ? 'active' : ''}`}
            onClick={() => setActiveTab('commission')}
          >
            Hoa hồng (F39)
          </button>
        </div>

        {/* Revenue Tab */}
        {activeTab === 'revenue' && (
          <>
            <div className="shop-reports-summary">
              <div className="summary-card">
                <div className="summary-value">
                  {totalRevenue.toLocaleString('vi-VN')} ₫
                </div>
                <div className="summary-label">Tổng doanh thu</div>
              </div>
              <div className="summary-card">
                <div className="summary-value">{totalOrders}</div>
                <div className="summary-label">Tổng đơn hàng</div>
              </div>
              <div className="summary-card">
                <div className="summary-value">
                  {totalProfit.toLocaleString('vi-VN')} ₫
                </div>
                <div className="summary-label">Lợi nhuận gộp</div>
              </div>
            </div>

            <div className="shop-reports-chart-wrapper">
              <h2>Doanh thu theo tháng</h2>
              <div className="shop-reports-chart">
                {revenueStats.map((stat) => {
                  const pct = (stat.revenue / totalRevenue) * 100;
                  return (
                    <div key={stat.month} className="shop-reports-chart-item">
                      <div className="shop-reports-chart-label">{stat.month}</div>
                      <div className="shop-reports-chart-bar">
                        <div
                          className="shop-reports-chart-bar-fill"
                          style={{
                            height: `${pct}%`,
                            background: 'var(--accent, #aa3bff)',
                          }}
                        />
                      </div>
                      <div className="shop-reports-chart-value">
                        {stat.revenue.toLocaleString('vi-VN')} ₫
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          <>
            <h2>Sản phẩm bán chạy</h2>
            <div className="shop-reports-table-wrapper">
              <table className="shop-reports-table">
                <thead>
                  <tr>
                    <th>Sản phẩm</th>
                    <th>Danh mục</th>
                    <th>Số lượng bán</th>
                    <th>Doanh thu</th>
                    <th>Tỷ lệ</th>
                  </tr>
                </thead>
                <tbody>
                  {topProducts.map((product) => {
                    const pct = ((product.revenue / totalRevenue) * 100).toFixed(1);
                    return (
                      <tr key={product.id} className="shop-reports-product-row">
                        <td className="shop-reports-product-name">{product.name}</td>
                        <td className="shop-reports-product-category">
                          {product.category}
                        </td>
                        <td className="shop-reports-product-sold">
                          {product.sold}
                        </td>
                        <td className="shop-reports-product-revenue">
                          {product.revenue.toLocaleString('vi-VN')} ₫
                        </td>
                        <td className="shop-reports-product-pct">{pct}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Commission Tab */}
        {activeTab === 'commission' && (
          <>
            <div className="shop-reports-summary">
              <div className="summary-card">
                <div className="summary-value">
                  {commission.totalCommission.toLocaleString('vi-VN')} ₫
                </div>
                <div className="summary-label">Tổng hoa hồng</div>
              </div>
              <div className="summary-card">
                <div className="summary-value">
                  {commission.pendingCommission.toLocaleString('vi-VN')} ₫
                </div>
                <div className="summary-label">Hoa hồng chờ thanh toán</div>
              </div>
              <div className="summary-card">
                <div className="summary-value">
                  {commission.paidCommission.toLocaleString('vi-VN')} ₫
                </div>
                <div className="summary-label">Hoa hồng đã thanh toán</div>
              </div>
              <div className="summary-card">
                <div className="summary-value">{commission.commissionRate}%</div>
                <div className="summary-label">Tỷ lệ hoa hồng</div>
              </div>
            </div>

            <div className="shop-reports-commission-detail">
              <h2>Chi tiết hoa hồng</h2>
              <div className="shop-reports-commission-item">
                <span>Tỷ lệ hoa hồng trên mỗi đơn hàng</span>
                <span>{commission.commissionRate}%</span>
              </div>
              <div className="shop-reports-commission-item">
                <span>Tổng doanh thu đã tạo hoa hồng</span>
                <span>
                  {(commission.totalCommission / (commission.commissionRate / 100)).toLocaleString(
                    'vi-VN'
                  )} ₫
                </span>
              </div>
              <div className="shop-reports-commission-item">
                <span>Hoa hồng đã thanh toán</span>
                <span>{commission.paidCommission.toLocaleString('vi-VN')} ₫</span>
              </div>
              <div className="shop-reports-commission-item">
                <span>Hoa hồng đang chờ</span>
                <span>{commission.pendingCommission.toLocaleString('vi-VN')} ₫</span>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
