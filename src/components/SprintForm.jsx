import { useState } from 'react';
import { X, Calendar, Users, Target } from 'lucide-react';

export default function SprintForm({ company, onSubmit, onClose }) {
  const [formData, setFormData] = useState({
    name: '',
    startDate: '',
    endDate: '',
    goal: '',
    members: []
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const toggleMember = (memberId) => {
    setFormData({
      ...formData,
      members: formData.members.includes(memberId)
        ? formData.members.filter(id => id !== memberId)
        : [...formData.members, memberId]
    });
  };

  const getTwoWeeksFromNow = () => {
    const date = new Date();
    date.setDate(date.getDate() + 14);
    return date.toISOString().split('T')[0];
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-900">Create New Sprint</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Target size={16} className="inline mr-1" />
              Sprint Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Sprint 1, Feature Development Sprint"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar size={16} className="inline mr-1" />
                Start Date
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                End Date (2 weeks recommended)
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                min={formData.startDate || new Date().toISOString().split('T')[0]}
                placeholder={getTwoWeeksFromNow()}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sprint Goal (Optional)
            </label>
            <textarea
              value={formData.goal}
              onChange={(e) => setFormData({...formData, goal: e.target.value})}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 h-20"
              placeholder="What do you want to achieve in this sprint?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <Users size={16} className="inline mr-1" />
              Sprint Team Members
            </label>
            <div className="grid grid-cols-2 gap-3 max-h-40 overflow-y-auto">
              {company?.members?.map((member) => (
                <label
                  key={member.user._id}
                  className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={formData.members.includes(member.user._id)}
                    onChange={() => toggleMember(member.user._id)}
                    className="rounded text-blue-600"
                  />
                  <div>
                    <div className="font-medium text-gray-900">{member.user.name}</div>
                    <div className="text-sm text-gray-500">{member.role}</div>
                  </div>
                </label>
              )) || []}
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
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
              Create Sprint
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}