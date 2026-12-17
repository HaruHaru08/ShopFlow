import { useState, type ReactNode } from 'react';
import './AdminDashboardPage.css';

type RangeKey = 'today' | '7d' | '30d' | 'custom';
type StatIconName = 'dollar' | 'bag' | 'shop' | 'users' | 'trend' | 'clock';

interface StatCard {
  label: string;
  value: string;
  change: string;
  icon: StatIconName;
  tone: 'violet' | 'blue' | 'indigo' | 'sky' | 'green' | 'amber';
}

interface ChartSeries {
  period: string;
  labels: string[];
  revenue: number[];
  orders: number[];
}

interface CategoryItem {
  name: string;
  revenue: number;
  color: string;
}

interface OrderStatusItem {
  label: string;
  percent: number;
  count: string;
  color: string;
}

interface TopShop {
  rank: number;
  name: string;
  initials: string;
  orders: number;
  revenue: number;
  avatarTone: 'violet' | 'blue' | 'green' | 'amber' | 'slate';
}

interface ActivityItem {
  title: string;
  time: string;
  tone: 'violet' | 'green' | 'orange' | 'red';
}

interface PendingShop {
  id: number;
  name: string;
  registeredAt: string;
}

const RANGE_OPTIONS: Array<{ key: RangeKey; label: string }> = [
  { key: 'today', label: 'Hôm nay' },
  { key: '7d', label: '7 ngày' },
  { key: '30d', label: '30 ngày' },
  { key: 'custom', label: 'Tùy chọn' },
];

// TODO F64: thay dữ liệu mẫu bằng API thống kê dashboard.
const STAT_CARDS: StatCard[] = [
  { label: 'Tổng doanh thu sàn', value: '4.850.000.000đ', change: '+16,8%', icon: 'dollar', tone: 'violet' },
  { label: 'Tổng đơn hàng', value: '14.280', change: '+11,4%', icon: 'bag', tone: 'blue' },
  { label: 'Tổng số shop', value: '1.245', change: '+4,2%', icon: 'shop', tone: 'indigo' },
  { label: 'Tổng người dùng', value: '86.420', change: '+9,5%', icon: 'users', tone: 'sky' },
  { label: 'Hoa hồng thu được', value: '242.500.000đ', change: '+15,1%', icon: 'trend', tone: 'green' },
  { label: 'Shop chờ duyệt', value: '14', change: '+3 mới', icon: 'clock', tone: 'amber' },
];

const CHART_SERIES: Record<RangeKey, ChartSeries> = {
  today: {
    period: 'Hôm nay - 09/12/2026',
    labels: ['09/12/2026'],
    revenue: [700],
    orders: [2050],
  },
  '7d': {
    period: 'Giai đoạn 03/12/2026 - 09/12/2026',
    labels: ['03/12/2026', '04/12/2026', '05/12/2026', '06/12/2026', '07/12/2026', '08/12/2026', '09/12/2026'],
    revenue: [330, 430, 380, 545, 515, 665, 700],
    orders: [1240, 1460, 1380, 1720, 1680, 1980, 2050],
  },
  '30d': {
    period: 'Giai đoạn 10/11/2026 - 09/12/2026',
    labels: ['10/11/2026', '15/11/2026', '20/11/2026', '25/11/2026', '30/11/2026', '05/12/2026', '09/12/2026'],
    revenue: [285, 350, 410, 475, 520, 610, 700],
    orders: [1100, 1300, 1450, 1610, 1700, 1860, 2050],
  },
  custom: {
    period: 'Giai đoạn 01/12/2026 - 09/12/2026',
    labels: ['01/12/2026', '03/12/2026', '05/12/2026', '07/12/2026', '09/12/2026'],
    revenue: [320, 430, 390, 545, 700],
    orders: [1220, 1460, 1400, 1720, 2050],
  },
};

