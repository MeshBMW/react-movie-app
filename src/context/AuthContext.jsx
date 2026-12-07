import { useEffect, useState } from 'react';
import { account, ID } from "../services/appwrite.js";
import { AuthContext } from "./auth-context.js";

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const checkUserStatus = async () => {
        try {
            const accountData = await account.get();
            setUser(accountData);
        } catch {
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let ignore = false;

        account.get()
            .then((accountData) => {
                if (!ignore) setUser(accountData);
            })
            .catch(() => {
                if (!ignore) setUser(null);
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });

        return () => {
            ignore = true;
        };
    }, []);

    const login = async (email, password) => {
        await account.createEmailPasswordSession({ email, password });
        await checkUserStatus();
    };

    const register = async (email, password, name) => {
        await account.create({ userId: ID.unique(), email, password, name });
        await login(email, password);
    };

    const logout = async () => {
        await account.deleteSession('current');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{user, loading, login, register, logout}}>
            {!loading && children}
        </AuthContext.Provider>
    );
};