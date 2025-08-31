import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Plus, User, Clock, Target, ChevronDown, ChevronRight } from 'lucide-react';
import StoryForm from './StoryForm';
import TaskForm from './TaskForm';

const columns = [
  { id: 'todo', title: 'To Do', color: 'bg-gray-100 border-gray-300' },
  { id: 'inprogress', title: 'In Progress', color: 'bg-blue-100 border-blue-300' },
  { id: 'done', title: 'Done', color: 'bg-green-100 border-green-300' }
];

export default function SprintBoard({ sprint, company }) {
  const [stories, setStories] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [expandedStories, setExpandedStories] = useState({});
  const [showStoryForm, setShowStoryForm] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [selectedStory, setSelectedStory] = useState(null);

  useEffect(() => {
    if (sprint) {
      loadSprintDetails();
    }
  }, [sprint]);

  const loadSprintDetails = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/sprints/${sprint._id}/details`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      setStories(data.stories || []);
      setTasks(data.tasks || []);
    } catch (error) {
      console.error('Error loading sprint details:', error);
      setStories([]);
      setTasks([]);
    }
  };

  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    const { draggableId, destination, source } = result;
    
    if (draggableId.startsWith('story-')) {
      const storyId = draggableId.replace('story-', '');
      const story = stories.find(s => s._id === storyId);
      
      if (story && story.status !== destination.droppableId) {
        try {
          await fetch(`http://localhost:5000/api/sprints/stories/${storyId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ status: destination.droppableId })
          });
          
          setStories(stories.map(s => 
            s._id === storyId ? { ...s, status: destination.droppableId } : s
          ));
        } catch (error) {
          console.error('Error updating story:', error);
        }
      }
    } else if (draggableId.startsWith('task-')) {
      const taskId = draggableId.replace('task-', '');
      const task = tasks.find(t => t._id === taskId);
      const newStatus = destination.droppableId.split('-')[1];
      
      if (task && task.status !== newStatus) {
        try {
          await fetch(`http://localhost:5000/api/sprints/tasks/${taskId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ status: newStatus })
          });
          
          setTasks(tasks.map(t => 
            t._id === taskId ? { ...t, status: newStatus } : t
          ));
        } catch (error) {
          console.error('Error updating task:', error);
        }
      }
    }
  };

  const getStoriesByStatus = (status) => {
    return stories.filter(story => story.status === status);
  };

  const getTasksByStory = (storyId) => {
    return tasks.filter(task => task.story === storyId);
  };

  const toggleStoryExpansion = (storyId) => {
    setExpandedStories({
      ...expandedStories,
      [storyId]: !expandedStories[storyId]
    });
  };

  const handleCreateStory = async (storyData) => {
    try {
      const response = await fetch(`http://localhost:5000/api/sprints/${sprint._id}/stories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(storyData)
      });
      
      if (!response.ok) {
        throw new Error('Failed to create story');
      }
      
      const newStory = await response.json();
      setStories([...stories, newStory]);
      setShowStoryForm(false);
    } catch (error) {
      console.error('Error creating story:', error);
      alert('Error creating story');
    }
  };

  const handleCreateTask = async (taskData) => {
    try {
      const response = await fetch(`http://localhost:5000/api/sprints/stories/${selectedStory}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(taskData)
      });
      
      if (!response.ok) {
        throw new Error('Failed to create task');
      }
      
      const newTask = await response.json();
      setTasks([...tasks, newTask]);
      setShowTaskForm(false);
      setSelectedStory(null);
      
      // Reload sprint details to ensure we have the latest data
      loadSprintDetails();
    } catch (error) {
      console.error('Error creating task:', error);
      alert('Error creating task');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold text-gray-900">{sprint.name}</h3>
            <p className="text-gray-600 mt-1">{sprint.goal}</p>
            <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
              <span>{new Date(sprint.startDate).toLocaleDateString()} - {new Date(sprint.endDate).toLocaleDateString()}</span>
              <span>{sprint.members.length} members</span>
              <span>{stories.length} stories</span>
            </div>
          </div>
          <button
            onClick={() => setShowStoryForm(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus size={16} />
            <span>Add Story</span>
          </button>
        </div>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="p-6">
          <div className="space-y-6">
            {stories.map((story) => (
              <div key={story._id} className="bg-white border rounded-lg shadow-sm">
                <div className={`p-4 border-l-4 ${
                  story.priority === 'high' ? 'border-l-red-500 bg-red-50' :
                  story.priority === 'medium' ? 'border-l-yellow-500 bg-yellow-50' :
                  'border-l-green-500 bg-green-50'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <h4 className="font-semibold text-gray-900">{story.title}</h4>
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        {story.storyPoints} pts
                      </span>
                      <div className="flex items-center space-x-1 text-sm text-gray-600">
                        <User size={14} />
                        <span>{story.assignedTo?.name || 'Unassigned'}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedStory(story._id);
                        setShowTaskForm(true);
                      }}
                      className="flex items-center space-x-1 px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                    >
                      <Plus size={14} />
                      <span>Add Task</span>
                    </button>
                  </div>
                  {story.description && (
                    <p className="text-sm text-gray-600 mt-2">{story.description}</p>
                  )}
                </div>
                
                <div className="grid grid-cols-3 gap-4 p-4">
                  {columns.map(column => (
                    <div key={column.id} className={`rounded border ${column.color} p-3`}>
                      <h5 className="font-medium text-gray-700 mb-3 text-center">
                        {column.title}
                      </h5>
                      
                      <Droppable droppableId={`${story._id}-${column.id}`}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.droppableProps}
                            className={`min-h-[200px] space-y-2 ${
                              snapshot.isDraggingOver ? 'bg-gray-50' : ''
                            }`}
                          >
                            {tasks
                              .filter(task => task.story === story._id && task.status === column.id)
                              .map((task, index) => (
                              <Draggable key={task._id} draggableId={`task-${task._id}`} index={index}>
                                {(provided, snapshot) => (
                                  <div
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    {...provided.dragHandleProps}
                                    className={`bg-white rounded p-3 shadow-sm border cursor-move ${
                                      snapshot.isDragging ? 'shadow-lg' : ''
                                    }`}
                                  >
                                    <div className="font-medium text-sm text-gray-900 mb-2">
                                      {task.title}
                                    </div>
                                    <div className="flex items-center justify-between text-xs text-gray-600">
                                      <div className="flex items-center space-x-1">
                                        <User size={10} />
                                        <span>{task.assignedTo?.name}</span>
                                      </div>
                                      <span>{task.estimatedHours}h</span>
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
              </div>
            ))}
          </div>
        </div>
      </DragDropContext>

      {showStoryForm && (
        <StoryForm
          sprint={sprint}
          company={company}
          onSubmit={handleCreateStory}
          onClose={() => setShowStoryForm(false)}
        />
      )}

      {showTaskForm && selectedStory && (
        <TaskForm
          storyId={selectedStory}
          company={company}
          onSubmit={handleCreateTask}
          onClose={() => {
            setShowTaskForm(false);
            setSelectedStory(null);
          }}
        />
      )}
    </div>
  );
}