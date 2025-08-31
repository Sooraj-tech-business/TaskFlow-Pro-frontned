import { Edit, Trash2, User } from 'lucide-react';

export default function TaskList({ tasks, onUpdateTask, onDeleteTask, onEditTask }) {
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'border-l-red-500 bg-red-50';
      case 'medium': return 'border-l-yellow-500 bg-yellow-50';
      case 'low': return 'border-l-green-500 bg-green-50';
      default: return 'border-l-gray-500 bg-gray-50';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'review': return 'bg-purple-100 text-purple-800';
      case 'complete': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="space-y-4">
      {tasks.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>No tasks yet. Create your first task to get started!</p>
        </div>
      ) : (
        tasks.map((task) => (
          <div
            key={task._id}
            className={`bg-white border-l-4 rounded-lg shadow-sm p-6 ${getPriorityColor(task.priority)}`}
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{task.title}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                    {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                  </span>
                  <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                    {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                  </span>
                </div>
                
                {task.description && (
                  <p className="text-gray-600 mb-3">{task.description}</p>
                )}
                
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <div className="flex items-center space-x-1">
                    <User size={14} />
                    <span>{task.assignedTo?.name}</span>
                  </div>
                  
                  {task.isMultiDay ? (
                    <span>
                      {formatDate(task.startDate)} - {formatDate(task.endDate)}
                    </span>
                  ) : (
                    <span>
                      {formatDate(task.startDate)}
                      {task.startTime && task.endTime && (
                        <span className="ml-2">
                          {task.startTime} - {task.endTime}
                        </span>
                      )}
                    </span>
                  )}
                  
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                    {task.category.charAt(0).toUpperCase() + task.category.slice(1)}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center space-x-2 ml-4">
                <button
                  onClick={() => onEditTask(task)}
                  className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={() => onDeleteTask(task._id)}
                  className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}