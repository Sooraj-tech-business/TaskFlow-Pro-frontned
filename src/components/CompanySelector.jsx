import { useState } from 'react';
import { ChevronDown, Plus, Building } from 'lucide-react';

export default function CompanySelector({ companies, selectedCompany, onSelectCompany, onCreateCompany }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');

  const handleCreateCompany = (e) => {
    e.preventDefault();
    onCreateCompany(newCompanyName);
    setNewCompanyName('');
    setShowCreateModal(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center space-x-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
      >
        <Building size={16} />
        <span>{selectedCompany?.name || 'Select Company'}</span>
        <ChevronDown size={16} />
      </button>

      {showDropdown && (
        <div className="absolute top-full left-0 mt-1 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
          <div className="p-2">
            {companies.map((company) => (
              <button
                key={company._id}
                onClick={() => {
                  onSelectCompany(company);
                  setShowDropdown(false);
                }}
                className="w-full text-left px-3 py-2 rounded hover:bg-gray-100 flex items-center justify-between"
              >
                <span>{company.name}</span>
                <span className="text-xs text-gray-500">{company.members.length} members</span>
              </button>
            ))}
            <hr className="my-2" />
            <button
              onClick={() => {
                setShowCreateModal(true);
                setShowDropdown(false);
              }}
              className="w-full text-left px-3 py-2 rounded hover:bg-gray-100 flex items-center space-x-2 text-blue-600"
            >
              <Plus size={16} />
              <span>Create New Company</span>
            </button>
          </div>
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Create New Company</h3>
            <form onSubmit={handleCreateCompany}>
              <input
                type="text"
                placeholder="Company name"
                value={newCompanyName}
                onChange={(e) => setNewCompanyName(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg mb-4"
                required
              />
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}