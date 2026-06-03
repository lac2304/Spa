import { Outlet } from 'react-router-dom';

import Header from '../components/Header';
import Footer from '../components/Footer';
import FloatingButtons from '../components/FloatingButtons';
import ScrollToTop from '../components/ScrollToTop';

export default function MainLayout() {
    return (
        <div className='min-h-screen flex flex-col bg-stone-50'>
            <ScrollToTop />
            <Header />

            <main className="flex-grow w-full pt-20">
                <Outlet />
            </main>

            <Footer />
            <FloatingButtons />
        </div>
    );
}