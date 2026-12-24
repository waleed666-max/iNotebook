import './App.css';

import Navbar from './components/Navbar';
import  Home  from './components/Home';
import  About  from './components/About';
import Alert from './components/Alert';
import UpdateModal from './components/UpdateModal';
import Login from './components/Login';
import Signup from './components/Signup';
import  { useState } from 'react';


import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import NoteState from './context/notes/NoteState';

function App() {
  const [alert, setAlert] = useState(null);

   const showAlert = (message,type)=>{
      setAlert({
         msg:message,
         type:type
      })
  setTimeout(() => {
  setAlert(null);
}, 3500);
   }
  return (
    <NoteState>
      
    <Router>
      <Navbar />
      <Alert alert={alert} />
      <UpdateModal />
      <div className="container">

      <Routes>
       <Route path="/" element={localStorage.getItem('token') ? <Home showAlert={showAlert} /> : <Navigate to="/login" replace />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login  showAlert={showAlert} />} />
        <Route path="/signup" element={<Signup   showAlert={showAlert} />} />
      </Routes>
     </div>
    </Router>
    </NoteState>
  );
}

export default App;
