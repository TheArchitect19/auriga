import './App.css'
import AuthPage from './app/auth/AuthPage'
import Login from './app/auth/Login'
import { BrowserRouter , Routes ,Route } from 'react-router-dom'
import FamilyDashboard from './app/home/Home'
import Familytree from './app/Family-tree/Familytree'
import FamilyFormMobile from './app/Add-family-member/Familyform'
import RelationshipFormMobile from './app/Create-relationship/RelationshipForm'
import FamilyStatsMobile from './app/Family-stats/FamilyStats'
import Register from './app/auth/Register'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

function App() {

  return (
    <AuthProvider>
      <BrowserRouter >
        <Routes>
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />
          <Route path='/' element={<AuthPage />} />
          <Route path='/homepage' element={
            <ProtectedRoute>
              <FamilyDashboard />
            </ProtectedRoute>
          } />
          <Route path='/tree' element={<Familytree />} />
          <Route path='/familyform' element={<FamilyFormMobile />} />
          <Route path='/relationship' element={<RelationshipFormMobile />} />
          <Route path='/family-stats' element={<FamilyStatsMobile />} />
        </Routes>
      </BrowserRouter >
    </AuthProvider>
  )
}

export default App
