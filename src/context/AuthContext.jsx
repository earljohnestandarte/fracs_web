import { useEffect, createContext, useState, useContext } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    
    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, [])

    const login = (userData) => {
        if(!userData) {
            console.error("Login failed: No user data provided");
            return;
        }
        setUser(userData);
        localStorage.setItem("user", JSON.stringify(userData));
        return userData;
    }

    const logout = () => {
        setUser(null);
        localStorage.removeItem("user");
    }

    const loading = () => {
        return !user;
    }
    
    return(
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext);