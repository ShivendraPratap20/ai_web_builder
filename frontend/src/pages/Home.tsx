import Navbar from "../component/HomePageComponent/NavBar"
import HeroSection from "../component/HomePageComponent/HeroSection"
import AboutSection from "../component/HomePageComponent/AboutSection"
import ShowcaseAndProofSection from "../component/HomePageComponent/ShowCaseSection"
import Footer from "../component/HomePageComponent/Footer";
import useAuth from "../hooks/useAuth";


function Home() {
    const { user, isLoading, isAuthenticated } = useAuth();

    return (
        <>
            <Navbar 
                isLoading={isLoading}
                isAuthenticated={isAuthenticated}
                user={user}
            />
            <HeroSection 
                isLoading={isLoading}
                isAuthenticated={isAuthenticated}
            />
            <AboutSection />
            <ShowcaseAndProofSection />
            <Footer />
        </>
    )
}

export default Home;