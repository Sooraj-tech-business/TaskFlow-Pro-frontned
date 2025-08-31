import { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, X, Users, User } from 'lucide-react';
import io from 'socket.io-client';

export default function Chat({ company, user, isMainView = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState(null);
  const [activeChat, setActiveChat] = useState('company');
  const [selectedUser, setSelectedUser] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (company && user) {
      const newSocket = io('http://localhost:5000');
      setSocket(newSocket);

      newSocket.emit('join-company', {
        token: localStorage.getItem('token'),
        companyId: company._id
      });

      newSocket.on('new-message', (message) => {
        setMessages(prev => Array.isArray(prev) ? [...prev, message] : [message]);
      });

      loadMessages();

      return () => newSocket.close();
    }
  }, [company, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadMessages = async () => {
    try {
      const url = activeChat === 'company' 
        ? `http://localhost:5000/api/messages/company/${company._id}`
        : `http://localhost:5000/api/messages/direct/${selectedUser._id}`;
      
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      setMessages(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error loading messages:', error);
      setMessages([]);
    }
  };

  useEffect(() => {
    if (company && (activeChat === 'company' || selectedUser)) {
      loadMessages();
    }
  }, [activeChat, selectedUser]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim() && socket) {
      const messageData = {
        content: newMessage.trim(),
        recipientId: activeChat === 'direct' ? selectedUser._id : null
      };
      socket.emit('send-message', messageData);
      setNewMessage('');
    }
  };

  const startDirectChat = (member) => {
    setSelectedUser(member.user);
    setActiveChat('direct');
    setMessages([]);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (!company) return null;

  if (isMainView) {
    return (
      <div className="bg-white rounded-lg shadow border h-[600px] flex flex-col">
        <div className="bg-green-600 text-white p-4 rounded-t-lg">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-700 rounded-full flex items-center justify-center">
                {activeChat === 'company' ? <Users size={20} /> : <User size={20} />}
              </div>
              <div>
                <div className="font-medium">
                  {activeChat === 'company' ? company.name : selectedUser?.name}
                </div>
                <div className="text-sm text-green-100">
                  {activeChat === 'company' ? `${company.members?.length || 0} members` : 'Online'}
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={() => { setActiveChat('company'); setMessages([]); }}
              className={`px-4 py-2 rounded-full text-sm font-medium ${
                activeChat === 'company' ? 'bg-green-700' : 'bg-green-500 hover:bg-green-600'
              }`}
            >
              Group Chat
            </button>
            <select
              onChange={(e) => {
                const member = company.members.find(m => m.user._id === e.target.value);
                if (member) startDirectChat(member);
              }}
              className="px-4 py-2 rounded-full text-sm bg-green-500 hover:bg-green-600 text-white border-none outline-none font-medium"
              value={activeChat === 'direct' ? selectedUser?._id : ''}
            >
              <option value="">Direct Message</option>
              {company.members?.filter(m => m.user._id !== user._id).map(member => (
                <option key={member.user._id} value={member.user._id} className="text-black">
                  {member.user.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
          {Array.isArray(messages) && messages.map((message) => (
            <div
              key={message._id}
              className={`flex mb-3 ${message.sender._id === user._id ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-md px-4 py-3 rounded-2xl shadow-sm relative ${
                  message.sender._id === user._id
                    ? 'bg-green-500 text-white rounded-br-md'
                    : 'bg-white text-gray-900 rounded-bl-md border'
                }`}
              >
                {message.sender._id !== user._id && activeChat === 'company' && (
                  <div className="text-xs font-semibold mb-1 text-blue-600">
                    {message.sender.name}
                  </div>
                )}
                <div className="text-sm leading-relaxed break-words">{message.content}</div>
                <div className={`text-xs mt-2 flex items-center justify-end space-x-1 ${
                  message.sender._id === user._id ? 'text-green-100' : 'text-gray-400'
                }`}>
                  <span>{formatTime(message.timestamp)}</span>
                  {message.sender._id === user._id && (
                    <svg className="w-3 h-3 fill-current" viewBox="0 0 16 15">
                      <path d="M10.91 3.316l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.879a.32.32 0 0 1-.484.033L1.891 7.769a.366.366 0 0 0-.515.006l-.423.433a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z"/>
                    </svg>
                  )}
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={sendMessage} className="p-4 bg-white border-t rounded-b-lg">
          <div className="flex items-end space-x-3">
            <div className="flex-1 bg-gray-100 rounded-full px-4 py-3 flex items-center">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 bg-transparent outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={!newMessage.trim()}
              className={`p-3 rounded-full transition-colors ${
                newMessage.trim() 
                  ? 'bg-green-500 hover:bg-green-600 text-white' 
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              <Send size={20} />
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 z-40"
      >
        <MessageCircle size={24} />
      </button>

      {isOpen && (
        <div className="fixed bottom-6 right-6 w-80 h-96 bg-white rounded-lg shadow-xl border z-50 flex flex-col">
          <div className="bg-green-600 text-white p-3 rounded-t-lg">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-700 rounded-full flex items-center justify-center">
                  {activeChat === 'company' ? <Users size={16} /> : <User size={16} />}
                </div>
                <div>
                  <div className="font-medium text-sm">
                    {activeChat === 'company' ? company.name : selectedUser?.name}
                  </div>
                  <div className="text-xs text-green-100">
                    {activeChat === 'company' ? `${company.members?.length || 0} members` : 'Online'}
                  </div>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white hover:text-gray-200">
                <X size={18} />
              </button>
            </div>
            
            <div className="flex space-x-1">
              <button
                onClick={() => { setActiveChat('company'); setMessages([]); }}
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  activeChat === 'company' ? 'bg-green-700' : 'bg-green-500 hover:bg-green-600'
                }`}
              >
                Group
              </button>
              <select
                onChange={(e) => {
                  const member = company.members.find(m => m.user._id === e.target.value);
                  if (member) startDirectChat(member);
                }}
                className="px-3 py-1 rounded-full text-xs bg-green-500 hover:bg-green-600 text-white border-none outline-none font-medium"
                value={activeChat === 'direct' ? selectedUser?._id : ''}
              >
                <option value="">Direct</option>
                {company.members?.filter(m => m.user._id !== user._id).map(member => (
                  <option key={member.user._id} value={member.user._id} className="text-black">
                    {member.user.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 bg-gray-50">
            {Array.isArray(messages) && messages.map((message) => (
              <div
                key={message._id}
                className={`flex mb-2 ${message.sender._id === user._id ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-3 py-2 rounded-2xl shadow-sm relative ${
                    message.sender._id === user._id
                      ? 'bg-green-500 text-white rounded-br-md'
                      : 'bg-white text-gray-900 rounded-bl-md border'
                  }`}
                >
                  {message.sender._id !== user._id && activeChat === 'company' && (
                    <div className="text-xs font-semibold mb-1 text-blue-600">
                      {message.sender.name}
                    </div>
                  )}
                  <div className="text-sm leading-relaxed break-words">{message.content}</div>
                  <div className={`text-xs mt-1 flex items-center justify-end space-x-1 ${
                    message.sender._id === user._id ? 'text-green-100' : 'text-gray-400'
                  }`}>
                    <span>{formatTime(message.timestamp)}</span>
                    {message.sender._id === user._id && (
                      <svg className="w-3 h-3 fill-current" viewBox="0 0 16 15">
                        <path d="M10.91 3.316l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.879a.32.32 0 0 1-.484.033L1.891 7.769a.366.366 0 0 0-.515.006l-.423.433a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z"/>
                      </svg>
                    )}
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={sendMessage} className="p-3 bg-white border-t">
            <div className="flex items-end space-x-2">
              <div className="flex-1 bg-gray-100 rounded-full px-4 py-2 flex items-center">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 bg-transparent outline-none text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={!newMessage.trim()}
                className={`p-2 rounded-full transition-colors ${
                  newMessage.trim() 
                    ? 'bg-green-500 hover:bg-green-600 text-white' 
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                <Send size={18} />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}