const TOP_CATEGORIES: CategoryItem[] = [
  { name: 'Điện thoại & Phụ kiện', revenue: 1420000000, color: '#4f46e5' },
  { name: 'Thời trang nữ', revenue: 1150000000, color: '#7c3aed' },
  { name: 'Mỹ phẩm & Làm đẹp', revenue: 890000000, color: '#ec4899' },
  { name: 'Đồ gia dụng', revenue: 720000000, color: '#f97316' },
  { name: 'Mẹ & Bé', revenue: 510000000, color: '#1d4ed8' },
];

const ORDER_STATUSES: OrderStatusItem[] = [
  { label: 'Hoàn thành', percent: 60, count: '8.568', color: '#16a34a' },
  { label: 'Đang giao', percent: 20, count: '2.856', color: '#4f46e5' },
  { label: 'Đang xử lý', percent: 11, count: '1.571', color: '#f97316' },
  { label: 'Đã hủy / Hoàn', percent: 9, count: '1.285', color: '#dc2626' },
];

const TOP_SHOPS: TopShop[] = [
  { rank: 1, name: 'TechZone VN', initials: 'TV', orders: 1840, revenue: 685000000, avatarTone: 'violet' },
  { rank: 2, name: 'Lumina Beauty', initials: 'LM', orders: 1520, revenue: 512400000, avatarTone: 'blue' },
  { rank: 3, name: 'HomeStyle Store', initials: 'HS', orders: 1190, revenue: 438900000, avatarTone: 'green' },
  { rank: 4, name: 'Fashio Aura', initials: 'FA', orders: 980, revenue: 364200000, avatarTone: 'amber' },
  { rank: 5, name: 'Mẹ & Bé An Tâm', initials: 'MB', orders: 845, revenue: 295750000, avatarTone: 'slate' },
];

const RECENT_ACTIVITIES: ActivityItem[] = [
  { title: 'Đã duyệt 12 sản phẩm mới của TechZone VN', time: '09/12/2026 • 14:25', tone: 'violet' },
  { title: 'Đối soát hoa hồng kỳ 12/2026 hoàn tất', time: '09/12/2026 • 11:10', tone: 'green' },
  { title: 'Kích hoạt voucher sàn GIAM50K cho 5.000 lượt', time: '08/12/2026 • 17:40', tone: 'orange' },
  { title: 'Ẩn 3 đánh giá vi phạm quy định cộng đồng', time: '08/12/2026 • 09:15', tone: 'red' },
];

const INITIAL_PENDING_COUNT = 14;
const INITIAL_PENDING_SHOPS: PendingShop[] = [
  { id: 1, name: 'Gia Dụng Xanh Official', registeredAt: '09/12/2026' },
  { id: 2, name: 'Vibe Sneaker Studio', registeredAt: '09/12/2026' },
  { id: 3, name: 'Tiệm Sách Phương Nam', registeredAt: '08/12/2026' },
];

const STAT_ICON_PATHS: Record<StatIconName, ReactNode> = {
  dollar: (
    <>
      <path d="M12 3v18" />
      <path d="M16.5 7.5c-.8-1-2.2-1.7-4-1.7-2.5 0-4.3 1.4-4.3 3.4 0 4.4 8.6 2.2 8.6 6.5 0 2-1.8 3.5-4.5 3.5-1.9 0-3.5-.7-4.4-1.9" />
    </>
  ),
  bag: (
    <>
      <path d="M6.5 7h11l1 12.5a1.5 1.5 0 0 1-1.5 1.5H7a1.5 1.5 0 0 1-1.5-1.5L6.5 7z" />
      <path d="M9 10V6.5a3 3 0 0 1 6 0V10" />
    </>
  ),
  shop: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2.5" />
      <path d="M4 10h16" />
      <path d="M10 20v-5h4v5" />
    </>
  ),
  users: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5.5 20v-1a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v1" />
    </>
  ),
  trend: (
    <>
      <path d="M4 16l5-5 4 3 7-7" />
      <path d="M15 7h5v5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
};

const TREND_ARROW = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 19V5" />
    <path d="M6 11l6-6 6 6" />
  </svg>
);

