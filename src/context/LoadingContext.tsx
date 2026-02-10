import React, { createContext, useContext, useState, ReactNode } from "react";

interface ILoading {
    isLoading: boolean;
    setLoading: (value: boolean) => void;
}

const LoadingContext: React.Context<ILoading> = createContext<ILoading>({
    isLoading: false,
    setLoading: () => {},
});

export const LoadingProvider = ({ children }: { children: ReactNode }) => {
    const [isLoading, setLoading] = useState<boolean>(false);

    return (
        <LoadingContext.Provider value={{
            isLoading,
            setLoading
        }}>
            {children}
        </LoadingContext.Provider>
    );
};

export const useLoading = () => {
    const context: ILoading = useContext<ILoading>(LoadingContext);
    if (!context) {
        throw new Error('useLoading must be used within a LoadingProvider');
    }
    return context;
};

