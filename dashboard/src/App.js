import { jsx as _jsx } from "react/jsx-runtime";
import { SolidProvider } from './SolidContext';
import MainLayout from './components/Layout';
const App = () => {
    return (_jsx(SolidProvider, { children: _jsx(MainLayout, {}) }));
};
export default App;
