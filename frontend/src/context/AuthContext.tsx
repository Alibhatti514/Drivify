import React, { createContext, useContext, useState, useEffect } from 'react';

export interface User {
    id: number;
    email: string;
    is_admin: boolean;
    first_name: string;
    last_name: string;
    name?: string;
    profile_picture?: string;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    login: (token: string, user: User) => void;
    logout: () => void;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(localStorage.getItem('token'));

    useEffect(() => {
        if (token) {
            const userStr = localStorage.getItem('user');
            if (userStr) {
                try {
                    const parsedUser = JSON.parse(userStr);
                    setUser(parsedUser);
                    
                    // Immediately background-refresh the user object bounds from true backend logic
                    import('../api/axios').then(({ default: api }) => {
                        api.get('/users/me', { headers: { Authorization: `Bearer ${token}` } })
                           .then(userRes => {
                               const liveUser = userRes.data;
                               liveUser.is_admin = liveUser.role === 'ADMIN';
                               setUser(liveUser);
                               localStorage.setItem('user', JSON.stringify(liveUser));
                           })
                           .catch(err => {
                               console.error("Failed to re-hydrate user:", err);
                               if (err.response?.status === 401) {
                                   setUser(null);
                                   setToken(null);
                                   localStorage.removeItem('token');
                                   localStorage.removeItem('user');
                               }
                           });
                    });
                } catch (e) {
                    console.error("Failed to parse user from localstorage");
                }
            }
        }
    }, [token]);

    const login = (newToken: string, newUser: User) => {
        setToken(newToken);
        setUser(newUser);
        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(newUser));
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated: !!token }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
