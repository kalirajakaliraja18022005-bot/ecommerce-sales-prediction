import { createContext, useContext, useState } from 'react'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(() => {
    const saved = localStorage.getItem('customer')
    return saved ? JSON.parse(saved) : null
  })

  const login = (customerData) => {
    localStorage.setItem('customer', JSON.stringify(customerData))
    setCustomer(customerData)
  }

  const logout = () => {
    localStorage.removeItem('customer')
    setCustomer(null)
  }

  return (
    <AuthContext.Provider value={{ customer, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}