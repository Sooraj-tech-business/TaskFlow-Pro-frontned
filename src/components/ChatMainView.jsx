import { useState, useEffect, useRef } from 'react';
import { Send, Users, User } from 'lucide-react';
import io from 'socket.io-client';

export default function ChatMainView({ company, user }) {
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
    if (company && (activeChat === 'company' || selectedUser)) {
      loadMessages();
    }
  }, [activeChat, selectedUser]);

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

  return (
    <div className="bg-white rounded-lg shadow border h-[600px] flex">
      {/* Left Sidebar - User List */}
      <div className="w-80 border-r bg-gray-50 flex flex-col">
        <div className="bg-green-600 text-white p-4">
          <h3 className="font-semibold text-lg">{company.name}</h3>
          <p className="text-sm text-green-100">{company.members?.length || 0} members</p>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {/* Group Chat Option */}
          <div
            onClick={() => { setActiveChat('company'); setMessages([]); }}
            className={`flex items-center p-4 cursor-pointer hover:bg-gray-100 border-b ${
              activeChat === 'company' ? 'bg-green-50 border-l-4 border-l-green-500' : ''
            }`}
          >
            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mr-3">
              <Users size={20} className="text-white" />
            </div>
            <div className="flex-1">
              <div className="font-medium text-gray-900">Group Chat</div>
              <div className="text-sm text-gray-500">Everyone in {company.name}</div>
            </div>
          </div>
          
          {/* Individual Users */}
          {company.members?.filter(m => m.user._id !== user._id).map(member => (
            <div
              key={member.user._id}
              onClick={() => startDirectChat(member)}
              className={`flex items-center p-4 cursor-pointer hover:bg-gray-100 border-b ${
                activeChat === 'direct' && selectedUser?._id === member.user._id 
                  ? 'bg-green-50 border-l-4 border-l-green-500' : ''
              }`}
            >
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                <span className="text-white font-medium">
                  {member.user.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1">
                <div className="font-medium text-gray-900">{member.user.name}</div>
                <div className="text-sm text-gray-500">{member.user.username}</div>
              </div>
              <div className="w-3 h-3 bg-green-400 rounded-full"></div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Side - Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Chat Header */}
        <div className="bg-green-600 text-white p-4 border-b">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-700 rounded-full flex items-center justify-center">
              {activeChat === 'company' ? <Users size={20} /> : 
                <span className="font-medium">
                  {selectedUser?.name?.charAt(0).toUpperCase()}
                </span>
              }
            </div>
            <div>
              <div className="font-medium">
                {activeChat === 'company' ? 'Group Chat' : selectedUser?.name}
              </div>
              <div className="text-sm text-green-100">
                {activeChat === 'company' ? `${company.members?.length || 0} members` : 'Online'}
              </div>
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
          {Array.isArray(messages) && messages.map((message) => (
            <div
              key={message._id}
              className={`flex mb-2 ${message.sender._id === user._id ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs px-3 py-2 rounded-2xl shadow-sm ${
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

        {/* Input Area */}
        <form onSubmit={sendMessage} className="p-4 bg-white border-t">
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
    </div>
  );
}