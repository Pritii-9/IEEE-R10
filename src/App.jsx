/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
import { useState, useEffect } from 'react';
import { useReducer } from 'react';


const App = () => {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [view, setView] = useState('login');

  useEffect(() => {
    if (token) {
      setView('dashboard');
    }
  }, [token]);

  return (
    <div className="min-h-screen bg-gray-100 p-8 font-sans">
      <h1 className="text-4xl font-bold text-center mb-8 text-indigo-700">Task Manager</h1>
      {!token && (
        <div className="max-w-md mx-auto bg-white p-6 rounded-xl shadow-lg">
          {view === 'login' ? (
            <Login setToken={setToken} setUser={setUser} setView={setView} />
          ) : (
            <Register setToken={setToken} setUser={setUser} setView={setView} />
          )}
        </div>
      )}
      {token && <Dashboard token={token} user={user} setToken={setToken} setUser={setUser} />}
    </div>
  );
};

// user registration
const Register = ({ setToken, setUser, setView }) => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const response = await fetch('http://localhost:5000/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (response.ok) {
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem('token', data.token);
        setMessage('Registration successful!');
        setView('dashboard');
      } else {
        setMessage(data.message || 'Registration failed');
      }
    } catch (error) {
      setMessage('Network error. Please try again.');
    }
  };

  return (
    <div className="text-center">
      <h2 className="text-2xl font-semibold mb-4 text-indigo-600">Register</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="name"
          placeholder="Name"
          onChange={handleChange}
          className="w-full p-3 rounded-lg border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          onChange={handleChange}
          className="w-full p-3 rounded-lg border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          onChange={handleChange}
          className="w-full p-3 rounded-lg border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          required
        />
        <button type="submit" className="w-full bg-indigo-600 text-white p-3 rounded-lg font-bold hover:bg-indigo-700 transition duration-300">
          Register
        </button>
      </form>
      {message && <div className="mt-4 text-sm text-red-500">{message}</div>}
      <button onClick={() => setView('login')} className="mt-4 text-indigo-500 hover:underline">
        Already have an account? Login here.
      </button>
    </div>
  );
};

// Component for user login
const Login = ({ setToken, setUser, setView }) => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const response = await fetch('http://localhost:5000/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (response.ok) {
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem('token', data.token);
        setMessage('Login successful!');
        setView('dashboard');
      } else {
        setMessage(data.message || 'Login failed');
      }
    } catch (error) {
      setMessage('Network error. Please try again.');
    }
  };

  return (
    <div className="text-center">
      <h2 className="text-2xl font-semibold mb-4 text-indigo-600">Login</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          name="email"
          placeholder="Email"
          onChange={handleChange}
          className="w-full p-3 rounded-lg border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          onChange={handleChange}
          className="w-full p-3 rounded-lg border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          required
        />
        <button type="submit" className="w-full bg-indigo-600 text-white p-3 rounded-lg font-bold hover:bg-indigo-700 transition duration-300">
          Login
        </button>
      </form>
      {message && <div className="mt-4 text-sm text-red-500">{message}</div>}
      <button onClick={() => setView('register')} className="mt-4 text-indigo-500 hover:underline">
        Don't have an account? Register here.
      </button>
    </div>
  );
};


