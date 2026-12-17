import { useState, useEffect, useRef, useMemo } from 'react';
import { formatPrice, type StorefrontProduct } from '../../components/ProductGraphic';
import { MOCK_PRODUCTS, MOCK_FEATURED_SHOPS, type StorefrontShop } from '../../mocks/storefront';
import './ChatPage.css';

interface Message {
  id: number;
  conversationId: number;
  sender: 'me' | 'shop';
  senderName: string;
  avatar?: string;
  content: string;
  timestamp: string;
  type: 'text' | 'image' | 'product' | 'order';
  metadata?: {
    productId?: number;
    orderId?: string;
    imageUrl?: string;
  };
  isRead: boolean;
}

interface Conversation {
  id: number;
  shop: StorefrontShop;
  lastMessage: Message;
  unreadCount: number;
  isOnline: boolean;
}

const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 1,
    shop: MOCK_FEATURED_SHOPS[0],
    lastMessage: {
      id: 10,
      conversationId: 1,
      sender: 'shop',
      senderName: MOCK_FEATURED_SHOPS[0].name,
      content: 'Chào bạn, shop còn hàng sản phẩm này. Bạn muốn đặt bao nhiêu?',
      timestamp: '2024-01-20T14:30:00',
      type: 'text',
      isRead: false,
    },
    unreadCount: 2,
    isOnline: true,
  },
  {
    id: 2,
    shop: MOCK_FEATURED_SHOPS[1],
    lastMessage: {
      id: 11,
      conversationId: 2,
      sender: 'me',
      senderName: 'Tôi',
      content: 'Em muốn hỏi về chính sách đổi trả',
      timestamp: '2024-01-19T10:15:00',
      type: 'text',
      isRead: true,
    },
    unreadCount: 0,
    isOnline: true,
  },
  {
    id: 3,
    shop: MOCK_FEATURED_SHOPS[2],
    lastMessage: {
      id: 12,
      conversationId: 3,
      sender: 'shop',
      senderName: MOCK_FEATURED_SHOPS[2].name,
      content: 'Đơn hàng #SHF-202401015 đã được giao thành công. Cảm ơn bạn!',
      timestamp: '2024-01-18T16:45:00',
      type: 'order',
      metadata: { orderId: 'SHF-202401015' },
      isRead: true,
    },
    unreadCount: 0,
    isOnline: false,
  },
  {
    id: 4,
    shop: MOCK_FEATURED_SHOPS[3],
    lastMessage: {
      id: 13,
      conversationId: 4,
      sender: 'me',
      senderName: 'Tôi',
      content: 'Sản phẩm này còn size M không shop?',
      timestamp: '2024-01-17T09:20:00',
      type: 'text',
      isRead: true,
    },
    unreadCount: 0,
    isOnline: true,
  },
];

