import { useState, useEffect, type FormEvent } from 'react';
import './ShopChatPage.css';

type Conversation = {
  id: number;
  customerName: string;
  customerAvatar: string | null;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
  status: 'active' | 'pending' | 'closed';
};

type Message = {
  id: number;
  conversationId: number;
  sender: 'customer' | 'shop';
  content: string;
  createdAt: string;
  read: boolean;
};

export default function ShopChatPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        setLoading(true);
        // TODO F56/F57: Replace with actual API calls:
        // GET /shop/chat/conversations, GET /shop/chat/conversations/:id/messages, POST /shop/chat/messages
        // const res = await apiGet('/shop/chat/conversations');
        // Mock data:
        const mockConversations: Conversation[] = [
          {
            id: 1,
            customerName: 'Nguyễn Văn A',
            customerAvatar: null,
            lastMessage: 'Shop ơi, sản phẩm này còn hàng không?',
            lastMessageAt: '2024-01-20T14:30:00',
            unreadCount: 3,
            status: 'active',
          },
          {
            id: 2,
            customerName: 'Trần Thị B',
            customerAvatar: null,
            lastMessage: 'Tôi muốn thay đổi địa chỉ giao hàng.',
            lastMessageAt: '2024-01-19T10:15:00',
            unreadCount: 0,
            status: 'active',
          },
          {
            id: 3,
            customerName: 'Lê Văn C',
            customerAvatar: null,
            lastMessage: 'Cảm ơn shop, hàng đã đến.',
            lastMessageAt: '2024-01-18T16:45:00',
            unreadCount: 0,
            status: 'closed',
          },
        ];
        setConversations(mockConversations);
        setError(null);
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : 'Lấy danh sách cuộc trò chuyện thất bại'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchConversations();
  }, []);

  useEffect(() => {
    if (activeConversation) {
      const mockMessages: Message[] = [
        {
          id: 1,
          conversationId: activeConversation.id,
          sender: 'customer',
          content: 'Chào shop, tôi muốn hỏi về sản phẩm.',
          createdAt: '2024-01-20T14:00:00',
          read: true,
        },
        {
          id: 2,
          conversationId: activeConversation.id,
          sender: 'shop',
          content: 'Chào khách hàng, shop hỗ trợ gì được cho bạn?',
          createdAt: '2024-01-20T14:05:00',
          read: true,
        },
        {
          id: 3,
          conversationId: activeConversation.id,
          sender: 'customer',
          content: 'Sản phẩm này còn hàng không shop?',
          createdAt: '2024-01-20T14:10:00',
          read: true,
        },
      ];
      setMessages(mockMessages);
    }
  }, [activeConversation]);

  const selectConversation = (conv: Conversation) => {
    setActiveConversation(conv);
  };

  const onSend = (e: FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConversation) return;
    const msg: Message = {
      id: Date.now(),
      conversationId: activeConversation.id,
      sender: 'shop',
      content: newMessage.trim(),
      createdAt: new Date().toISOString(),
      read: false,
    };
    // TODO F56: await apiPost('/shop/chat/messages', { conversationId: activeConversation.id, content: newMessage });
    setMessages([...messages, msg]);
    setNewMessage('');
  };

  const statusLabels: Record<string, string> = {
    active: 'Hoạt động',
    pending: 'Chờ trả lời',
    closed: 'Đã kết thúc',
  };

  if (loading) {
    return <div className="shop-chat-loading">Đang tải tin nhắn...</div>;
  }

  if (error) {
    return <div className="shop-chat-error">{error}</div>;
  }

  return (
    <section className="shop-chat-page">
      <div className="shop-chat-container">
        <div className="shop-chat-header">
          <h1>Chat với khách (F56/F57)</h1>
          <p className="shop-chat-subtitle">
            Trực tiếp trò chuyện với khách hàng, hỗ trợ tư vấn sản phẩm
          </p>
        </div>

        <div className="shop-chat-split">
          {/* Conversations list */}
          <div className="shop-chat-conversations">
            <div className="shop-chat-conversations-header">
              <h2>Cuộc trò chuyện</h2>
              <input
                type="text"
                placeholder="Tìm kiếm khách hàng..."
                className="shop-chat-conversations-search"
              />
            </div>
            <div className="shop-chat-conversations-list">
              {conversations.length === 0 && (
                <div className="shop-chat-conversations-empty">
                  Không có cuộc trò chuyện nào
                </div>
              )}
              {conversations.map((conv) => (
                <div
                  key={conv.id}
                  className={[
                    'shop-chat-conversation-item',
                    activeConversation?.id === conv.id ? 'active' : '',
                    conv.unreadCount > 0 ? 'unread' : '',
                  ].filter(Boolean).join(' ')}
                  onClick={() => selectConversation(conv)}
                >
                  <div className="shop-chat-conversation-avatar">
                    {conv.customerAvatar ? (
                      <img src={conv.customerAvatar} alt="Avatar" />
                    ) : (
                      <span className="shop-chat-avatar-initial">
                        {conv.customerName.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div className="shop-chat-conversation-info">
                    <div className="shop-chat-conversation-name">
                      {conv.customerName}
                    </div>
                    <div className="shop-chat-conversation-preview">
                      {conv.lastMessage}
                    </div>
                  </div>
                  <div className="shop-chat-conversation-meta">
                    <div className="shop-chat-conversation-time">
                      {new Date(conv.lastMessageAt).toLocaleString('vi-VN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                    {conv.unreadCount > 0 && (
                      <div className="shop-chat-unread-badge">
                        {conv.unreadCount}
                      </div>
                    )}
                  </div>
                  <div className="shop-chat-conversation-status">
                    <span
                      className={[
                        'shop-chat-status-dot',
                        conv.status === 'active'
                          ? 'active'
                          : conv.status === 'pending'
                          ? 'pending'
                          : 'closed',
                      ].filter(Boolean).join(' ')}
                    ></span>
                    <span className="shop-chat-status-text">
                      {statusLabels[conv.status]}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Messages area */}
          <div className="shop-chat-messages">
            {activeConversation ? (
              <>
                <div className="shop-chat-messages-header">
                  <div className="shop-chat-messages-customer">
                    <div className="shop-chat-messages-avatar">
                      {activeConversation.customerAvatar ? (
                        <img src={activeConversation.customerAvatar} alt="Avatar" />
                      ) : (
                        <span className="shop-chat-avatar-initial">
                          {activeConversation.customerName.charAt(0)}
                        </span>
                      )}
                    </div>
                    <div className="shop-chat-messages-info">
                      <div className="shop-chat-messages-name">
                        {activeConversation.customerName}
                      </div>
                      <div className="shop-chat-messages-status">
                        <span
                          className={[
                            'shop-chat-status-dot',
                            activeConversation.status === 'active'
                              ? 'active'
                              : activeConversation.status === 'pending'
                              ? 'pending'
                              : 'closed',
                          ].filter(Boolean).join(' ')}
                        ></span>
                        {statusLabels[activeConversation.status]}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="shop-chat-messages-list">
                  {messages.length === 0 && (
                    <div className="shop-chat-messages-empty">
                      Chọn một cuộc trò chuyện để bắt đầu
                    </div>
                  )}
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={[
                        'shop-chat-message',
                        msg.sender === 'shop' ? 'shop-chat-message-sent' : 'shop-chat-message-received',
                        !msg.read && msg.sender === 'customer' ? 'shop-chat-message-unread' : '',
                      ].filter(Boolean).join(' ')}
                    >
                      <div className="shop-chat-message-bubble">{msg.content}</div>
                      <div className="shop-chat-message-time">
                        {new Date(msg.createdAt).toLocaleString('vi-VN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                <form onSubmit={onSend} className="shop-chat-messages-input-form">
                  <div className="shop-chat-messages-input-wrapper">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Nhập tin nhắn..."
                      className="shop-chat-messages-input"
                      disabled={!activeConversation}
                    />
                    <button
                      type="submit"
                      className="shop-chat-messages-send"
                      disabled={!newMessage.trim() || !activeConversation}
                    >
                      Gửi
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="shop-chat-messages-empty">
                Vui lòng chọn một khách hàng từ danh sách bên trái
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
