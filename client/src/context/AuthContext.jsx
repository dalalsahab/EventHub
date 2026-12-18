import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../utils/axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Restore user session when the app loads
    useEffect(() => {
        const storedUser = localStorage.getItem("user");

        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (error) {
                localStorage.removeItem("user");
                localStorage.removeItem("token");
            }
        }

        setLoading(false);
    }, []);

    // Register a new user
    const register = async (name, email, password) => {
        try {
            const { data } = await api.post("/auth/register", {
                name,
                email,
                password,
            });

            return data;
        } catch (error) {
            console.error("Registration failed:", error);
            throw error;
        }
    };

    // Verify OTP
    const verifyOtp = async (email, otp) => {
        try {
            const { data } = await api.post("/auth/verify-otp", {
                email,
                otp,
            });

            setUser(data);
            localStorage.setItem("user", JSON.stringify(data));

            if (data.token) {
                localStorage.setItem("token", data.token);
            }

            return data;
        } catch (error) {
            console.error("OTP verification failed:", error);
            throw error;
        }
    };

    // Login user
    const login = async (email, password) => {
        try {
            const { data } = await api.post("/auth/login", {
                email,
                password,
            });

            setUser(data);
            localStorage.setItem("user", JSON.stringify(data));
            localStorage.setItem("token", data.token);

            return data;
        } catch (error) {
            console.error("Login failed:", error);
            throw error;
        }
    };

    // Logout user
    const logout = () => {
        setUser(null);
        localStorage.removeItem("user");
        localStorage.removeItem("token");
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                register,
                verifyOtp,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// Custom hook to access authentication context
export const useAuth = () => {
    return useContext(AuthContext);
};
