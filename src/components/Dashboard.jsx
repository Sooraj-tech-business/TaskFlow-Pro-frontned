import { useState, useEffect } from 'react';
import { Users, Plus, LogOut } from 'lucide-react';
import CompanySelector from './CompanySelector';
import TaskManager from './TaskManager';
import TeamAnalytics from './TeamAnalytics';
import SprintManager from './SprintManager';
import MemberManagement from './MemberManagement';
import ChatMainView from './ChatMainView';
import { companyAPI } from '../services/api';

export default function Dashboard({ user, onLogout }) {
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [activeTab, setActiveTab] = useState('tasks');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showAddUserModal, setShowAddUserModal] = useState(false);

  useEffect(() => {
    loadCompanies();
  }, []);

  const loadCompanies = async () => {
    try {
      const response = await companyAPI.getAll();
      setCompanies(response.data);
      if (response.data.length > 0 && !selectedCompany) {
        setSelectedCompany(response.data[0]);
      }
    } catch (error) {
      console.error('Error loading companies:', error);
    }
  };

  const handleCreateCompany = async (name) => {
    try {
      const response = await companyAPI.create({ name });
      setCompanies([...companies, response.data]);
      setSelectedCompany(response.data);
    } catch (error) {
      alert('Error creating company');
    }
  };

  const handleJoinCompany = async (inviteCode) => {
    try {
      await companyAPI.join(inviteCode);
      loadCompanies();
      setShowInviteModal(false);
    } catch (error) {
      alert(error.response?.data?.message || 'Error joining company');
    }
  };

  const handleAddUser = async (email) => {
    try {
      await companyAPI.inviteUser(selectedCompany._id, email);
      loadCompanies();
      setShowAddUserModal(false);
      alert('User added successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Error adding user');
    }
  };

  return (
    <div className="min-h-screen">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 sm:py-0 sm:h-16 space-y-4 sm:space-y-0">
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">TaskFlow Pro</h1>
              <div className="w-full sm:w-auto">
                <CompanySelector
                  companies={companies}
                  selectedCompany={selectedCompany}
                  onSelectCompany={setSelectedCompany}
                  onCreateCompany={handleCreateCompany}
                />
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
              {selectedCompany && (
                <div className="flex items-center space-x-2 px-3 py-2 bg-gray-100 rounded-lg w-full sm:w-auto">
                  <span className="text-xs sm:text-sm text-gray-600">Code:</span>
                  <span className="font-mono font-bold text-blue-600 text-sm">{selectedCompany.inviteCode}</span>
                  <button
                    onClick={() => navigator.clipboard.writeText(selectedCompany.inviteCode)}
                    className="text-xs px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    Copy
                  </button>
                </div>
              )}
              
              <div className="flex space-x-2 w-full sm:w-auto">
                <button
                  onClick={() => setShowInviteModal(true)}
                  className="flex items-center justify-center space-x-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex-1 sm:flex-none"
                >
                  <Users size={14} />
                  <span className="text-sm">Join</span>
                </button>
                
                {selectedCompany && selectedCompany.owner === user._id && (
                  <button
                    onClick={() => setShowAddUserModal(true)}
                    className="flex items-center justify-center space-x-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex-1 sm:flex-none"
                  >
                    <Plus size={14} />
                    <span className="text-sm">Add</span>
                  </button>
                )}
              </div>
              
              <div className="flex items-center space-x-2">
                <span className="text-gray-700">{user.name}</span>
                <button
                  onClick={onLogout}
                  className="p-2 text-gray-500 hover:text-gray-700"
                >
                  <LogOut size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {selectedCompany && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <nav className="flex flex-wrap space-x-4 sm:space-x-8 overflow-x-auto">
              <button
                onClick={() => setActiveTab('tasks')}
                className={`py-2 px-2 sm:px-1 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap ${
                  activeTab === 'tasks'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Tasks
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`py-2 px-2 sm:px-1 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap ${
                  activeTab === 'analytics'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Analytics
              </button>
              <button
                onClick={() => setActiveTab('sprints')}
                className={`py-2 px-2 sm:px-1 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap ${
                  activeTab === 'sprints'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Sprints
              </button>
              <button
                onClick={() => setActiveTab('chat')}
                className={`py-2 px-2 sm:px-1 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap ${
                  activeTab === 'chat'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Chat
              </button>
              {selectedCompany?.owner === user._id && (
                <button
                  onClick={() => setActiveTab('members')}
                  className={`py-2 px-2 sm:px-1 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap ${
                    activeTab === 'members'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Members
                </button>
              )}
            </nav>
          </div>

          {activeTab === 'tasks' && (
            <TaskManager company={selectedCompany} user={user} />
          )}
          
          {activeTab === 'analytics' && (
            <TeamAnalytics company={selectedCompany} />
          )}
          
          {activeTab === 'sprints' && (
            <SprintManager company={selectedCompany} user={user} />
          )}
          
          {activeTab === 'chat' && (
            <ChatMainView company={selectedCompany} user={user} />
          )}
          
          {activeTab === 'members' && (
            <MemberManagement 
              company={selectedCompany} 
              user={user} 
              onUpdate={(updatedCompany) => {
                setCompanies(companies.map(c => 
                  c._id === updatedCompany._id ? updatedCompany : c
                ));
                setSelectedCompany(updatedCompany);
              }}
            />
          )}
        </div>
      )}

      {showInviteModal && (
        <InviteModal
          onClose={() => setShowInviteModal(false)}
          onJoin={handleJoinCompany}
        />
      )}
      
      {showAddUserModal && (
        <AddUserModal
          onClose={() => setShowAddUserModal(false)}
          onAdd={handleAddUser}
        />
      )}
      

    </div>
  );
}

function InviteModal({ onClose, onJoin }) {
  const [inviteCode, setInviteCode] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onJoin(inviteCode);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg w-full max-w-md">
        <h3 className="text-lg font-semibold mb-4">Join a Team</h3>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Enter invite code"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg mb-4"
            required
          />
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Join
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddUserModal({ onClose, onAdd }) {
  const [email, setEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd(email);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg w-full max-w-md">
        <h3 className="text-lg font-semibold mb-4">Add User to Company</h3>
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Enter user's email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg mb-4"
            required
          />
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Add User
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}