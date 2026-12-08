import { useCallback, useEffect, useState } from 'react';
import { account, ID } from "../services/appwrite.js";
import { AuthContext } from "./auth-context.js";

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const refreshUser = useCallback(async () => {
        try {
            const accountData = await account.get();
            setUser(accountData);
            return accountData;
        } catch {
            setUser(null);
            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let ignore = false;

        account.get().then((accountData) => {
            if (!ignore) setUser(accountData);
        }).catch(() => {
            if (!ignore) setUser(null);
        }).finally(() => {
            if (!ignore) setLoading(false);
        });

        return () => {
            ignore = true;
        };
    }, []);

    const login = async (email, password) => {
        await account.createEmailPasswordSession({ email, password });
        const accountData = await account.get();
        setUser(accountData);
        setLoading(false);
    };

    const resendVerificationEmail = async () => {
        await account.createEmailVerification({
            url: `${window.location.origin}/verify-email`,
        });
    };

    const completeEmailVerification = useCallback(async (userId, secret) => {
        const result = await account.updateEmailVerification({ userId, secret });
        await refreshUser();
        return result;
    }, [refreshUser]);

    const register = async (email, password, name) => {
        await account.create({ userId: ID.unique(), email, password, name });
        await login(email, password);
        try {
            await resendVerificationEmail();
            return { verificationSent: true };
        } catch {
            return { verificationSent: false };
        }
    };

    const logout = async () => {
        await account.deleteSession('current');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            emailVerified: Boolean(user?.emailVerification),
            login,
            register,
            logout,
            refreshUser,
            resendVerificationEmail,
            completeEmailVerification,
        }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};