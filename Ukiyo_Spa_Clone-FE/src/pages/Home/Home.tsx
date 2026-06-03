import HeroBanner from "./components/HeroBanner" // Bỏ .tsx
import Introduction from "./components/Introduction"
import Welcome from "./components/Welcome"
import SignatureOils from "./components/SignatureOils"
import SpaSpace from "./components/SpaSpace"
import Testimonials from "./components/Testimonials"

export default function Home() {
    return (
        <div className="w-full flex flex-col items-center">
            <HeroBanner />
            <Welcome />
            <Introduction />
            <SignatureOils />
            <SpaSpace />
            <Testimonials />

            {/* Thêm khoảng trống ở cuối trang */}
            <div className="h-20 w-full bg-stone-50"></div>
        </div>
    )
}