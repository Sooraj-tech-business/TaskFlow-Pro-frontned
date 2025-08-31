import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Clock, User, Calendar } from 'lucide-react';

export default function CalendarView({ tasks }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [viewMode, setViewMode] = useState('month');

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const getTasksForDate = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    return tasks.filter(task => {
      if (task.isMultiDay) {
        const startDate = new Date(task.startDate);
        const endDate = new Date(task.endDate);
        return date >= startDate && date <= endDate;
      } else {
        return task.startDate && task.startDate.split('T')[0] === dateStr;
      }
    });
  };

  const navigateMonth = (direction) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1));
  };

  const formatTime = (timeString) => {
    if (!timeString) return '';
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const renderCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = [];

    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-36 border border-gray-100 bg-gray-50"></div>);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const dayTasks = getTasksForDate(date);
      const isToday = new Date().toDateString() === date.toDateString();
      const isSelected = selectedDate && selectedDate.toDateString() === date.toDateString();
      const hasHighPriority = dayTasks.some(task => task.priority === 'high');

      days.push(
        <div 
          key={day} 
          className={`h-36 border border-gray-100 p-2 overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-md ${
            isToday ? 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-300' : 
            isSelected ? 'bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-300' :
            hasHighPriority ? 'bg-gradient-to-br from-red-50 to-red-100' :
            dayTasks.length > 0 ? 'bg-gradient-to-br from-green-50 to-green-100' : 'bg-white hover:bg-gray-50'
          }`}
          onClick={() => setSelectedDate(date)}
        >
          <div className="flex justify-between items-center mb-2">
            <div className={`text-sm font-semibold ${
              isToday ? 'text-blue-700' : 
              isSelected ? 'text-indigo-700' :
              'text-gray-900'
            }`}>
              {day}
            </div>
            {dayTasks.length > 0 && (
              <div className="flex items-center space-x-1">
                <div className={`w-2 h-2 rounded-full ${
                  hasHighPriority ? 'bg-red-500' :
                  dayTasks.some(task => task.priority === 'medium') ? 'bg-yellow-500' :
                  'bg-green-500'
                }`}></div>
                <span className="text-xs text-gray-600">{dayTasks.length}</span>
              </div>
            )}
          </div>
          
          <div className="space-y-1">
            {dayTasks.slice(0, 2).map((task, index) => (
              <div
                key={`${task._id}-${index}`}
                className={`text-xs p-2 rounded-lg shadow-sm border-l-2 bg-white/80 backdrop-blur-sm ${
                  task.priority === 'high' ? 'border-l-red-400' :
                  task.priority === 'medium' ? 'border-l-yellow-400' :
                  'border-l-green-400'
                }`}
                title={`${task.title} - ${task.assignedTo?.name}`}
              >
                <div className="font-medium text-gray-800 truncate">{task.title}</div>
                <div className="flex items-center justify-between mt-1">
                  <div className="flex items-center space-x-1 text-gray-600">
                    <User size={10} />
                    <span className="truncate">{task.assignedTo?.name}</span>
                  </div>
                  {task.startTime && (
                    <div className="flex items-center space-x-1 text-gray-500">
                      <Clock size={10} />
                      <span>{formatTime(task.startTime)}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {dayTasks.length > 2 && (
              <div className="text-xs text-center py-1 bg-white/60 rounded text-gray-600 font-medium">
                +{dayTasks.length - 2} more tasks
              </div>
            )}
          </div>
        </div>
      );
    }

    return days;
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => navigateMonth(-1)}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          
          <h2 className="text-2xl font-bold">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
          
          <button
            onClick={() => navigateMonth(1)}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-400 rounded-full"></div>
              <span>High Priority</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
              <span>Medium Priority</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-400 rounded-full"></div>
              <span>Low Priority</span>
            </div>
          </div>
          
          <div className="text-sm opacity-90">
            Total Tasks: {tasks.length}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-7">
        {dayNames.map(day => (
          <div key={day} className="p-4 text-center font-semibold text-gray-700 bg-gray-50 border-b border-gray-200">
            {day}
          </div>
        ))}
        {renderCalendarDays()}
      </div>
      
      {selectedDate && (
        <TaskDetailSidebar 
          date={selectedDate} 
          tasks={getTasksForDate(selectedDate)}
          onClose={() => setSelectedDate(null)}
        />
      )}
    </div>
  );
}

function TaskDetailSidebar({ date, tasks, onClose }) {
  const formatTime = (timeString) => {
    if (!timeString) return '';
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-white shadow-2xl z-50 transform transition-transform duration-300">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold">{date.toLocaleDateString('en-US', { weekday: 'long' })}</h3>
            <p className="text-indigo-100">{date.toLocaleDateString()}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg">
            <ChevronRight size={20} />
          </button>
        </div>
        <div className="mt-4 text-sm">
          {tasks.length} task{tasks.length !== 1 ? 's' : ''} scheduled
        </div>
      </div>
      
      <div className="p-6 overflow-y-auto h-full pb-20">
        {tasks.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Calendar size={48} className="mx-auto mb-4 opacity-50" />
            <p>No tasks scheduled for this day</p>
          </div>
        ) : (
          <div className="space-y-4">
            {tasks.map((task) => (
              <div key={task._id} className={`p-4 rounded-lg border-l-4 bg-gradient-to-r ${
                task.priority === 'high' ? 'border-l-red-500 from-red-50 to-red-100' :
                task.priority === 'medium' ? 'border-l-yellow-500 from-yellow-50 to-yellow-100' :
                'border-l-green-500 from-green-50 to-green-100'
              }`}>
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-gray-900">{task.title}</h4>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    task.status === 'active' ? 'bg-blue-100 text-blue-800' :
                    task.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    task.status === 'review' ? 'bg-purple-100 text-purple-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                  </span>
                </div>
                
                {task.description && (
                  <p className="text-gray-600 text-sm mb-3">{task.description}</p>
                )}
                
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center space-x-2">
                    <User size={14} />
                    <span>{task.assignedTo?.name}</span>
                  </div>
                  
                  {task.startTime && task.endTime && (
                    <div className="flex items-center space-x-2">
                      <Clock size={14} />
                      <span>{formatTime(task.startTime)} - {formatTime(task.endTime)}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${
                      task.priority === 'high' ? 'bg-red-500' :
                      task.priority === 'medium' ? 'bg-yellow-500' :
                      'bg-green-500'
                    }`}></div>
                    <span>{task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}