import { useState } from 'react';
import { Users, Settings, Trash2, Shield, User } from 'lucide-react';
import { companyAPI } from '../services/api';

export default function MemberManagement({ company, user, onUpdate }) {
  const [editingMember, setEditingMember] = useState(null);

  const isOwner = company.owner === user._id;
  if (!isOwner) return null;

  const handleUpdateMember = async (memberId, updates) => {
    try {
      const response = await companyAPI.updateMember(company._id, memberId, updates);
      onUpdate(response.data);
      setEditingMember(null);
    } catch (error) {
      alert('Error updating member');
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!confirm('Remove this member from the company?')) return;
    
    try {
      const response = await companyAPI.removeMember(company._id, memberId);
      onUpdate(response.data);
    } catch (error) {
      alert('Error removing member');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center space-x-2 mb-6">
        <Users size={20} />
        <h3 className="text-lg font-semibold">Team Members</h3>
      </div>

      <div className="space-y-4">
        {company.members?.map((member) => (
          <div key={member._id} className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <User size={20} className="text-blue-600" />
              </div>
              <div>
                <h4 className="font-medium">{member.user.name}</h4>
                <p className="text-sm text-gray-600">{member.user.email}</p>
                <div className="flex items-center space-x-2 mt-1">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    member.role === 'admin' ? 'bg-red-100 text-red-800' :
                    member.role === 'manager' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setEditingMember(member)}
                className="p-2 text-gray-500 hover:text-blue-600"
              >
                <Settings size={16} />
              </button>
              <button
                onClick={() => handleRemoveMember(member._id)}
                className="p-2 text-gray-500 hover:text-red-600"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editingMember && (
        <MemberEditModal
          member={editingMember}
          onSave={handleUpdateMember}
          onClose={() => setEditingMember(null)}
        />
      )}
    </div>
  );
}

function MemberEditModal({ member, onSave, onClose }) {
  const [role, setRole] = useState(member.role);
  const [permissions, setPermissions] = useState({
    canCreateTasks: member.permissions?.canCreateTasks || false,
    canEditAllTasks: member.permissions?.canEditAllTasks || false,
    canDeleteTasks: member.permissions?.canDeleteTasks || false,
    canManageMembers: member.permissions?.canManageMembers || false,
    canCreateSprints: member.permissions?.canCreateSprints || false
  });

  const handleSave = () => {
    onSave(member._id, { role, permissions });
  };

  const togglePermission = (permission) => {
    setPermissions({
      ...permissions,
      [permission]: !permissions[permission]
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex items-center space-x-2 mb-4">
          <Shield size={20} />
          <h3 className="text-lg font-semibold">Edit Member Permissions</h3>
        </div>

        <div className="space-y-4">
          <div>
            <h4 className="font-medium mb-2">{member.user.name}</h4>
            <p className="text-sm text-gray-600 mb-4">{member.user.email}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-lg"
            >
              <option value="member">Member</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Permissions</label>
            <div className="space-y-2">
              {Object.entries({
                canCreateTasks: 'Create Tasks',
                canEditAllTasks: 'Edit All Tasks',
                canDeleteTasks: 'Delete Tasks',
                canManageMembers: 'Manage Members',
                canCreateSprints: 'Create Sprints'
              }).map(([key, label]) => (
                <label key={key} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={permissions[key]}
                    onChange={() => togglePermission(key)}
                    className="rounded"
                  />
                  <span className="text-sm">{label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex space-x-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}