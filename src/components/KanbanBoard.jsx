import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { User, X } from 'lucide-react';
import { useState } from 'react';

const statusColumns = [
  { id: 'pending', title: 'Pending', color: 'bg-yellow-100 border-yellow-300' },
  { id: 'active', title: 'Active', color: 'bg-blue-100 border-blue-300' },
  { id: 'review', title: 'Review', color: 'bg-purple-100 border-purple-300' },
  { id: 'complete', title: 'Complete', color: 'bg-green-100 border-green-300' }
];

export default function KanbanBoard({ tasks, onUpdateTask }) {
  const [selectedTask, setSelectedTask] = useState(null);

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const { draggableId, destination } = result;
    const task = tasks.find(t => t._id === draggableId);
    
    if (task && task.status !== destination.droppableId) {
      onUpdateTask(task._id, { ...task, status: destination.droppableId });
    }
  };

  const getTasksByStatus = (status) => {
    return tasks.filter(task => task.status === status);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'border-l-red-500';
      case 'medium': return 'border-l-yellow-500';
      case 'low': return 'border-l-green-500';
      default: return 'border-l-gray-500';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {statusColumns.map(column => (
          <div key={column.id} className={`rounded-lg border-2 ${column.color} p-4`}>
            <h3 className="font-semibold text-gray-800 mb-4 text-center">
              {column.title} ({getTasksByStatus(column.id).length})
            </h3>
            
            <Droppable droppableId={column.id}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`min-h-[400px] space-y-3 ${
                    snapshot.isDraggingOver ? 'bg-gray-50' : ''
                  }`}
                >
                  {getTasksByStatus(column.id).map((task, index) => (
                    <Draggable key={task._id} draggableId={task._id} index={index}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={`bg-white border-l-4 rounded-lg shadow-sm p-4 cursor-move ${
                            getPriorityColor(task.priority)
                          } ${snapshot.isDragging ? 'shadow-lg' : ''}`}
                          onClick={() => setSelectedTask(task)}
                        >
                          <h4 className="font-medium text-gray-900 mb-2">{task.title}</h4>
                          
                          {task.description && (
                            <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                              {task.description}
                            </p>
                          )}
                          
                          <div className="space-y-2">
                            <div className="flex items-center space-x-1 text-xs text-gray-500">
                              <User size={12} />
                              <span>{task.assignedTo?.name}</span>
                            </div>
                            
                            <div className="flex justify-between items-center text-xs">
                              <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded">
                                {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                              </span>
                              
                              <span className="text-gray-500">
                                {task.isMultiDay ? (
                                  `${formatDate(task.startDate)} - ${formatDate(task.endDate)}`
                                ) : (
                                  formatDate(task.startDate)
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
      
      {selectedTask && (
        <TaskDetailModal 
          task={selectedTask} 
          onClose={() => setSelectedTask(null)} 
        />
      )}
    </DragDropContext>
  );
}

function TaskDetailModal({ task, onClose }) {
  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString();
  };

  const formatTime = (timeString) => {
    if (!timeString) return '--:--';
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-4 sm:p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">{task.title}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>
        
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-gray-700 mb-2">Description</h3>
            <p className="text-gray-600">{task.description || 'No description provided'}</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">Priority</h3>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                task.priority === 'high' ? 'bg-red-100 text-red-800' :
                task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                'bg-green-100 text-green-800'
              }`}>
                {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
              </span>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">Status</h3>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                task.status === 'active' ? 'bg-blue-100 text-blue-800' :
                task.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                task.status === 'review' ? 'bg-purple-100 text-purple-800' :
                'bg-green-100 text-green-800'
              }`}>
                {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
              </span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">Category</h3>
              <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                {task.category.charAt(0).toUpperCase() + task.category.slice(1)}
              </span>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">Assigned To</h3>
              <div className="flex items-center space-x-2">
                <User size={16} className="text-gray-500" />
                <span className="text-gray-600">{task.assignedTo?.name || 'Unassigned'}</span>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold text-gray-700 mb-2">Schedule</h3>
            <div className="bg-gray-50 p-4 rounded-lg">
              {task.isMultiDay ? (
                <div>
                  <p><strong>Start Date:</strong> {formatDate(task.startDate)}</p>
                  <p><strong>End Date:</strong> {formatDate(task.endDate)}</p>
                  <p className="text-sm text-gray-500 mt-1">Multi-day task</p>
                </div>
              ) : (
                <div>
                  <p><strong>Date:</strong> {formatDate(task.startDate)}</p>
                  <p><strong>Time:</strong> {formatTime(task.startTime)} - {formatTime(task.endTime)}</p>
                </div>
              )}
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold text-gray-700 mb-2">Created</h3>
            <p className="text-gray-600">{task.createdAt ? new Date(task.createdAt).toLocaleString() : 'Not available'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}