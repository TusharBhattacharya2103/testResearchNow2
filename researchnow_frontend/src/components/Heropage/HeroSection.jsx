import React from "react";
import { useNavigate } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectCoverflow } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-coverflow";
import "./HeroSection.css";
import { assets } from "../../assets/assets";

const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <section className="hero-section">
      {/* Left Text Section */}
      <div className="hero-text">
        <h1>
          Find. <br /> Contribute. <br /> Grow.
        </h1>
        <button className="joinnow" onClick={() => navigate("/join")}>
          Join Now
        </button>
      </div>

      {/* Right Swiper Section */}
      <div className="hero-swiper">
        <Swiper
          effect="coverflow"
          grabCursor={true}
          centeredSlides={true}
          slidesPerView="auto"
          loop={true}
          autoplay={{
            delay: 2500,
            disableOnInteraction: false,
          }}
          coverflowEffect={{
            rotate: 0,
            stretch: 0,
            depth: 120,
            modifier: 2.5,
            slideShadows: false, 
          }}
          modules={[EffectCoverflow, Autoplay]}
          className="swiper-container"
        >
          <SwiperSlide className="swiper-slide-content">
            <img src={assets.landingimg1} alt="Research 1" className="swiper-image" />
          </SwiperSlide>
          <SwiperSlide className="swiper-slide-content">
            <img src={assets.landingimg4} alt="Research 2" className="swiper-image" />
          </SwiperSlide>
          <SwiperSlide className="swiper-slide-content">
            <img src={assets.landingimg3} alt="Research 3" className="swiper-image" />
          </SwiperSlide>
        </Swiper>
      </div>
    </section>
  );
};

export default HeroSection;
