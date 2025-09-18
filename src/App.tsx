import React from 'react';
import logo from './logo.svg';
import './App.css';
import './index.css';
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";


function App() {
   return (
    <div className="App min-h-screen flex items-center justify-center bg-gray-100">
      <div className="max-w-md w-full bg-white rounded shadow p-6">
        <h1 className="text-2xl font-bold mb-4">Todo List</h1>
        <TaskForm />
        <TaskList />
      </div>
    </div>
  );
}

export default App;
