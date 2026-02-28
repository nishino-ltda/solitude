import React from 'react';
import { SolidProvider } from './SolidContext';
import MainLayout from './components/Layout';

const App: React.FC = () => {
    return (
        <SolidProvider>
            <MainLayout />
        </SolidProvider>
    );
};

export default App;