const MOCK_MESSAGES: Record<number, Message[]> = {
  1: [
    { id: 1, conversationId: 1, sender: 'me', senderName: 'Tôi', content: 'Chào shop, sản phẩm kem chống nắng Lumina SPF50+ còn hàng không ạ?', timestamp: '2024-01-20T14:25:00', type: 'text', isRead: true },
    { id: 2, conversationId: 1, sender: 'shop', senderName: MOCK_FEATURED_SHOPS[0].name, content: 'Chào bạn, shop còn hàng sản phẩm này. Bạn muốn đặt bao nhiêu?', timestamp: '2024-01-20T14:30:00', type: 'text', isRead: false },
    { id: 3, conversationId: 1, sender: 'me', senderName: 'Tôi', content: 'Em muốn mua 2 cái ạ', timestamp: '2024-01-20T14:32:00', type: 'text', isRead: true },
    { id: 4, conversationId: 1, sender: 'shop', senderName: MOCK_FEATURED_SHOPS[0].name, content: 'Được ạ, em để shop tạo đơn cho 2 kem Lumina SPF50+. Tổng 600.000đ, freeship đơn từ 300k. Em xác nhận địa chỉ giao nhé?', timestamp: '2024-01-20T14:35:00', type: 'text', isRead: false },
    { id: 5, conversationId: 1, sender: 'shop', senderName: MOCK_FEATURED_SHOPS[0].name, content: '', timestamp: '2024-01-20T14:36:00', type: 'product', metadata: { productId: 1 }, isRead: false },
  ],
  2: [
    { id: 6, conversationId: 2, sender: 'me', senderName: 'Tôi', content: 'Em muốn hỏi về chính sách đổi trả', timestamp: '2024-01-19T10:15:00', type: 'text', isRead: true },
    { id: 7, conversationId: 2, sender: 'shop', senderName: MOCK_FEATURED_SHOPS[1].name, content: 'Chào em, shop hỗ trợ đổi trả trong 7 ngày nếu sản phẩm lỗi từ nhà sản xuất. Em giữ nguyên tem mác, hộp hộp nhé.', timestamp: '2024-01-19T10:20:00', type: 'text', isRead: true },
    { id: 8, conversationId: 2, sender: 'me', senderName: 'Tôi', content: 'Được ạ, cảm ơn shop', timestamp: '2024-01-19T10:22:00', type: 'text', isRead: true },
  ],
  3: [
    { id: 9, conversationId: 3, sender: 'shop', senderName: MOCK_FEATURED_SHOPS[2].name, content: 'Đơn hàng #SHF-202401015 đã được giao thành công. Cảm ơn bạn!', timestamp: '2024-01-18T16:45:00', type: 'order', metadata: { orderId: 'SHF-202401015' }, isRead: true },
  ],
  4: [
    { id: 10, conversationId: 4, sender: 'me', senderName: 'Tôi', content: 'Sản phẩm này còn size M không shop?', timestamp: '2024-01-17T09:20:00', type: 'text', isRead: true },
    { id: 11, conversationId: 4, sender: 'shop', senderName: MOCK_FEATURED_SHOPS[3].name, content: 'Còn ạ, size M còn 5 cái. Em muốn đặt không?', timestamp: '2024-01-17T09:25:00', type: 'text', isRead: true },
  ],
};

