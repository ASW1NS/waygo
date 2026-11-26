import { Navigate, Outlet } from 'react-router-dom'

function ProtectedRoute() {
  const accessToken = sessionStorage.getItem('access_token')

  return accessToken ? <Outlet /> : <Navigate to="/userlogin" replace />
}

export default ProtectedRoute