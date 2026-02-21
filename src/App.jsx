import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { StudentProvider } from './context/StudentContext';
import router from './router';

function App() {
  return (
    <AuthProvider>
      <StudentProvider>
        <RouterProvider router={router} />
      </StudentProvider>
    </AuthProvider>
  );
}

export default App;