export default function ChatPage() {
  const [conversations] = useState<Conversation[]>(MOCK_CONVERSATIONS);
  const [activeConversationId, setActiveConversationId] = useState<number | null>(1);
  const [messages, setMessages] = useState<Message[]>(MOCK_MESSAGES[1]);
  const [newMessage, setNewMessage] = useState('');
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [showProductPicker, setShowProductPicker] = useState(false);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [sending, setSending] = useState(false);

  const activeConversation = useMemo(() =>
    conversations.find(c => c.id === activeConversationId), [conversations, activeConversationId]);

  const activeMessages = useMemo(() =>
    activeConversationId ? MOCK_MESSAGES[activeConversationId] || [] : [], [activeConversationId]);

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Hôm nay';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Hôm qua';
    } else {
      return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (activeConversationId) {
      setMessages(MOCK_MESSAGES[activeConversationId] || []);
      const conv = conversations.find(c => c.id === activeConversationId);
      if (conv && conv.unreadCount > 0) {
        conv.unreadCount = 0;
        conv.lastMessage.isRead = true;
      }
    }
    setTimeout(scrollToBottom, 100);
  }, [activeConversationId, conversations]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    const content = newMessage.trim();
    if (!content || !activeConversationId || sending) return;

    const newMsg: Message = {
      id: Date.now(),
      conversationId: activeConversationId,
      sender: 'me',
      senderName: 'Tôi',
      content,
      timestamp: new Date().toISOString(),
      type: 'text',
      isRead: true,
    };

    setMessages(prev => [...prev, newMsg]);
    setNewMessage('');

    const conv = conversations.find(c => c.id === activeConversationId);
    if (conv) {
      conv.lastMessage = newMsg;
    }

    setSending(true);
    setTimeout(() => {
      const reply: Message = {
        id: Date.now() + 1,
        conversationId: activeConversationId!,
        sender: 'shop',
        senderName: activeConversation?.shop.name || 'Shop',
        content: 'Cảm ơn bạn, shop đã nhận tin nhắn. Sẽ phản hồi sớm nhất!',
        timestamp: new Date().toISOString(),
        type: 'text',
        isRead: true,
      };
      setMessages(prev => [...prev, reply]);
      if (conv) {
        conv.lastMessage = reply;
      }
      setSending(false);
    }, 1000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleImageSelect = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const newMsg: Message = {
        id: Date.now(),
        conversationId: activeConversationId!,
        sender: 'me',
        senderName: 'Tôi',
        content: '',
        timestamp: new Date().toISOString(),
        type: 'image',
        metadata: { imageUrl: reader.result as string },
        isRead: true,
      };
      setMessages(prev => [...prev, newMsg]);
    };
    reader.readAsDataURL(file);
    setShowImagePicker(false);
  };

  const handleProductSelect = (product: StorefrontProduct) => {
    const newMsg: Message = {
      id: Date.now(),
      conversationId: activeConversationId!,
      sender: 'me',
      senderName: 'Tôi',
      content: `Em muốn hỏi về sản phẩm: ${product.name}`,
      timestamp: new Date().toISOString(),
      type: 'product',
      metadata: { productId: product.id },
      isRead: true,
    };
    setMessages(prev => [...prev, newMsg]);
    setShowProductPicker(false);
  };

  const renderMessageContent = (message: Message) => {
    switch (message.type) {
      case 'image':
        return message.metadata?.imageUrl && (
          <img src={message.metadata.imageUrl} alt="Ảnh gửi" className="sf-chat-image" />
        );
      case 'product':
        const product = MOCK_PRODUCTS.find(p => p.id === message.metadata?.productId);
        return product && (
          <div className="sf-chat-product-card" onClick={() => console.log('View product', product.id)}>
            <div className="sf-chat-product-thumb">
              {formatPrice(product.price)}
            </div>
            <div className="sf-chat-product-info">
              <span className="sf-chat-product-name">{product.name}</span>
              <span className="sf-chat-product-price">{formatPrice(product.price)}</span>
            </div>
          </div>
        );
      case 'order':
        return message.metadata?.orderId && (
          <div className="sf-chat-order-card">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            <span>Đơn hàng <strong>{message.metadata.orderId}</strong></span>
          </div>
        );
      default:
        return <span className="sf-chat-text">{message.content}</span>;
    }
  };

  const getShopInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (!activeConversation) {
    return (
      <section className="sf-chat-page">
        <div className="sf-chat-container">
          <aside className="sf-chat-sidebar">
            <header className="sf-chat-sidebar-header">
              <h1 className="sf-chat-title">Tin nhắn</h1>
              <button className="sf-btn-icon" aria-label="Tìm kiếm">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </button>
            </header>
            <div className="sf-chat-search">
              <input type="text" placeholder="Tìm kiếm hội thoại..." className="sf-input" />
            </div>
            <ul className="sf-conversation-list" role="list">
              {conversations.map(conv => (
                <li key={conv.id} className={`sf-conversation-item ${activeConversationId === conv.id ? 'active' : ''}`} onClick={() => setActiveConversationId(conv.id)}>
                  <div className="sf-conv-avatar" style={{ background: conv.shop.tone === 'rose' ? '#fce7f3' : conv.shop.tone === 'sky' ? '#e0f2fe' : conv.shop.tone === 'emerald' ? '#dcfce7' : '#fff7ed' }}>
                    <span>{getShopInitials(conv.shop.name)}</span>
                    {conv.isOnline && <span className="sf-online-indicator" />}
                  </div>
                  <div className="sf-conv-content">
                    <div className="sf-conv-header">
                      <span className="sf-conv-name">{conv.shop.name}</span>
                      <time className="sf-conv-time">{formatTime(conv.lastMessage.timestamp)}</time>
                    </div>
                    <div className="sf-conv-preview">
                      {conv.unreadCount > 0 && <span className="sf-unread-badge">{conv.unreadCount}</span>}
                      <span className={conv.lastMessage.sender === 'me' ? 'sf-me-prefix' : ''}>
                        {conv.lastMessage.sender === 'me' ? 'Bạn: ' : ''}
                        {conv.lastMessage.type === 'image' ? '📷 Ảnh' : conv.lastMessage.type === 'product' ? '📦 Sản phẩm' : conv.lastMessage.type === 'order' ? '📋 Đơn hàng' : conv.lastMessage.content}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </aside>
          <div className="sf-chat-empty">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <h2>Chọn một hội thoại</h2>
            <p>Hoặc tìm kiếm shop để bắt đầu chat</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="sf-chat-page">
      <div className="sf-chat-container">
        {/* Sidebar - Conversation List */}
        <aside className="sf-chat-sidebar">
          <header className="sf-chat-sidebar-header">
            <h1 className="sf-chat-title">Tin nhắn</h1>
            <button className="sf-btn-icon" aria-label="Tìm kiếm">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>
          </header>
          <div className="sf-chat-search">
            <input type="text" placeholder="Tìm kiếm hội thoại..." className="sf-input" />
          </div>
          <ul className="sf-conversation-list" role="list">
            {conversations.map(conv => (
              <li
                key={conv.id}
                className={`sf-conversation-item ${activeConversationId === conv.id ? 'active' : ''}`}
                onClick={() => setActiveConversationId(conv.id)}
              >
                <div className="sf-conv-avatar" style={{ background: conv.shop.tone === 'rose' ? '#fce7f3' : conv.shop.tone === 'sky' ? '#e0f2fe' : conv.shop.tone === 'emerald' ? '#dcfce7' : '#fff7ed' }}>
                  <span>{getShopInitials(conv.shop.name)}</span>
                  {conv.isOnline && <span className="sf-online-indicator" />}
                </div>
                <div className="sf-conv-content">
                  <div className="sf-conv-header">
                    <span className="sf-conv-name">{conv.shop.name}</span>
                    <time className="sf-conv-time">{formatTime(conv.lastMessage.timestamp)}</time>
                  </div>
                  <div className="sf-conv-preview">
                    {conv.unreadCount > 0 && <span className="sf-unread-badge">{conv.unreadCount}</span>}
                    <span className={conv.lastMessage.sender === 'me' ? 'sf-me-prefix' : ''}>
                      {conv.lastMessage.sender === 'me' ? 'Bạn: ' : ''}
                      {conv.lastMessage.type === 'image' ? '📷 Ảnh' : conv.lastMessage.type === 'product' ? '📦 Sản phẩm' : conv.lastMessage.type === 'order' ? '📋 Đơn hàng' : conv.lastMessage.content}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </aside>

        {/* Chat Area */}
        <div className="sf-chat-main">
          <header className="sf-chat-header">
            <div className="sf-chat-header-avatar" style={{ background: activeConversation.shop.tone === 'rose' ? '#fce7f3' : activeConversation.shop.tone === 'sky' ? '#e0f2fe' : activeConversation.shop.tone === 'emerald' ? '#dcfce7' : '#fff7ed' }}>
              <span>{getShopInitials(activeConversation.shop.name)}</span>
              {activeConversation.isOnline && <span className="sf-online-indicator" />}
            </div>
            <div className="sf-chat-header-info">
              <h2 className="sf-chat-header-name">{activeConversation.shop.name}</h2>
              <span className={`sf-chat-header-status ${activeConversation.isOnline ? 'online' : 'offline'}`}>
                {activeConversation.isOnline ? 'Đang trực tuyến' : 'Ngoại tuyến'}
              </span>
            </div>
            <div className="sf-chat-header-actions">
              <button className="sf-btn-icon" aria-label="Gọi điện">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </button>
              <button className="sf-btn-icon" aria-label="Thông tin shop">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
              </button>
            </div>
          </header>

          {/* Messages */}
          <div className="sf-messages-area" role="log" aria-live="polite">
            {(() => {
              const grouped = activeMessages.reduce((acc: Record<string, Message[]>, msg: Message) => {
                const date = formatDate(msg.timestamp);
                if (!acc[date]) acc[date] = [];
                acc[date].push(msg);
                return acc;
              }, {} as Record<string, Message[]>);

              return (Object.entries(grouped) as [string, Message[]][]).map(([date, msgs]) => (
                <div key={date} className="sf-message-group">
                  <div className="sf-message-date">
                    <span>{date}</span>
                  </div>
                  {msgs.map((msg, idx) => (
                    <div
                      key={msg.id}
                      className={`sf-message ${msg.sender === 'me' ? 'me' : 'shop'} ${msg.type !== 'text' ? 'has-media' : ''}`}
                    >
                      {msg.sender === 'shop' && idx === 0 && (
                        <div className="sf-message-avatar" style={{ background: activeConversation.shop.tone === 'rose' ? '#fce7f3' : activeConversation.shop.tone === 'sky' ? '#e0f2fe' : activeConversation.shop.tone === 'emerald' ? '#dcfce7' : '#fff7ed' }}>
                          <span>{getShopInitials(activeConversation.shop.name)}</span>
                        </div>
                      )}
                      <div className="sf-message-bubble">
                        {msg.sender === 'shop' && idx === 0 && (
                          <span className="sf-message-sender">{msg.senderName}</span>
                        )}
                        <div className="sf-message-content">
                          {renderMessageContent(msg)}
                        </div>
                        <time className="sf-message-time">{formatTime(msg.timestamp)}</time>
                      </div>
                    </div>
                  ))}
                </div>
              ));
            })()}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="sf-chat-input-area">
            <div className="sf-chat-input-toolbar">
              <button type="button" className="sf-btn-icon" onClick={() => setShowImagePicker(true)} aria-label="Gửi ảnh">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              </button>
              <button type="button" className="sf-btn-icon" onClick={() => setShowProductPicker(true)} aria-label="Gửi sản phẩm">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
              </button>
            </div>
            <div className="sf-chat-input-wrapper">
              <textarea
                ref={messageInputRef}
                className="sf-chat-input"
                placeholder="Nhập tin nhắn..."
                value={newMessage}
                onChange={e => setNewMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                style={{ height: 'auto', minHeight: '44px' }}
                disabled={sending}
              />
              <button
                className="sf-btn-send"
                onClick={handleSendMessage}
                disabled={!newMessage.trim() || sending}
                aria-label={sending ? 'Đang gửi...' : 'Gửi tin nhắn'}
              >
                {sending ? (
                  <svg className="sf-spinner" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                    <path d="M12 2a10 10 0 0 1 10 10" strokeOpacity="1" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Image Picker Modal */}
      {showImagePicker && (
        <div className="sf-modal-overlay" onClick={() => setShowImagePicker(false)} role="dialog" aria-modal="true" aria-labelledby="image-picker-title">
          <div className="sf-modal sf-modal-bottom" onClick={e => e.stopPropagation()}>
            <header className="sf-modal-header">
              <h3 id="image-picker-title" className="sf-modal-title">Gửi ảnh</h3>
              <button type="button" className="sf-modal-close" onClick={() => setShowImagePicker(false)} aria-label="Đóng">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </header>
            <div className="sf-modal-body">
              <label className="sf-image-picker-option">
                <input type="file" accept="image/*" capture="environment" onChange={e => e.target.files?.[0] && handleImageSelect(e.target.files[0])} style={{ display: 'none' }} />
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="12" r="4" />
                </svg>
                <span>Chụp ảnh</span>
              </label>
              <label className="sf-image-picker-option">
                <input type="file" accept="image/*" onChange={e => e.target.files?.[0] && handleImageSelect(e.target.files[0])} style={{ display: 'none' }} />
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
                <span>Chọn từ thư viện</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Product Picker Modal */}
      {showProductPicker && (
        <div className="sf-modal-overlay" onClick={() => setShowProductPicker(false)} role="dialog" aria-modal="true" aria-labelledby="product-picker-title">
          <div className="sf-modal sf-modal-bottom sf-modal-large" onClick={e => e.stopPropagation()}>
            <header className="sf-modal-header">
              <h3 id="product-picker-title" className="sf-modal-title">Chia sẻ sản phẩm</h3>
              <button type="button" className="sf-modal-close" onClick={() => setShowProductPicker(false)} aria-label="Đóng">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </header>
            <div className="sf-modal-body">
              <div className="sf-product-picker-search">
                <input type="text" placeholder="Tìm sản phẩm..." className="sf-input" />
              </div>
              <div className="sf-product-picker-list">
                {MOCK_PRODUCTS.slice(0, 10).map(product => (
                  <button
                    key={product.id}
                    className="sf-product-picker-item"
                    onClick={() => handleProductSelect(product)}
                  >
                    <div className="sf-product-picker-thumb">
                      {product.price > 500000 ? '💎' : product.price > 200000 ? '💰' : '🛍️'}
                    </div>
                    <div className="sf-product-picker-info">
                      <span className="sf-product-picker-name">{product.name}</span>
                      <span className="sf-product-picker-price">{formatPrice(product.price)}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}