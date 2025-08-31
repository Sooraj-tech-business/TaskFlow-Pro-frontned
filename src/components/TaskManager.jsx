import { useState, useEffect } from 'react';
import { Plus, Calendar, List, Columns } from 'lucide-react';
import RegularTaskForm from './RegularTaskForm';
import TaskList from './TaskList';
import CalendarView from './CalendarView';
import KanbanBoard from './KanbanBoard';
import PermissionGuard from './PermissionGuard';
import { taskAPI } from '../services/api';

export default function TaskManager({ company, user }) {
  const [tasks, setTasks] = useState([]);
  const [view, setView] = useState('list');
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    if (company) {
      loadTasks();
    }
  }, [company]);

  const loadTasks = async () => {
    try {
      const response = await taskAPI.getByCompany(company._id);
      setTasks(response.data);
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  };

  const handleCreateTask = async (taskData) => {
    try {
      const response = await taskAPI.create({ 
        ...taskData, 
        company: company._id
      });
      setTasks([...tasks, response.data]);
      setShowTaskForm(false);
    } catch (error) {
      alert('Error creating task');
    }
  };

  const handleUpdateTask = async (taskId, taskData) => {
    try {
      const response = await taskAPI.update(taskId, taskData);
      setTasks(tasks.map(task => task._id === taskId ? response.data : task));
      setEditingTask(null);
    } catch (error) {
      alert('Error updating task');
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await taskAPI.delete(taskId);
      setTasks(tasks.filter(task => task._id !== taskId));
    } catch (error) {
      alert('Error deleting task');
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
        <div className="flex space-x-2 sm:space-x-4 w-full sm:w-auto overflow-x-auto">
          <button
            onClick={() => setView('list')}
            className={`flex items-center space-x-1 sm:space-x-2 px-3 sm:px-4 py-2 rounded-lg whitespace-nowrap ${
              view === 'list' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
            }`}
          >
            <List size={14} />
            <span className="text-sm">List</span>
          </button>
          <button
            onClick={() => setView('calendar')}
            className={`flex items-center space-x-1 sm:space-x-2 px-3 sm:px-4 py-2 rounded-lg whitespace-nowrap ${
              view === 'calendar' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
            }`}
          >
            <Calendar size={14} />
            <span className="text-sm">Calendar</span>
          </button>
          <button
            onClick={() => setView('board')}
            className={`flex items-center space-x-1 sm:space-x-2 px-3 sm:px-4 py-2 rounded-lg whitespace-nowrap ${
              view === 'board' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
            }`}
          >
            <Columns size={14} />
            <span className="text-sm">Board</span>
          </button>
        </div>

        <button
          onClick={() => setShowTaskForm(true)}
          className="flex items-center justify-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 w-full sm:w-auto"
        >
          <Plus size={16} />
          <span>Add Task</span>
        </button>
      </div>

      {view === 'list' && (
        <TaskList
          tasks={tasks}
          onUpdateTask={handleUpdateTask}
          onDeleteTask={handleDeleteTask}
          onEditTask={setEditingTask}
        />
      )}

      {view === 'calendar' && (
        <CalendarView tasks={tasks} />
      )}

      {view === 'board' && (
        <KanbanBoard
          tasks={tasks}
          onUpdateTask={handleUpdateTask}
        />
      )}

      {(showTaskForm || editingTask) && (
        <RegularTaskForm
          task={editingTask}
          company={company}
          onSubmit={editingTask ? 
            (data) => handleUpdateTask(editingTask._id, data) : 
            handleCreateTask
          }
          onClose={() => {
            setShowTaskForm(false);
            setEditingTask(null);
          }}
        />
      )}
    </div>
  );
}