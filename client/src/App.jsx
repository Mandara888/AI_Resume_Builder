import React, { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import Home from './Pages/Home';
import Layout from './Pages/Layout';
import Dashboard from './Pages/Dashboard';
import ResumeBuilder from './Pages/ResumeBuilder';
import Preview from './Pages/Preview';
import Login from './Pages/Login';
import api from './configs/api';
import { login, setLoading } from './features/authSlice';
import { Toaster } from 'react-hot-toast';
import InterviewCoach from './Pages/InterviewCoach';
import OutreachHub from './Pages/OutreachHub';

const App = () => {
  const dispatch = useDispatch();

  const getUserData = async () => {
    const token = localStorage.getItem('token');
    try {
      if (token) {
        const { data } = await api.get('/api/users/data', {
          headers: { Authorization: token },
        });
        if (data.user) {
          dispatch(login({ token, user: data.user }));
        }
      }
    } catch (error) {
      console.log(error.message);
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    getUserData();
  }, []);

  return (
    <>
      <Toaster />
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='login' element={<Login />} />
        <Route path='app' element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path='builder/:resumeId' element={<ResumeBuilder />} />
          <Route path='interview-coach' element={<InterviewCoach />} />
          <Route path='outreach' element={<OutreachHub />} />
        </Route>
        <Route path='view/:resumeId' element={<Preview />} />
      </Routes>
    </>
  );
};

export default App;