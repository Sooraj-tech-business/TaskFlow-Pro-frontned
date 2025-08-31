import { useState, useEffect } from 'react';
import { Plus, Calendar, Users, Target, Clock } from 'lucide-react';
import SprintBoard from './SprintBoard';
import SprintForm from './SprintForm';

export default function SprintManager({ company, user }) {
  const [sprints, setSprints] = useState([]);
  const [selectedSprint, setSelectedSprint] = useState(null);
  const [showSprintForm, setShowSprintForm] = useState(false);

  useEffect(() => {
    if (company) {
      loadSprints();
    }
  }, [company]);

  const loadSprints = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/sprints/company/${company._id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      setSprints(data);
      if (data.length > 0 && !selectedSprint) {
        setSelectedSprint(data[0]);
      }
    } catch (error) {
      console.error('Error loading sprints:', error);
    }
  };

  const handleCreateSprint = async (sprintData) => {
    try {
      const response = await fetch('http://localhost:5000/api/sprints', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ ...sprintData, company: company._id })
      });
      const newSprint = await response.json();
      setSprints([newSprint, ...sprints]);
      setSelectedSprint(newSprint);
      setShowSprintForm(false);
    } catch (error) {
      alert('Error creating sprint');
    }
  };

  const getSprintStatus = (sprint) => {
    const now = new Date();
    const start = new Date(sprint.startDate);
    const end = new Date(sprint.endDate);
    
    if (now < start) return 'upcoming';
    if (now > end) return 'completed';
    return 'active';
  };

  const getDaysRemaining = (sprint) => {
    const now = new Date();
    const end = new Date(sprint.endDate);
    const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    return diff;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Sprint Management</h2>
        <button
          onClick={() => setShowSprintForm(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          <Plus size={16} />
          <span>New Sprint</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="font-semibold text-gray-900 mb-4">Sprints</h3>
            <div className="space-y-3">
              {sprints.map((sprint) => {
                const status = getSprintStatus(sprint);
                const daysRemaining = getDaysRemaining(sprint);
                
                return (
                  <div
                    key={sprint._id}
                    onClick={() => setSelectedSprint(sprint)}
                    className={`p-3 rounded-lg cursor-pointer border-2 transition-colors ${
                      selectedSprint?._id === sprint._id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{sprint.name}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        status === 'active' ? 'bg-green-100 text-green-800' :
                        status === 'upcoming' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </span>
                    </div>
                    
                    <div className="space-y-1 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <Calendar size={12} />
                        <span>{new Date(sprint.startDate).toLocaleDateString()} - {new Date(sprint.endDate).toLocaleDateString()}</span>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        <Users size={12} />
                        <span>{sprint.members.length} members</span>
                      </div>
                      
                      {status === 'active' && (
                        <div className="flex items-center space-x-1">
                          <Clock size={12} />
                          <span className={daysRemaining > 0 ? 'text-green-600' : 'text-red-600'}>
                            {daysRemaining > 0 ? `${daysRemaining} days left` : 'Overdue'}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    {sprint.goal && (
                      <div className="mt-2 text-xs text-gray-500 truncate">
                        <Target size={10} className="inline mr-1" />
                        {sprint.goal}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          {selectedSprint ? (
            <SprintBoard sprint={selectedSprint} company={company} />
          ) : (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <Target size={48} className="mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Sprint Selected</h3>
              <p className="text-gray-600">Select a sprint from the sidebar or create a new one to get started.</p>
            </div>
          )}
        </div>
      </div>

      {showSprintForm && (
        <SprintForm
          company={company}
          onSubmit={handleCreateSprint}
          onClose={() => setShowSprintForm(false)}
        />
      )}
    </div>
  );
}