//  main dashboard
const Dashboard = ({ token, user, setToken, setUser }) => {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [showAddTask, setShowAddTask] = useState(false);
  const [showEditTask, setShowEditTask] = useState(null);

  useEffect(() => {
    fetchTasks();
    fetchUsers();
  }, [token]);

  const fetchTasks = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/tasks', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) {
        setTasks(data);
      }
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/users', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) {
        setUsers(data);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  };

  const handleDeleteTask = async (taskId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${taskId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        fetchTasks(); // Refresh tasks
      }
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  return (
    <div className="max-w-5xl mx-auto bg-white p-8 rounded-xl shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-semibold text-indigo-600">Task Dashboard</h2>
        <div className="flex space-x-4">
          <button onClick={() => setShowAddTask(!showAddTask)} className="bg-indigo-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-indigo-600 transition duration-300">
            {showAddTask ? 'Cancel' : 'Add New Task'}
          </button>
          <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-red-600 transition duration-300">
            Logout
          </button>
        </div>
      </div>
      {showAddTask && <AddTaskForm token={token} users={users} fetchTasks={fetchTasks} setShowAddTask={setShowAddTask} />}
      <div className="mt-8">
        <h3 className="text-2xl font-bold text-gray-800 mb-4">Your Tasks</h3>
        <ul className="space-y-4">
          {tasks.length > 0 ? (
            tasks.map((task) => (
              <li key={task._id} className="bg-gray-50 p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="text-lg font-bold">{task.title}</h4>
                    <p className="text-sm text-gray-600">Status: <span className={`font-semibold ${task.status === 'completed' ? 'text-green-600' : 'text-yellow-600'}`}>{task.status}</span></p>
                    <p className="text-sm text-gray-600">Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}</p>
                    <p className="text-sm text-gray-600">Assigned to: {task.assignedUser ? task.assignedUser.name : 'Unknown'}</p>
                  </div>
                  <div className="space-x-2">
                    <button onClick={() => setShowEditTask(task)} className="bg-blue-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-blue-600 transition duration-300">
                      Edit
                    </button>
                    <button onClick={() => handleDeleteTask(task._id)} className="bg-red-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-600 transition duration-300">
                      Delete
                    </button>
                  </div>
                </div>
                {showEditTask && showEditTask._id === task._id && (
                  <EditTaskForm
                    token={token}
                    task={showEditTask}
                    users={users}
                    fetchTasks={fetchTasks}
                    setShowEditTask={setShowEditTask}
                  />
                )}
              </li>
            ))
          ) : (
            <p className="text-center text-gray-500">No tasks found. Create one!</p>
          )}
        </ul>
      </div>
    </div>
  );
};

//  adding a new task
const AddTaskForm = ({ token, users, fetchTasks, setShowAddTask }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
    assignedUser: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        fetchTasks();
        setShowAddTask(false);
      }
    } catch (error) {
      console.error('Failed to add task:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="mt-8 bg-gray-100 p-6 rounded-lg shadow-inner">
      <h4 className="text-xl font-bold mb-4">Add a New Task</h4>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="title"
          placeholder="Task Title"
          onChange={handleChange}
          className="w-full p-3 rounded-lg border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          required
        />
        <textarea
          name="description"
          placeholder="Description"
          onChange={handleChange}
          className="w-full p-3 rounded-lg border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        ></textarea>
        <input
          type="date"
          name="dueDate"
          onChange={handleChange}
          className="w-full p-3 rounded-lg border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <select
          name="assignedUser"
          onChange={handleChange}
          className="w-full p-3 rounded-lg border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          required
        >
          <option value="">-- Assign to User --</option>
          {users.map((u) => (
            <option key={u._id} value={u._id}>{u.name}</option>
          ))}
        </select>
        <button type="submit" className="w-full bg-green-600 text-white p-3 rounded-lg font-bold hover:bg-green-700 transition duration-300">
          Create Task
        </button>
      </form>
    </div>
  );
};

//  editing an existing task
const EditTaskForm = ({ token, task, users, fetchTasks, setShowEditTask }) => {
  const [formData, setFormData] = useState({
    title: task.title,
    description: task.description || '',
    status: task.status,
    dueDate: task.dueDate ? task.dueDate.split('T')[0] : '', // Format date for input
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${task._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        fetchTasks();
        setShowEditTask(null);
      }
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="mt-4 bg-yellow-50 p-4 rounded-lg border border-yellow-200">
      <h5 className="text-lg font-semibold mb-2">Edit Task</h5>
      <form onSubmit={handleSubmit} className="space-y-2">
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          className="w-full p-2 rounded-lg border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
          required
        />
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          className="w-full p-2 rounded-lg border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
        ></textarea>
        <div className="flex items-center space-x-4">
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="p-2 rounded-lg border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
            required
          >
            <option value="pending">Pending</option>
            <option value="in-progress">In-Progress</option>
            <option value="completed">Completed</option>
          </select>
          <input
            type="date"
            name="dueDate"
            value={formData.dueDate}
            onChange={handleChange}
            className="p-2 rounded-lg border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <div className="flex justify-end space-x-2 mt-2">
          <button type="submit" className="bg-blue-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-blue-700 transition duration-300">
            Save Changes
          </button>
          <button type="button" onClick={() => setShowEditTask(null)} className="bg-gray-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-gray-600 transition duration-300">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default App;
