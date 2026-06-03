import heroBanner from "../../../assets/images/Home/hero-banner.jpg"

export default function HeroBanner() {
    return (
        <div
            className="w-full h-[calc(100vh-60px)] bg-cover bg-no-repeat bg-fixed bg-center"
            style={{ backgroundImage: `url(${heroBanner})` }}
        />
    )
}