const DOWNLOAD_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3v12" />
    <path d="M7.5 11L12 15.5 16.5 11" />
    <path d="M4 19.5h16" />
  </svg>
);

function formatVnd(value: number): string {
  return `${value.toLocaleString('vi-VN')}đ`;
}

function buildLinePath(points: Array<[number, number]>): string {
  return points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
}

function RevenueOrdersChart({ series }: { series: ChartSeries }) {
  const width = 1000;
  const height = 250;
  const padLeft = 62;
  const padRight = 62;
  const padTop = 16;
  const padBottom = 34;
  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;
  const plotBottom = padTop + plotHeight;

  const count = series.labels.length;
  const xAt = (index: number) =>
    count === 1 ? padLeft + plotWidth / 2 : padLeft + (index * plotWidth) / (count - 1);

  const revenueLevels = [800, 600, 400, 200];
  const orderLevels = [2500, 2000, 1500, 1000];
  const yRevenue = (value: number) => padTop + (1 - (value - 200) / (800 - 200)) * plotHeight;
  const yOrders = (value: number) => padTop + (1 - (value - 1000) / (2500 - 1000)) * plotHeight;

  const revenuePoints: Array<[number, number]> = series.revenue.map((value, index) => [xAt(index), yRevenue(value)]);
  const orderPoints: Array<[number, number]> = series.orders.map((value, index) => [xAt(index), yOrders(value)]);

  const revenueLine = buildLinePath(revenuePoints);
  const ordersLine = buildLinePath(orderPoints);
  const areaPath =
    revenuePoints.length > 1
      ? `${revenueLine} L ${revenuePoints[revenuePoints.length - 1][0].toFixed(1)} ${plotBottom} L ${revenuePoints[0][0].toFixed(1)} ${plotBottom} Z`
      : '';

  const lastRevenue = revenuePoints[revenuePoints.length - 1];
  const lastOrder = orderPoints[orderPoints.length - 1];

  return (
    <svg
      className="revenue-chart"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Biểu đồ doanh thu và số đơn hàng theo thời gian"
    >
      <defs>
        <linearGradient id="sfRevenueArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {/* Grid + trục tung trái (doanh thu) + trục tung phải (số đơn) */}
      {revenueLevels.map((level, index) => {
        const y = yRevenue(level);
        return (
          <g key={level}>
            <line
              x1={padLeft}
              x2={width - padRight}
              y1={y}
              y2={y}
              stroke="#e5e7eb"
              strokeWidth="1"
              strokeDasharray={index === revenueLevels.length - 1 ? undefined : '4 4'}
            />
            <text x={padLeft - 10} y={y + 4} textAnchor="end" className="chart-axis-label">
              {level}tr
            </text>
            <text x={width - padRight + 10} y={y + 4} textAnchor="start" className="chart-axis-label">
              {orderLevels[index].toLocaleString('vi-VN')}
            </text>
          </g>
        );
      })}

      {/* Trục hoành */}
      {series.labels.map((label, index) => (
        <text key={`${label}-${index}`} x={xAt(index)} y={height - 10} textAnchor="middle" className="chart-axis-label">
          {label}
        </text>
      ))}

      {areaPath && <path d={areaPath} fill="url(#sfRevenueArea)" />}

      {count > 1 && (
        <>
          <path d={revenueLine} fill="none" stroke="#4f46e5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path
            d={ordersLine}
            fill="none"
            stroke="#f97316"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="7 5"
          />
        </>
      )}

      {lastOrder && <circle cx={lastOrder[0]} cy={lastOrder[1]} r="4.5" fill="#ffffff" stroke="#f97316" strokeWidth="2.5" />}
      {lastRevenue && <circle cx={lastRevenue[0]} cy={lastRevenue[1]} r="4.5" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.5" />}
    </svg>
  );
}

function OrderStatusDonut() {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="status-donut">
      <svg viewBox="0 0 140 140" role="img" aria-label="Biểu đồ tỷ lệ đơn hàng theo trạng thái">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="#f1f3f9" strokeWidth="18" />
        {ORDER_STATUSES.map((status) => {
          const dash = (status.percent / 100) * circumference;
          const circle = (
            <circle
              key={status.label}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={status.color}
              strokeWidth="18"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-offset}
              transform="rotate(-90 70 70)"
            />
          );
          offset += dash;
          return circle;
        })}
      </svg>
      <div className="status-donut-center">
        <span className="status-donut-percent">60%</span>
        <span className="status-donut-label">Hoàn thành</span>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [range, setRange] = useState<RangeKey>('7d');
  const [pendingShops, setPendingShops] = useState<PendingShop[]>(INITIAL_PENDING_SHOPS);

  const maxCategoryRevenue = Math.max(...TOP_CATEGORIES.map((category) => category.revenue));
  const pendingCount = INITIAL_PENDING_COUNT - (INITIAL_PENDING_SHOPS.length - pendingShops.length);
  const series = CHART_SERIES[range];

  // TODO F64: gọi API xuất báo cáo khi backend sẵn sàng.
  const handleExport = () => {};

  const handleResolvePendingShop = (shopId: number) => {
    // TODO F64: gọi API duyệt / từ chối shop thay vì chỉ cập nhật mock.
    setPendingShops((current) => current.filter((shop) => shop.id !== shopId));
  };

  return (
    <section className="admin-dashboard-page">
      <header className="dashboard-header">
        <div className="dashboard-heading">
          <h1 className="dashboard-title">Dashboard - Thống kê toàn sàn</h1>
          <p className="dashboard-subtitle">Tổng quan doanh thu, đơn hàng, hoa hồng và kiểm duyệt gian hàng toàn sàn</p>
        </div>

        <div className="dashboard-controls">
          <div className="range-switch" role="group" aria-label="Khoảng thời gian">
            {RANGE_OPTIONS.map((option) => (
              <button
                key={option.key}
                type="button"
                className={`range-button${range === option.key ? ' active' : ''}`}
                aria-pressed={range === option.key}
                onClick={() => setRange(option.key)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <button type="button" className="export-button" onClick={handleExport}>
            {DOWNLOAD_ICON}
            <span>Xuất báo cáo</span>
          </button>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="stats-grid" role="region" aria-label="Chỉ số tổng quan">
        {STAT_CARDS.map((stat) => (
          <article key={stat.label} className="stat-card">
            <div className="stat-card-top">
              <span className="stat-label">{stat.label}</span>
              <span className={`stat-icon stat-icon--${stat.tone}`} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  {STAT_ICON_PATHS[stat.icon]}
                </svg>
              </span>
            </div>
            <div className="stat-value">{stat.value}</div>
            <span className={`stat-trend${stat.tone === 'amber' ? ' stat-trend--warning' : ''}`}>
              {TREND_ARROW}
              <span>{stat.change}</span>
            </span>
          </article>
        ))}
      </div>

      {/* Revenue & Orders Chart */}
      <section className="dashboard-card chart-card" aria-labelledby="chart-title">
        <header className="chart-card-header">
          <div>
            <h2 id="chart-title" className="card-title">Doanh thu và số đơn hàng theo thời gian</h2>
            <p className="chart-period">{series.period}</p>
          </div>
          <div className="chart-legend">
            <span className="legend-item">
              <span className="legend-dot" style={{ background: '#4f46e5' }} aria-hidden="true" />
              Doanh thu (triệu đ)
            </span>
            <span className="legend-item">
              <span className="legend-dot" style={{ background: '#f97316' }} aria-hidden="true" />
              Số đơn hàng
            </span>
          </div>
        </header>
        <RevenueOrdersChart series={series} />
      </section>

      {/* Categories + Order Status */}
      <div className="dashboard-mid-grid">
        <section className="dashboard-card categories-card" role="region" aria-label="Top 5 danh mục bán chạy">
          <header className="card-header">
            <h2 className="card-title">Top 5 danh mục bán chạy</h2>
            <span className="card-header-meta">Doanh thu (VNĐ)</span>
          </header>
          <div className="category-list">
            {TOP_CATEGORIES.map((category) => (
              <div key={category.name} className="category-row">
                <div className="category-row-top">
                  <span className="category-name">{category.name}</span>
                  <span className="category-value">{formatVnd(category.revenue)}</span>
                </div>
                <div className="category-track">
                  <span
                    className="category-fill"
                    style={{
                      width: `${(category.revenue / maxCategoryRevenue) * 100}%`,
                      background: category.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="dashboard-card status-card" role="region" aria-label="Tỷ lệ đơn hàng theo trạng thái">
          <header className="card-header">
            <h2 className="card-title">Tỷ lệ đơn hàng theo trạng thái</h2>
            <span className="card-header-meta">14.280 đơn</span>
          </header>
          <div className="status-body">
            <OrderStatusDonut />
            <ul className="status-legend">
              {ORDER_STATUSES.map((status) => (
                <li key={status.label} className="status-legend-item">
                  <span className="legend-dot" style={{ background: status.color }} aria-hidden="true" />
                  <span className="status-legend-label">{status.label}</span>
                  <span className="status-legend-value">{`${status.percent}% (${status.count})`}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Top Shops + Recent Activity + Pending Shops */}
      <div className="dashboard-bottom-grid">
        <section className="dashboard-card top-shops-card" role="region" aria-label="Top 5 shop doanh thu cao nhất">
          <h2 className="card-title">Top 5 shop doanh thu cao nhất</h2>
          <table className="top-shops-table">
            <thead>
              <tr>
                <th scope="col">Hạng</th>
                <th scope="col">Tên shop</th>
                <th scope="col" className="align-right">Số đơn</th>
                <th scope="col" className="align-right">Doanh thu</th>
              </tr>
            </thead>
            <tbody>
              {TOP_SHOPS.map((shop) => (
                <tr key={shop.rank}>
                  <td className={`rank-cell${shop.rank === 1 ? ' rank-top' : ''}`}>#{shop.rank}</td>
                  <td>
                    <div className="top-shop-cell">
                      <span className={`shop-avatar shop-avatar--${shop.avatarTone}`} aria-hidden="true">
                        {shop.initials}
                      </span>
                      <span className="shop-name">{shop.name}</span>
                    </div>
                  </td>
                  <td className="align-right shop-orders">{shop.orders.toLocaleString('vi-VN')}</td>
                  <td className="align-right shop-revenue">{formatVnd(shop.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="dashboard-card activity-card" role="region" aria-label="Hoạt động gần đây">
          <h2 className="card-title">Hoạt động gần đây</h2>
          <ul className="activity-list">
            {RECENT_ACTIVITIES.map((activity) => (
              <li key={activity.title} className="activity-item">
                <span className={`activity-dot activity-dot--${activity.tone}`} aria-hidden="true" />
                <div className="activity-content">
                  <p className="activity-title">{activity.title}</p>
                  <span className="activity-time">{activity.time}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="dashboard-card pending-card" role="region" aria-label="Shop mới chờ duyệt">
          <header className="card-header">
            <h2 className="card-title">Shop mới chờ duyệt</h2>
            <span className="pending-badge">{pendingCount} chờ</span>
          </header>
          <ul className="pending-list">
            {pendingShops.map((shop) => (
              <li key={shop.id} className="pending-item">
                <div className="pending-info">
                  <span className="pending-name">{shop.name}</span>
                  <span className="pending-date">Đăng ký: {shop.registeredAt}</span>
                </div>
                <div className="pending-actions">
                  <button
                    type="button"
                    className="pending-button pending-button--approve"
                    aria-label={`Duyệt ${shop.name}`}
                    onClick={() => handleResolvePendingShop(shop.id)}
                  >
                    Duyệt
                  </button>
                  <button
                    type="button"
                    className="pending-button pending-button--reject"
                    aria-label={`Từ chối ${shop.name}`}
                    onClick={() => handleResolvePendingShop(shop.id)}
                  >
                    Từ chối
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
